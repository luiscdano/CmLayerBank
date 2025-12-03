import aiDashboardsRepository from '../../domain/repositories/dashboardAiRepository.js';
import transactionRepository from '../../domain/repositories/transactionRepository.js';

class DashboardAIService {
  async generate(userId) {
    const transactions = await transactionRepository.listByUser(userId, { limit: 100 });
    const totalIncome = transactions
      .filter((tx) => tx.type === 'deposit' || tx.type === 'transfer_in')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const totalExpenses = transactions
      .filter((tx) => tx.type === 'withdraw' || tx.type === 'transfer_out')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const cashflow = totalIncome - totalExpenses;
    const recommendations = [];
    if (cashflow < 0) {
      recommendations.push('Reduce gastos recurrentes y activa Power Save en tus metas.');
    } else {
      recommendations.push('Considera mover excedentes a inversiones automáticas.');
    }

    const insights = [
      {
        title: 'Balance mensual',
        detail: `Ingresos RD$${totalIncome.toFixed(2)} vs gastos RD$${totalExpenses.toFixed(2)}`
      }
    ];

    return aiDashboardsRepository.storeSnapshot(userId, {
      insights,
      recommendations,
      predictedCashflow: cashflow.toFixed(2)
    });
  }

  async getLatest(userId) {
    const snapshot = await aiDashboardsRepository.getLatest(userId);
    if (snapshot) return snapshot;
    return this.generate(userId);
  }
}

const dashboardAiService = new DashboardAIService();
export default dashboardAiService;
