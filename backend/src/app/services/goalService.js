import { getClient } from '../../infrastructure/database/client.js';
import accountRepository from '../../domain/repositories/accountRepository.js';
import savingGoalRepository from '../../domain/repositories/savingGoalRepository.js';
import powerSaveEventRepository from '../../domain/repositories/powerSaveEventRepository.js';

const calculateAiInsights = ({ targetAmount, currentAmount, deadline }) => {
  const progress = currentAmount / targetAmount;
  let monthsRemaining = null;
  if (deadline) {
    const now = new Date();
    const due = new Date(deadline);
    const diffMs = due.getTime() - now.getTime();
    monthsRemaining = diffMs > 0 ? diffMs / (1000 * 60 * 60 * 24 * 30) : 0;
  }

  let score = Math.max(20, Math.min(95, Math.round(progress * 100)));
  let recommendation = 'Mantén tu ritmo de ahorro y programa aportes automáticos.';

  if (monthsRemaining !== null && monthsRemaining > 0) {
    const needed = targetAmount - currentAmount;
    const monthlyNeeded = needed / monthsRemaining;
    if (monthlyNeeded > targetAmount * 0.2) {
      recommendation = 'Activa Power Save Mode y aumenta tus aportes automáticos para alcanzar la meta a tiempo.';
      score = Math.max(30, score - 10);
    } else if (progress > 0.7) {
      recommendation = 'Excelente progreso. Considera diversificar en subcuentas de inversión.';
      score = Math.min(95, score + 5);
    } else {
      recommendation = 'Programa aportes recurrentes y habilita recordatorios IA para mantener la consistencia.';
    }
  }

  return { score, recommendation };
};

class GoalService {
  async createGoal(userId, payload) {
    const { accountId, name, description, targetAmount, deadline, powerSaveMode, roundUpTo } =
      payload;

    if (accountId) {
      const account = await accountRepository.findByIdForUser(accountId, userId);
      if (!account) {
        const error = new Error('La cuenta seleccionada no pertenece al usuario');
        error.status = 400;
        throw error;
      }
    }

    const goal = await savingGoalRepository.create({
      userId,
      accountId,
      name,
      description,
      targetAmount,
      deadline
    });

    const ai = calculateAiInsights({
      targetAmount,
      currentAmount: goal.currentAmount,
      deadline
    });

    const updated = await savingGoalRepository.updateGoal(
      goal.id,
      userId,
      {
        aiScore: ai.score,
        aiRecommendation: ai.recommendation,
        powerSaveMode: Boolean(powerSaveMode),
        roundUpTo: roundUpTo || 10
      }
    );

    return this.serializeGoal(updated);
  }

  async listGoals(userId) {
    const goals = await savingGoalRepository.listByUser(userId);
    return Promise.all(
      goals.map(async (goal) => {
        const events = await powerSaveEventRepository.listByGoal(goal.id, { limit: 5 });
        return {
          ...this.serializeGoal(goal),
          powerSaveEvents: events.map((event) => this.serializePowerSaveEvent(event))
        };
      })
    );
  }

  async updateGoal(userId, goalId, payload) {
    const goal = await savingGoalRepository.findByIdForUser(goalId, userId);
    if (!goal) {
      const error = new Error('Meta no encontrada');
      error.status = 404;
      throw error;
    }

    const ai = calculateAiInsights({
      targetAmount: payload.targetAmount ?? goal.targetAmount,
      currentAmount: payload.currentAmount ?? goal.currentAmount,
      deadline: payload.deadline ?? goal.deadline
    });

    const updated = await savingGoalRepository.updateGoal(goalId, userId, {
      ...payload,
      aiScore: ai.score,
      aiRecommendation: ai.recommendation
    });

    return this.serializeGoal(updated);
  }

  async contribute(userId, goalId, { amount, description }) {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      const error = new Error('Monto inválido');
      error.status = 400;
      throw error;
    }

