import { getClient } from '../../infrastructure/database/client.js';
import accountRepository from '../../domain/repositories/accountRepository.js';
import sharedGoalRepository from '../../domain/repositories/sharedGoalRepository.js';
import sharedGoalMemberRepository from '../../domain/repositories/sharedGoalMemberRepository.js';
import sharedGoalContributionRepository from '../../domain/repositories/sharedGoalContributionRepository.js';
import sharedGoalMessageRepository from '../../domain/repositories/sharedGoalMessageRepository.js';
import sharedGoalAutosaveRepository from '../../domain/repositories/sharedGoalAutosaveRepository.js';
import transactionService from './transactionService.js';

const ROLES_PRIORITY = {
  admin: 3,
  contributor: 2,
  viewer: 1
};

class SharedGoalService {
  async createGoal(ownerId, payload) {
    const { name, description, targetAmount, accountId, deadline } = payload;

    if (accountId) {
      const account = await accountRepository.findByIdForUser(accountId, ownerId);
      if (!account) {
        const error = new Error('La cuenta seleccionada no pertenece al usuario');
        error.status = 400;
        throw error;
      }
    }

    const goal = await sharedGoalRepository.create({
      ownerId,
      accountId,
      name,
      description,
      targetAmount,
      deadline
    });

    await sharedGoalMemberRepository.addMember({
      goalId: goal.id,
      userId: ownerId,
      role: 'admin'
    });

    return this.serializeGoal(goal, 'admin');
  }

  async listGoals(userId) {
    const results = await sharedGoalRepository.listForUser(userId);
    return Promise.all(
      results.map(async ({ goal, role }) => {
        const autosave = await sharedGoalAutosaveRepository.findByGoal(goal.id);
        return this.serializeGoal(goal, role, autosave);
      })
    );
  }

  async getGoal(userId, goalId) {
    const membership = await this.ensureMember(goalId, userId);
    const goal = await sharedGoalRepository.findById(goalId);
    const members = await sharedGoalMemberRepository.listMembers(goalId);
    const contributions = await sharedGoalContributionRepository.listByGoal(goalId, { limit: 20 });
    const messages = await sharedGoalMessageRepository.list(goalId, { limit: 20 });
    const autosave = await sharedGoalAutosaveRepository.findByGoal(goalId);

    return {
      ...this.serializeGoal(goal, membership.role, autosave),
      members: members.map((member) => this.serializeMember(member)),
      contributions: contributions.map((c) => this.serializeContribution(c)),
      messages: messages.map((message) => this.serializeMessage(message))
    };
  }

  async inviteMember(requesterId, goalId, { userId, role = 'viewer' }) {
    this.ensureRole(role);
    await this.requireRole(goalId, requesterId, 'admin');
    const member = await sharedGoalMemberRepository.addMember({
      goalId,
      userId,
      role
    });
    return this.serializeMember(member);
  }

