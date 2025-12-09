import crypto from 'node:crypto';
import { getClient } from '../../infrastructure/database/client.js';
import accountRepository from '../../domain/repositories/accountRepository.js';
import subaccountRepository from '../../domain/repositories/subaccountRepository.js';
import transactionRepository from '../../domain/repositories/transactionRepository.js';
import layerShieldService from './layerShieldService.js';
import { categorizeTransaction } from './categorizationService.js';

const POSITIVE_TYPES = new Set(['deposit', 'transfer_in']);
const NEGATIVE_TYPES = new Set(['withdraw', 'transfer_out']);
const MFA_THRESHOLD = Number(process.env.MFA_SPEND_THRESHOLD || 100000);

class TransactionService {
  async deposit(userId, payload) {
    return this.applyMovement(userId, { ...payload, type: 'deposit' });
  }

  async withdraw(userId, payload) {
    return this.applyMovement(userId, { ...payload, type: 'withdraw' });
  }

  async transfer(userId, { fromAccountId, toAccountId, amount, description, deviceFingerprint }) {
    if (fromAccountId === toAccountId) {
      const error = new Error('No se puede transferir entre la misma cuenta');
      error.status = 400;
      throw error;
    }

    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      const error = new Error('Monto inválido');
      error.status = 400;
      throw error;
    }

    const client = await getClient();

