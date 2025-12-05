import transactionRepository from '../../domain/repositories/transactionRepository.js';

const DAYS_WINDOW = 30;

class FinancialAnalysisService {
  async getSnapshot(userId) {
    const transactions = await transactionRepository.listByUser(userId, { limit: 200 });
    const cutoff = Date.now() - DAYS_WINDOW * 24 * 60 * 60 * 1000;

    const recent = transactions.filter((tx) => new Date(tx.createdAt).getTime() >= cutoff);
    const income = recent.filter((t) => ['deposit', 'transfer_in'].includes(t.type));
    const expenses = recent.filter((t) => ['withdraw', 'transfer_out'].includes(t.type));

    const totalIncome = income.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    const totalExpenses = expenses.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    const categories = {};
    expenses.forEach((tx) => {
      const cat = tx.metadata?.category || 'otros';
      categories[cat] = (categories[cat] || 0) + Number(tx.amount || 0);
    });

    const sortedCategories = Object.entries(categories)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total);

    const alerts = [];
    if (totalExpenses > totalIncome && totalIncome > 0) {
      alerts.push('Tus gastos últimos 30 días superan tus ingresos. Revisa categorías con mayor peso.');
    }
    const largestExpense = expenses.sort((a, b) => Number(b.amount) - Number(a.amount))[0];
    if (largestExpense && Number(largestExpense.amount) > totalIncome * 0.4) {
      alerts.push('Hay un gasto atípico alto; considera dividirlo o financiarlo con BNPL.');
    }
    if (!alerts.length) {
      alerts.push('Buen comportamiento de flujo. Mantén el ritmo y configura metas automáticas.');
    }

    return {
      summary: {
        windowDays: DAYS_WINDOW,
        income: Number(totalIncome.toFixed(2)),
        expenses: Number(totalExpenses.toFixed(2)),
        net: Number((totalIncome - totalExpenses).toFixed(2))
      },
      categories: sortedCategories,
      alerts
    };
  }
}

const financialAnalysisService = new FinancialAnalysisService();
export default financialAnalysisService;