  async contribute(userId, goalId, { amount, message, type = 'manual' }) {
    const membership = await this.ensureMember(goalId, userId);
    if (ROLES_PRIORITY[membership.role] < ROLES_PRIORITY.contributor) {
      const error = new Error('No tienes permisos para aportar en esta meta');
      error.status = 403;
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
      const goal = await sharedGoalRepository.findById(goalId, client);
      if (!goal) {
        const error = new Error('Meta compartida no encontrada');
        error.status = 404;
        throw error;
      }

      let ledgerResult = null;
      if (goal.accountId) {
        ledgerResult = await transactionService.deposit(goal.ownerId, {
          accountId: goal.accountId,
          amount: value,
          description: `Shared goal ${goal.name} - aporte de ${membership.userId}`
        });
      }

      const updatedGoal = await sharedGoalRepository.incrementAmount(goalId, value, client);
      const contribution = await sharedGoalContributionRepository.create(
        {
          goalId,
          userId,
          amount: value,
          type,
          message,
          reference: ledgerResult?.transaction?.reference || ledgerResult?.transaction?.id,
          ledgerTransactionId: ledgerResult?.transaction?.id,
          metadata: {
            ledgerAccountId: ledgerResult?.account?.id || null
          }
        },
        client
      );

      await client.query('COMMIT');

      return {
        goal: this.serializeGoal(updatedGoal, membership.role),
        contribution: this.serializeContribution(contribution),
        ledger: ledgerResult
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async postMessage(userId, goalId, { content }) {
    await this.ensureMember(goalId, userId);
    const message = await sharedGoalMessageRepository.create({ goalId, userId, content });
    return this.serializeMessage(message);
  }

  async configureAutosave(userId, goalId, { enabled, amount, frequency, nextRun }) {
    await this.requireRole(goalId, userId, 'admin');
    if (!enabled) {
      await sharedGoalAutosaveRepository.pause(goalId);
      const goal = await sharedGoalRepository.update(goalId, { autosaveEnabled: false, autosaveAmount: 0 });
      return this.serializeGoal(goal, 'admin');
    }

    const autosave = await sharedGoalAutosaveRepository.upsert({
      goalId,
      amount,
      frequency,
      nextRun,
      metadata: { configuredBy: userId }
    });

    const goal = await sharedGoalRepository.update(goalId, {
      autosaveEnabled: true,
      autosaveAmount: amount,
      autosaveFrequency: frequency
    });

    return {
      ...this.serializeGoal(goal, 'admin', autosave),
      autosave: this.serializeAutosave(autosave)
    };
  }

  async configurePowerSave(userId, goalId, { enabled, roundUpTo }) {
    await this.requireRole(goalId, userId, 'admin');
    const goal = await sharedGoalRepository.update(goalId, {
      powerSaveMode: enabled,
      roundUpTo: roundUpTo || 10
    });
    return this.serializeGoal(goal, 'admin');
  }

  async ensureMember(goalId, userId) {
    const membership = await sharedGoalMemberRepository.findMember(goalId, userId);
    if (!membership) {
      const error = new Error('No perteneces a esta meta compartida');
      error.status = 404;
      throw error;
    }
    return membership;
  }

  async requireRole(goalId, userId, requiredRole) {
    const membership = await this.ensureMember(goalId, userId);
    if (ROLES_PRIORITY[membership.role] < ROLES_PRIORITY[requiredRole]) {
      const error = new Error('No tienes permisos suficientes');
      error.status = 403;
      throw error;
    }
    return membership;
  }

  ensureRole(role) {
    if (!ROLES_PRIORITY[role]) {
      const error = new Error('Rol inválido');
      error.status = 400;
      throw error;
    }
  }

  serializeGoal(goal, role, autosave) {
    return {
      id: goal.id,
      name: goal.name,
      description: goal.description,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      deadline: goal.deadline,
      status: goal.status,
      role,
      ownerId: goal.ownerId,
      accountId: goal.accountId,
      autosave: autosave
        ? this.serializeAutosave(autosave)
        : {
            enabled: goal.autosaveEnabled,
            amount: goal.autosaveAmount,
            frequency: goal.autosaveFrequency
          },
      powerSaveMode: {
        enabled: goal.powerSaveMode,
        roundUpTo: goal.roundUpTo
      },
      createdAt: goal.createdAt,
      updatedAt: goal.updatedAt
    };
  }

  serializeMember(member) {
    return {
      id: member.id,
      goalId: member.goalId,
      userId: member.userId,
      role: member.role,
      permissions: member.permissions,
      joinedAt: member.joinedAt
    };
  }

  serializeContribution(contribution) {
    return {
      id: contribution.id,
      goalId: contribution.goalId,
      userId: contribution.userId,
      amount: contribution.amount,
      type: contribution.type,
      message: contribution.message,
      reference: contribution.reference,
      ledgerTransactionId: contribution.ledgerTransactionId,
      metadata: contribution.metadata,
      createdAt: contribution.createdAt
    };
  }

  serializeMessage(message) {
    return {
      id: message.id,
      goalId: message.goalId,
      userId: message.userId,
      content: message.content,
      createdAt: message.createdAt
    };
  }

  serializeAutosave(autosave) {
    if (!autosave) return null;
    return {
      id: autosave.id,
      goalId: autosave.goalId,
      amount: autosave.amount,
      frequency: autosave.frequency,
      nextRun: autosave.nextRun,
      lastRun: autosave.lastRun,
      active: autosave.active,
      metadata: autosave.metadata
    };
  }
}

const sharedGoalService = new SharedGoalService();
export default sharedGoalService;