    try {
      await client.query('BEGIN');

      await layerShieldService.ensureMfaIfEnabled(userId);
      await layerShieldService.enforceLimits(userId, value, {
        type: 'transfer',
        fromAccountId,
        toAccountId,
        deviceFingerprint
      });

      if (value >= MFA_THRESHOLD) {
        await layerShieldService.ensureMfa(userId);
      }

      const source = await this.ensureAccountOwnership(userId, fromAccountId, client);
      const destination = await this.ensureAccountOwnership(userId, toAccountId, client);

      const debited = await accountRepository.adjustBalance(source.id, -value, client);
      if (!debited) {
        const error = new Error('Fondos insuficientes en la cuenta origen');
        error.status = 400;
        throw error;
      }

      const credited = await accountRepository.adjustBalance(destination.id, value, client);
      if (!credited) {
        const error = new Error('No se pudo acreditar la cuenta destino');
        error.status = 400;
        throw error;
      }

      const outMeta = {
        operation: 'transfer',
        direction: 'out',
        toAccountId: destination.id
      };
      const outCategorized = categorizeTransaction({
        description,
        metadata: outMeta,
        merchantName: null
      });

      await transactionRepository.create(
        {
          accountId: source.id,
          type: 'transfer_debit',
          amount: value,
          description,
          balanceAfter: debited.balance,
          reference: `TRF-${crypto.randomUUID()}`,
          metadata: { ...outMeta, category: outCategorized.category }
        },
        client
      );

      const inMeta = {
        operation: 'transfer',
        direction: 'in',
        fromAccountId: source.id
      };
      const inCategorized = categorizeTransaction({
        description,
        metadata: inMeta,
        merchantName: null
      });

      await transactionRepository.create(
        {
          accountId: destination.id,
          type: 'transfer_credit',
          amount: value,
          description,
          balanceAfter: credited.balance,
          reference: `TRF-${crypto.randomUUID()}`,
          metadata: { ...inMeta, category: inCategorized.category }
        },
        client
      );

      await client.query('COMMIT');

      return {
        debit: {
          accountId: source.id,
          amount: value
        },
        credit: {
          accountId: destination.id,
          amount: value
        }
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  async reverse(userId, payload) {
    const { transactionId, reason } = payload;
    const transaction = await transactionRepository.findByIdWithUser(transactionId);

    if (!transaction || transaction.userId !== userId) {
      const error = new Error('Transacción no encontrada');
      error.status = 404;
      throw error;
    }

    if (transaction.status === 'reversed') {
      const error = new Error('La transacción ya fue reversada');
      error.status = 400;
      throw error;
    }

    const delta = this.getDeltaFromType(transaction.type, transaction.amount);
    if (delta === 0) {
      const error = new Error('Esta transacción no se puede reversar automáticamente');
      error.status = 400;
      throw error;
    }

    const client = await getClient();
    try {
      await client.query('BEGIN');
      const account = await this.ensureAccountOwnership(userId, transaction.accountId, client);

      const updatedAccount = await accountRepository.adjustBalance(account.id, -delta, client);
      if (!updatedAccount) {
        const error = new Error('Fondos insuficientes para reversar');
        error.status = 400;
        throw error;
      }

      let updatedSubaccount = null;
      if (transaction.subaccountId) {
        updatedSubaccount = await subaccountRepository.adjustBalance(
          transaction.subaccountId,
          -delta,
          client
        );
        if (!updatedSubaccount) {
          const error = new Error('La subcuenta no tiene fondos para reversar');
          error.status = 400;
          throw error;
        }
      }

      const reversal = await transactionRepository.create(
        {
          accountId: updatedAccount.id,
          subaccountId: transaction.subaccountId,
          type: 'reversal',
          amount: transaction.amount,
          description: reason || 'Reverso de transacción',
          balanceAfter: updatedAccount.balance,
          reference: transaction.reference || `REV-${transaction.id}`,
          reversalOf: transaction.id,
          metadata: {
            operation: 'reversal',
            reason: reason || null,
            originalTransactionId: transaction.id
          }
        },
        client
      );

      await transactionRepository.updateStatus(transaction.id, 'reversed', {
        reversedBy: reversal.id,
        reason: reason || null
      });

      await client.query('COMMIT');

      return {
        account: this.serializeAccount(updatedAccount),
        subaccount: updatedSubaccount ? this.serializeSubaccount(updatedSubaccount) : null,
        transaction: this.serializeTransaction(reversal)
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async list(userId, { accountId, limit } = {}) {
    if (accountId) {
      await this.ensureAccountOwnership(userId, accountId);
      const transactions = await transactionRepository.listByAccount(accountId, { limit });
      return transactions.map((tx) => this.serializeTransaction(tx));
    }

    const transactions = await transactionRepository.listByUser(userId, { limit });
    return transactions.map((tx) => this.serializeTransaction(tx));
  }

  async applyMovement(userId, payload) {
    const { accountId, type, amount, description, subaccountId, deviceFingerprint } = payload;
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      const error = new Error('Monto inválido');
      error.status = 400;
      throw error;
    }

    if (type === 'withdraw') {
      await layerShieldService.ensureMfaIfEnabled(userId);
      await layerShieldService.enforceLimits(userId, value, {
        type,
        accountId,
        subaccountId,
        deviceFingerprint
      });
    }

    const delta = type === 'deposit' ? value : -value;
    const client = await getClient();

    try {
      await client.query('BEGIN');
      const account = await this.ensureAccountOwnership(userId, accountId, client);

      let subaccount = null;
      if (subaccountId) {
        subaccount = await subaccountRepository.findById(subaccountId, client);
        if (!subaccount || subaccount.accountId !== account.id) {
          const error = new Error('Subcuenta no pertenece a la cuenta');
          error.status = 400;
          throw error;
        }
      }

      const updatedAccount = await accountRepository.adjustBalance(account.id, delta, client);
      if (!updatedAccount) {
        const error = new Error('Fondos insuficientes en la cuenta');
        error.status = 400;
        throw error;
      }

      let updatedSubaccount = null;
      if (subaccount) {
        updatedSubaccount = await subaccountRepository.adjustBalance(
          subaccount.id,
          delta,
          client
        );
        if (!updatedSubaccount) {
          const error = new Error('Fondos insuficientes en la subcuenta');
          error.status = 400;
          throw error;
        }
      }

      const referencePrefix = type === 'deposit' ? 'DEP' : 'WDR';
      const baseMeta = {
        operation: type,
        subaccountId: subaccount?.id || null,
        ...payload.metadata
      };
      const cat = categorizeTransaction({
        description,
        metadata: baseMeta,
        merchantName: payload.merchantName || baseMeta.merchant
      });
      const transaction = await transactionRepository.create(
        {
          accountId: account.id,
          subaccountId: subaccount?.id,
          type,
          amount: value,
          description,
          balanceAfter: updatedAccount.balance,
          reference: `${referencePrefix}-${crypto.randomUUID()}`,
          metadata: { ...baseMeta, category: cat.category, merchant: cat.merchant }
        },
        client
      );

      await client.query('COMMIT');

      return {
        account: this.serializeAccount(updatedAccount),
        subaccount: updatedSubaccount ? this.serializeSubaccount(updatedSubaccount) : null,
        transaction: this.serializeTransaction(transaction)
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async ensureAccountOwnership(userId, accountId, client) {
    const account = await accountRepository.findByIdForUser(accountId, userId, client);
    if (!account) {
      const error = new Error('Cuenta no encontrada o sin permisos');
      error.status = 404;
      throw error;
    }
    return account;
  }

  getDeltaFromType(type, amount) {
    if (POSITIVE_TYPES.has(type)) return Number(amount);
    if (NEGATIVE_TYPES.has(type)) return -Number(amount);
    return 0;
  }

  serializeAccount(account) {
    const source = account || {};
    return {
      id: source.id,
      name: source.name,
      type: source.type,
      currency: source.currency,
      balance: source.balance,
      createdAt: source.createdAt ?? source.created_at ?? null
    };
  }

  serializeSubaccount(subaccount) {
    return {
      id: subaccount.id,
      accountId: subaccount.accountId,
      name: subaccount.name,
      goalAmount: subaccount.goalAmount,
      balance: subaccount.balance,
      createdAt: subaccount.createdAt
    };
  }

  serializeTransaction(transaction) {
    return {
      id: transaction.id,
      accountId: transaction.accountId,
      subaccountId: transaction.subaccountId,
      type: transaction.type,
      amount: transaction.amount,
      description: transaction.description,
      balanceAfter: transaction.balanceAfter,
      status: transaction.status,
      reference: transaction.reference,
      reversalOf: transaction.reversalOf,
      metadata: transaction.metadata,
      createdAt: transaction.createdAt
    };
  }
}

const transactionService = new TransactionService();
export default transactionService;
