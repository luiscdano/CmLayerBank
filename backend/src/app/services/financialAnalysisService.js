import transactionRepository from '../../domain/repositories/transactionRepository.js';
import { CATEGORY_SEED } from './categorizationService.js';

const DAYS_WINDOW = 30;

class FinancialAnalysisService {
  async getSnapshot(userId) {
    const transactions = await transactionRepository.listByUser(userId, { limit: 200 });
    const cutoff = Date.now() - DAYS_WINDOW * 24 * 60 * 60 * 1000;

    const recent = transactions.filter((tx) => new Date(tx.createdAt).getTime() >= cutoff);
    const income = recent.filter((t) => ['deposit', 'transfer_in'].includes(t.type));
    const expenses = recent.filter((t) =>
      ['withdraw', 'transfer_out', 'payment', 'transfer_debit', 'purchase'].includes(t.type)
    );

    const totalIncome = income.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    const totalExpenses = expenses.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    const categories = {};
    const merchants = {};
    expenses.forEach((tx) => {
      const cat = tx.metadata?.category || 'otros';
      const merchant = tx.metadata?.merchant || 'n/a';
      categories[cat] = (categories[cat] || 0) + Number(tx.amount || 0);
      merchants[merchant] = (merchants[merchant] || 0) + Number(tx.amount || 0);
    });

    const sortedCategories = Object.entries(categories)
      .map(([name, total]) => ({
        name,
        total: Number(total.toFixed(2)),
        share: totalIncome + totalExpenses > 0 ? Number((total / (totalIncome + totalExpenses)).toFixed(3)) : 0
      }))
      .sort((a, b) => b.total - a.total);

    const sortedMerchants = Object.entries(merchants)
      .map(([name, total]) => ({
        name,
        total: Number(total.toFixed(2)),
        share: totalExpenses > 0 ? Number((total / totalExpenses).toFixed(3)) : 0
      }))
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

    const flags = [];
    if (totalIncome > 0 && totalExpenses > totalIncome) {
      flags.push({ key: 'cashflow_negative', level: 'warn', detail: { net: totalIncome - totalExpenses } });
    }
    if (sortedCategories[0]?.share >= 0.35) {
      flags.push({
        key: 'category_concentration',
        level: 'warn',
        detail: { category: sortedCategories[0].name, share: sortedCategories[0].share }
      });
    }
    if (sortedMerchants[0]?.share >= 0.25) {
      flags.push({
        key: 'merchant_concentration',
        level: 'info',
        detail: { merchant: sortedMerchants[0].name, share: sortedMerchants[0].share }
      });
    }

    return {
      summary: {
        windowDays: DAYS_WINDOW,
        income: Number(totalIncome.toFixed(2)),
        expenses: Number(totalExpenses.toFixed(2)),
        net: Number((totalIncome - totalExpenses).toFixed(2))
      },
      categories: sortedCategories,
      merchants: sortedMerchants,
      alerts,
      flags,
      availableCategories: CATEGORY_SEED
    };
  }
}

const financialAnalysisService = new FinancialAnalysisService();
export default financialAnalysisService;
