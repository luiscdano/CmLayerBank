import aiInterestRepository from '../../domain/repositories/aiInterestRepository.js';
import accountRepository from '../../domain/repositories/accountRepository.js';
import savingsAutomationRepository from '../../domain/repositories/savingsAutomationRepository.js';
import transactionService from './transactionService.js';
import creditScoreService from './creditScoreService.js';

class InterestService {
  computeRate({ balance, hasRecurrentPayments, hasCardUsage, hasScheduledDeposits }) {
    let rate = 0.02; // base 2%
    if (balance >= 5000) rate += 0.01;
    if (hasRecurrentPayments) rate += 0.01;
    if (hasCardUsage) rate += 0.01;
    if (hasScheduledDeposits) rate += 0.02;
    return Math.max(0.03, Math.min(rate, 0.07));
  }

  async simulate(userId, accountId, payload = {}) {
    const account = await accountRepository.findByIdForUser(accountId, userId);
    if (!account) {
      const error = new Error('Cuenta no encontrada');
      error.status = 404;
      throw error;
    }

    const automations = await savingsAutomationRepository.list(userId);
    const hasScheduledDeposits = automations.some((r) => r.accountId === accountId && r.status === 'active');
    const scoreData = await creditScoreService.getScore(userId);
    const score = scoreData?.score?.score ?? 500;
    const rate = this.computeRate({
      balance: Number(account.balance || 0),
      hasRecurrentPayments: Boolean(payload.hasRecurrentPayments),
      hasCardUsage: Boolean(payload.hasCardUsage),
      hasScheduledDeposits,
      score
    });

    const monthlyInterest = (Number(account.balance) * rate) / 12;
    return {
      accountId,
      annualRate: Number(rate.toFixed(4)),
      monthlyProjection: Number(monthlyInterest.toFixed(2)),
      factors: {
        balance: Number(account.balance || 0),
        hasRecurrentPayments: Boolean(payload.hasRecurrentPayments),
        hasCardUsage: Boolean(payload.hasCardUsage),
        hasScheduledDeposits,
        score
      }
    };
  }

  async apply(userId, accountId, payload = {}) {
    const simulation = await this.simulate(userId, accountId, payload);
    if (simulation.monthlyProjection <= 0) {
      const error = new Error('No hay balance para aplicar interés');
      error.status = 400;
      throw error;
    }

    const ledger = await transactionService.deposit(userId, {
      accountId,
      amount: simulation.monthlyProjection,
      description: `Interés dinámico AI ${simulation.annualRate * 100}%`
    });

    await aiInterestRepository.log({
      accountId,
      rate: simulation.annualRate,
      amount: simulation.monthlyProjection,
      factors: simulation.factors
    });

    return {
      ...simulation,
      ledger
    };
  }
}

const interestService = new InterestService();
export default interestService;
