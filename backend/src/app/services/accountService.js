import accountRepository from '../../domain/repositories/accountRepository.js';
import subaccountRepository from '../../domain/repositories/subaccountRepository.js';
import transactionRepository from '../../domain/repositories/transactionRepository.js';
import transactionService from './transactionService.js';
import layerShieldService from './layerShieldService.js';

class AccountService {
  async createAccount(userId, payload) {
    if (!userId) {
      const error = new Error('Usuario no autenticado para crear cuentas');
      error.status = 401;
      throw error;
    }

    const { name, type = 'checking', currency = 'DOP' } = payload;
    const created = await accountRepository.create({ userId, name, type, currency });
    const accountId = created?.id;
    const fresh = accountId ? await accountRepository.findById(accountId) : null;
    const safeAccount = fresh ?? created;

    if (!safeAccount) {
      const error = new Error('No fue posible crear la cuenta');
      error.status = 500;
      throw error;
    }

    return this.serializeAccount(safeAccount);
  }

  async listAccounts(userId) {
    const settings = await layerShieldService.getSettings(userId);
    const hidden = settings?.settings?.hiddenAccounts || [];
    const ghostMode = settings?.settings?.ghostMode || false;
    const accounts = await accountRepository.findAllByUser(userId);
    return Promise.all(
      accounts
        .filter((acc) => !hidden.includes(acc.id))
        .map(async (account) => {
          const subaccounts = await subaccountRepository.listByAccount(account.id);
          const serialized = { ...this.serializeAccount(account), subaccounts: this.serializeSubaccounts(subaccounts) };
          if (ghostMode) {
            serialized.balance = null;
            serialized.masked = true;
          }
          return serialized;
        })
    );
  }

  async getAccount(userId, accountId) {
    const account = await accountRepository.findByIdForUser(accountId, userId);
    if (!account) {
      const error = new Error('Cuenta no encontrada');
      error.status = 404;
      throw error;
    }
    const subaccounts = await subaccountRepository.listByAccount(account.id);
    return { ...this.serializeAccount(account), subaccounts: this.serializeSubaccounts(subaccounts) };
  }

  async createSubaccount(userId, accountId, payload) {
    await this.ensureAccountOwnership(userId, accountId);
    const subaccount = await subaccountRepository.create({
      accountId,
      name: payload.name,
      goalAmount: payload.goalAmount
    });
    return this.serializeSubaccount(subaccount);
  }

  async listSubaccounts(userId, accountId) {
    await this.ensureAccountOwnership(userId, accountId);
    const subaccounts = await subaccountRepository.listByAccount(accountId);
    return this.serializeSubaccounts(subaccounts);
  }

  async createTransaction(userId, accountId, payload) {
    if (!['deposit', 'withdraw'].includes(payload.type)) {
      const error = new Error('Tipo de transacción no soportado');
      error.status = 400;
      throw error;
    }

    if (payload.type === 'deposit') {
      return transactionService.deposit(userId, { ...payload, accountId });
    }

    return transactionService.withdraw(userId, { ...payload, accountId });
  }

  async listTransactions(userId, accountId) {
    await this.ensureAccountOwnership(userId, accountId);
    const transactions = await transactionRepository.listByAccount(accountId);
    return transactions.map((tx) => this.serializeTransaction(tx));
  }

  async ensureAccountOwnership(userId, accountId) {
    const account = await accountRepository.findByIdForUser(accountId, userId);
    if (!account) {
      const error = new Error('Cuenta no encontrada o sin permisos');
      error.status = 404;
      throw error;
    }
    return account;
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

  serializeSubaccounts(subaccounts) {
    return subaccounts.map((subaccount) => this.serializeSubaccount(subaccount));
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

const accountService = new AccountService();
export default accountService;
