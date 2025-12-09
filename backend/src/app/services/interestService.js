import aiInterestRepository from '../../domain/repositories/aiInterestRepository.js';
import accountRepository from '../../domain/repositories/accountRepository.js';
import savingsAutomationRepository from '../../domain/repositories/savingsAutomationRepository.js';
import transactionService from './transactionService.js';
import creditScoreService from './creditScoreService.js';

const SEGMENT_PRICING = {
  'Muy Bajo': { min: 0.03, max: 0.04 },
  Bajo: { min: 0.04, max: 0.05 },
  Medio: { min: 0.05, max: 0.06 },
  Alto: { min: 0.06, max: 0.07 }
};

const CACHE_TTL_MS = 5 * 60 * 1000;
const simulationCache = new Map();

const cacheKey = (userId, accountId, payload) =>
  `${userId}:${accountId}:${JSON.stringify(payload || {})}`;

const getCached = (key) => {
  const entry = simulationCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    simulationCache.delete(key);
    return null;
  }
  return entry.value;
};

const setCached = (key, value) => {
  simulationCache.set(key, { value, ts: Date.now() });
};

class InterestService {
  computeRate({ balance, hasRecurrentPayments, hasCardUsage, hasScheduledDeposits, segment }) {
    const range = SEGMENT_PRICING[segment] || SEGMENT_PRICING.Medio;
    let rate = (range.min + range.max) / 2;
    const reasons = [`Segmento ${segment || 'Medio'} aplicado (${(range.min * 100).toFixed(1)}–${(range.max * 100).toFixed(1)}%)`];

    if (hasScheduledDeposits) {
      rate -= 0.002;
      reasons.push('Depósitos programados activos');
    }
    if (hasRecurrentPayments) {
      rate -= 0.001;
      reasons.push('Pagos recurrentes estables');
    }
    if (hasCardUsage) {
      rate += 0.0005;
      reasons.push('Uso de tarjeta registrado');
    }
    if (balance >= 5000) {
      rate -= 0.0005;
      reasons.push('Buen nivel de balance');
    }

    const clamped = Math.max(range.min, Math.min(rate, range.max));
    return {
      rate: Number(clamped.toFixed(4)),
      range,
      reasons
    };
  }

  async simulate(userId, accountId, payload = {}) {
    const account = await accountRepository.findByIdForUser(accountId, userId);
    if (!account) {
      const error = new Error('Cuenta no encontrada');
      error.status = 404;
      throw error;
    }

    const key = cacheKey(userId, accountId, payload);
    const cached = getCached(key);
    if (cached) return cached;

    const automations = await savingsAutomationRepository.list(userId);
    const hasScheduledDeposits = automations.some((r) => r.accountId === accountId && r.status === 'active');
    const scoreData = await creditScoreService.getScore(userId);
    const score = scoreData?.score?.score ?? 500;
    const segment = scoreData?.score?.segment || 'Medio';
    const pricing = this.computeRate({
      balance: Number(account.balance || 0),
      hasRecurrentPayments: Boolean(payload.hasRecurrentPayments),
      hasCardUsage: Boolean(payload.hasCardUsage),
      hasScheduledDeposits,
      segment
    });

    const monthlyInterest = (Number(account.balance) * pricing.rate) / 12;
    return {
      accountId,
      segment,
      annualRate: Number(pricing.rate.toFixed(4)),
      range: pricing.range,
      monthlyProjection: Number(monthlyInterest.toFixed(2)),
      factors: {
        balance: Number(account.balance || 0),
        hasRecurrentPayments: Boolean(payload.hasRecurrentPayments),
        hasCardUsage: Boolean(payload.hasCardUsage),
        hasScheduledDeposits,
        score,
        segment
      },
      explanation: pricing.reasons
    };

    setCached(key, result);
    return result;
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

    // invalidar cache para la cuenta tras aplicar
    [...simulationCache.keys()]
      .filter((k) => k.includes(`:${accountId}:`))
      .forEach((k) => simulationCache.delete(k));

    return {
      ...simulation,
      ledger
    };
  }

  async history(userId, accountId, { limit = 20 } = {}) {
    const account = await accountRepository.findByIdForUser(accountId, userId);
    if (!account) {
      const error = new Error('Cuenta no encontrada');
      error.status = 404;
      throw error;
    }
    const items = await aiInterestRepository.listByAccount(accountId, { limit });
    return { accountId, items };
  }
}

const interestService = new InterestService();
export default interestService;
