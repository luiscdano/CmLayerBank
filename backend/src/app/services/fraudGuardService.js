import anomalyService from './anomalyService.js';
import behaviorService from './behaviorService.js';
import creditScoreService from './creditScoreService.js';
import layerShieldService from './layerShieldService.js';

const RISK_LEVELS = ['LOW', 'MEDIUM', 'HIGH'];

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
    const order = { LOW: 0, MEDIUM: 1, HIGH: 2 };
    return order[riskScore] >= order[riskFlags] ? riskScore : riskFlags;
  }

  async evaluate(userId) {
    const [scoreData, behavior, anomalies] = await Promise.all([
      creditScoreService.getScore(userId),
      behaviorService.getFlags(userId),
      anomalyService.detect(userId)
    ]);

    const scoreValue = scoreData?.score?.score ?? 500;
    const segment = scoreData?.score?.segment || 'Medio';
    const riskScore = this.evaluateScore(scoreValue, segment);
    const riskFlags = this.evaluateFlags(behavior.flags, anomalies.anomalies);
    const overall = this.combine(riskScore, riskFlags);

    await layerShieldService.logEvent(userId, 'fraud_guard_evaluation', {
      score: scoreValue,
      segment,
      riskScore,
      riskFlags,
      overall,
      flags: behavior.flags,
      anomalies: anomalies.anomalies
    });

    return {
      risk: overall,
      score: { value: scoreValue, segment },
      flags: behavior.flags,
      anomalies: anomalies.anomalies
    };
  }
}

const fraudGuardService = new FraudGuardService();
export default fraudGuardService;
