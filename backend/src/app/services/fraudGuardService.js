import anomalyService from './anomalyService.js';
import behaviorService from './behaviorService.js';
import creditScoreService from './creditScoreService.js';
import layerShieldService from './layerShieldService.js';
import riskEventRepository from '../../domain/repositories/riskEventRepository.js';

const RISK_LEVELS = ['LOW', 'MEDIUM', 'HIGH'];

const order = { LOW: 0, MEDIUM: 1, HIGH: 2 };

const pickHighest = (...levels) => levels.reduce((acc, level) => (order[level] > order[acc] ? level : acc), 'LOW');

class FraudGuardService {
  evaluateScore(scoreValue, segment) {
    if (segment === 'Alto' || scoreValue < 550) return 'HIGH';
    if (segment === 'Medio') return 'MEDIUM';
    return 'LOW';
  }

  evaluateFlags(flags = [], anomalies = []) {
    const hasWarn = flags.some((f) => f.level === 'warn');
    const hasAlert = anomalies.some((a) => a.level === 'alert');
    if (hasAlert) return 'HIGH';
    if (hasWarn) return 'MEDIUM';
    return 'LOW';
  }

  combine(riskScore, riskFlags) {
    return order[riskScore] >= order[riskFlags] ? riskScore : riskFlags;
  }

  evaluateSignals(context = {}) {
    const signals = [];
    const amount = Number(context.amount || 0);
    const hour = context.timestamp ? new Date(context.timestamp).getUTCHours() : new Date().getUTCHours();
    const recentAttempts = Number(context.recentAttempts || 0);
    const endpoint = context.type || 'generic';

    if (amount >= 10000) {
      signals.push({ key: 'amount_high', level: 'HIGH', detail: { amount } });
    } else if (amount >= 3000) {
      signals.push({ key: 'amount_mid', level: 'MEDIUM', detail: { amount } });
    }

    if (['bnpl', 'qr'].includes(endpoint) && (hour < 6 || hour > 22)) {
      signals.push({ key: 'off_hours', level: 'MEDIUM', detail: { hour } });
    }

    if (recentAttempts >= 3) {
      signals.push({ key: 'repeat_attempts', level: 'HIGH', detail: { recentAttempts } });
    }

    const highest = signals.length ? signals.reduce((acc, s) => (order[s.level] > order[acc.level] ? s : acc), signals[0]).level : 'LOW';
    return { signals, level: highest };
  }

  async evaluate(userId, context = {}) {
    let scoreData;
    try {
      scoreData = await creditScoreService.getScore(userId);
    } catch {
      scoreData = { score: { score: 500, segment: 'Medio' } };
    }

    const [behavior, anomalies] = await Promise.all([
      behaviorService.getFlags(userId),
      anomalyService.detect(userId)
    ]);

    const scoreValue = scoreData?.score?.score ?? 500;
    const segment = scoreData?.score?.segment || 'Medio';
    const riskScore = this.evaluateScore(scoreValue, segment);
    const riskFlags = this.evaluateFlags(behavior.flags, anomalies.anomalies);
    const signalEval = this.evaluateSignals(context);
    const overall = pickHighest(riskScore, riskFlags, signalEval.level);

    await Promise.allSettled([
      layerShieldService.logEvent(userId, 'fraud_guard_evaluation', {
        score: scoreValue,
        segment,
        riskScore,
        riskFlags,
        signalLevel: signalEval.level,
        overall,
        flags: behavior.flags,
        anomalies: anomalies.anomalies,
        context
      }),
      riskEventRepository.log({
        userId,
        type: context.type || 'fraud_guard',
        level: overall,
        context: {
          score: scoreValue,
          segment,
          riskScore,
          riskFlags,
          signals: signalEval.signals,
          anomalies: anomalies.anomalies,
          flags: behavior.flags,
          ...context
        }
      })
    ]);

    return {
      risk: overall,
      score: { value: scoreValue, segment },
      flags: behavior.flags,
      anomalies: anomalies.anomalies,
      signals: signalEval.signals
    };
  }
}

const fraudGuardService = new FraudGuardService();
export default fraudGuardService;