    const client = await getClient();
    try {
      await client.query('BEGIN');
      const goal = await savingGoalRepository.findByIdForUser(goalId, userId, client);
      if (!goal) {
        const error = new Error('Meta no encontrada');
        error.status = 404;
        throw error;
      }

      const updatedGoal = await savingGoalRepository.incrementAmount(goalId, userId, value, client);
      const ai = calculateAiInsights({
        targetAmount: updatedGoal.targetAmount,
        currentAmount: updatedGoal.currentAmount,
        deadline: updatedGoal.deadline
      });

      const finalGoal = await savingGoalRepository.updateGoal(
        goalId,
        userId,
        { aiScore: ai.score, aiRecommendation: ai.recommendation },
        client
      );

      await powerSaveEventRepository.create(
        {
          goalId,
          transactionAmount: value,
          roundUpAmount: 0,
          contribution: value,
          description: description || 'Aporte manual',
          metadata: { type: 'manual-contribution' }
        },
        client
      );

      await client.query('COMMIT');
      return this.serializeGoal(finalGoal);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async togglePowerSave(userId, goalId, { enabled, roundUpTo }) {
    const goal = await savingGoalRepository.updateGoal(goalId, userId, {
      powerSaveMode: enabled,
      roundUpTo: roundUpTo || 10
    });

    if (!goal) {
      const error = new Error('Meta no encontrada');
      error.status = 404;
      throw error;
    }

    return this.serializeGoal(goal);
  }

  async simulatePowerSave(userId, goalId, { transactionAmount }) {
    const value = Number(transactionAmount);
    if (!Number.isFinite(value) || value <= 0) {
      const error = new Error('Monto de transacción inválido');
      error.status = 400;
      throw error;
    }

    const goal = await savingGoalRepository.findByIdForUser(goalId, userId);
    if (!goal) {
      const error = new Error('Meta no encontrada');
      error.status = 404;
      throw error;
    }

    if (!goal.powerSaveMode) {
      const error = new Error('Power Save Mode está deshabilitado para esta meta');
      error.status = 400;
      throw error;
    }

    const roundUpTo = goal.roundUpTo || 10;
    const remainder = value % roundUpTo;
    const contribution = remainder === 0 ? roundUpTo : roundUpTo - remainder;

    const client = await getClient();
    try {
      await client.query('BEGIN');
      const updatedGoal = await savingGoalRepository.incrementAmount(goalId, userId, contribution, client);
      await powerSaveEventRepository.create(
        {
          goalId,
          transactionAmount: value,
          roundUpAmount: contribution,
          contribution,
          description: 'Power Save Mode - redondeo automático',
          metadata: { source: 'power-save', roundUpTo }
        },
        client
      );

      const ai = calculateAiInsights({
        targetAmount: updatedGoal.targetAmount,
        currentAmount: updatedGoal.currentAmount,
        deadline: updatedGoal.deadline
      });

      const finalGoal = await savingGoalRepository.updateGoal(
        goalId,
        userId,
        { aiScore: ai.score, aiRecommendation: ai.recommendation },
        client
      );

      await client.query('COMMIT');

      return {
        contribution,
        goal: this.serializeGoal(finalGoal)
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  serializeGoal(goal) {
    return {
      id: goal.id,
      accountId: goal.accountId,
      name: goal.name,
      description: goal.description,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      deadline: goal.deadline,
      status: goal.status,
      ai: {
        score: goal.aiScore,
        recommendation: goal.aiRecommendation
      },
      powerSaveMode: goal.powerSaveMode,
      roundUpTo: goal.roundUpTo,
      createdAt: goal.createdAt,
      updatedAt: goal.updatedAt
    };
  }

  serializePowerSaveEvent(event) {
    return {
      id: event.id,
      transactionAmount: event.transactionAmount,
      roundUpAmount: event.roundUpAmount,
      contribution: event.contribution,
      description: event.description,
      metadata: event.metadata,
      createdAt: event.createdAt
    };
  }
}

const goalService = new GoalService();
export default goalService;
