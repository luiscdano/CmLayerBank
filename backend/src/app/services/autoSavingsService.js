import { getClient } from '../../infrastructure/database/client.js';
import accountRepository from '../../domain/repositories/accountRepository.js';
import savingsAutomationRepository from '../../domain/repositories/savingsAutomationRepository.js';
import transactionService from './transactionService.js';

class AutoSavingsService {
  async createRule(userId, payload) {
    const account = await accountRepository.findByIdForUser(payload.accountId, userId);
    if (!account) {
      const error = new Error('La cuenta no pertenece al usuario');
      error.status = 400;
      throw error;
    }

    const rule = await savingsAutomationRepository.create({
      userId,
      accountId: payload.accountId,
      amount: payload.amount,
      frequency: payload.frequency,
      nextRun: payload.nextRun
    });
    return this.serialize(rule);
  }

  async list(userId) {
    const rules = await savingsAutomationRepository.list(userId);
    return rules.map((rule) => this.serialize(rule));
  }

  async toggle(userId, automationId, status) {
    const rule = await savingsAutomationRepository.findByIdForUser(automationId, userId);
    if (!rule) {
      const error = new Error('Regla no encontrada');
      error.status = 404;
      throw error;
    }
    const updated = await savingsAutomationRepository.updateStatus(rule.id, status);
    return this.serialize(updated);
  }

  async run(userId, automationId) {
    const rule = await savingsAutomationRepository.findByIdForUser(automationId, userId);
    if (!rule) {
      const error = new Error('Regla no encontrada');
      error.status = 404;
      throw error;
    }

    if (rule.status !== 'active') {
      const error = new Error('La regla no está activa');
      error.status = 400;
      throw error;
    }

    const client = await getClient();
    try {
      await client.query('BEGIN');
      await accountRepository.findByIdForUser(rule.accountId, userId, client);

      const ledger = await transactionService.deposit(userId, {
        accountId: rule.accountId,
        amount: rule.amount,
        description: `Ahorro automático ${rule.frequency}`
      });

      const nextRun = rule.frequency === 'weekly' ? this.addDays(7) : this.addDays(30);
      const updatedRule = await savingsAutomationRepository.markRun(rule.id, nextRun);

      await client.query('COMMIT');
      return { rule: this.serialize(updatedRule), ledger };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  addDays(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString();
  }

  serialize(rule) {
    return {
      id: rule.id,
      userId: rule.userId,
      accountId: rule.accountId,
      amount: rule.amount,
      frequency: rule.frequency,
      nextRun: rule.nextRun,
      lastRun: rule.lastRun,
      status: rule.status,
      metadata: rule.metadata,
      createdAt: rule.createdAt,
      updatedAt: rule.updatedAt
    };
  }
}

const autoSavingsService = new AutoSavingsService();
export default autoSavingsService;
