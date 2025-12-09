import guardianRepository from '../../domain/repositories/guardianRepository.js';
import childAccountRepository from '../../domain/repositories/childAccountRepository.js';
import childGoalRepository from '../../domain/repositories/childGoalRepository.js';

class KidsService {
  async ensureGuardian(userId, payload) {
    const fullName = payload?.fullName || payload?.name || 'Tutor CmLayer';
    const relation = payload?.relation || 'tutor';
    const contact = payload?.contact || {};
    return guardianRepository.upsert({ userId, fullName, relation, contact });
  }

  async createChildAccount(userId, payload) {
    const guardian = await this.ensureGuardian(userId, payload.guardian || {});
    const child = await childAccountRepository.create({
      guardianId: guardian.id,
      childName: payload.childName,
      nickname: payload.nickname,
      currency: payload.currency,
      balance: Math.min(Number(payload.initialBalance || 0), 1000) // tope inicial razonable
    });
    return { guardian, child };
  }

  async listChildAccounts(userId) {
    const guardian = await guardianRepository.findByUser(userId);
    if (!guardian) return { guardian: null, accounts: [] };
    const accounts = await childAccountRepository.listByGuardian(guardian.id);
    const enriched = [];
    for (const a of accounts) {
      const goals = await childGoalRepository.list(a.id);
      enriched.push({
        ...a,
        badges: this.computeBadges(a, goals),
        insights: this.computeInsights(a),
        goals
      });
    }
    return { guardian, accounts: enriched };
  }

  async updateRules(userId, childId, rules) {
    const guardian = await guardianRepository.findByUser(userId);
    if (!guardian) {
      const error = new Error('Tutor no encontrado');
      error.status = 404;
      throw error;
    }
    const updated = await childAccountRepository.updateRules(childId, rules);
    if (!updated) {
      const error = new Error('Cuenta Kids no encontrada');
      error.status = 404;
      throw error;
    }
    return updated;
  }

  async recordMovement(userId, childId, movement) {
    const guardian = await guardianRepository.findByUser(userId);
    if (!guardian) {
      const error = new Error('Tutor no encontrado');
      error.status = 404;
      throw error;
    }
    // Validar límites simples: monto máximo y categorías
    const accounts = await childAccountRepository.listByGuardian(guardian.id);
    const account = accounts.find((a) => a.id === childId);
    if (!account) {
      const error = new Error('Cuenta Kids no encontrada');
      error.status = 404;
      throw error;
    }
    const amount = Number(movement.amount || 0);
    if (amount <= 0) {
      const error = new Error('Monto inválido');
      error.status = 400;
      throw error;
    }

    const rules = account.spendingRules || {};
    const maxAmount = rules.maxAmount || 500;
    if (amount > maxAmount) {
      const error = new Error('Excede el límite configurado');
      error.status = 400;
      throw error;
    }

    const category = (movement.category || '').toLowerCase();
    const blocked = (rules.blockedCategories || []).map((c) => c.toLowerCase());
    if (category && blocked.includes(category)) {
      const error = new Error('Categoría bloqueada');
      error.status = 400;
      throw error;
    }

    // Debita del balance Kids (no BNPL)
    if (account.balance < amount) {
      const error = new Error('Saldo insuficiente en cuenta Kids');
      error.status = 400;
      throw error;
    }
    const updated = await childAccountRepository.adjustBalance(childId, -amount);
    return { account: updated, movement: { amount, category, description: movement.description } };
  }

  computeBadges(account, goals = []) {
    const badges = [];
    if ((account.balance || 0) >= 500) badges.push('Saver 500+');
    if ((account.spendingRules?.blockedCategories || []).length === 0) badges.push('Libre');
    if ((account.spendingRules?.maxAmount || 0) <= 200) badges.push('Controlado');
    if (goals.some((g) => Number(g.progress || 0) >= Number(g.targetAmount || 0) * 0.5)) {
      badges.push('Goal 50%');
    }
    if (goals.some((g) => g.status === 'completed')) {
      badges.push('Goal Finisher');
    }
    return badges;
  }

  computeInsights(account) {
    const insights = [];
    if ((account.balance || 0) < 100) {
      insights.push('Saldo bajo, considera un aporte del tutor');
    } else if ((account.balance || 0) > 1000) {
      insights.push('Buen saldo, define una meta con reward');
    }
    if ((account.spendingRules?.blockedCategories || []).length > 2) {
      insights.push('Categorías bloqueadas protegen al menor');
    }
    return insights;
  }

  async createChildGoal(userId, childId, payload) {
    const guardian = await guardianRepository.findByUser(userId);
    if (!guardian) {
      const error = new Error('Tutor no encontrado');
      error.status = 404;
      throw error;
    }
    const accounts = await childAccountRepository.listByGuardian(guardian.id);
    const account = accounts.find((a) => a.id === childId);
    if (!account) {
      const error = new Error('Cuenta Kids no encontrada');
      error.status = 404;
      throw error;
    }
    const goal = await childGoalRepository.create({
      childAccountId: childId,
      title: payload.title,
      targetAmount: payload.targetAmount,
      reward: payload.reward
    });
    return goal;
  }

  async listChildGoals(userId, childId) {
    const guardian = await guardianRepository.findByUser(userId);
    if (!guardian) {
      const error = new Error('Tutor no encontrado');
      error.status = 404;
      throw error;
    }
    const accounts = await childAccountRepository.listByGuardian(guardian.id);
    const account = accounts.find((a) => a.id === childId);
    if (!account) {
      const error = new Error('Cuenta Kids no encontrada');
      error.status = 404;
      throw error;
    }
    const goals = await childGoalRepository.list(childId);
    return goals;
  }
}

const kidsService = new KidsService();
export default kidsService;
