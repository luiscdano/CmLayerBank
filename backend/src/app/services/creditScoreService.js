import creditScoreRepository from '../../domain/repositories/creditScoreRepository.js';

const FACTOR_WEIGHTS = {
  ingresos: 0.35,
  habitos: 0.2,
  puntualidad: 0.25,
  metas: 0.2
};

class CreditScoreService {
  computeScore(input) {
    const normalized = Object.entries(FACTOR_WEIGHTS).reduce((acc, [factor, weight]) => {
      const value = Math.max(0, Math.min(1, input[factor] ?? 0.5));
      return acc + value * weight;
    }, 0);

    return 400 + normalized * 400;
  }

  async refreshScore(userId, data) {
    const score = this.computeScore(data);
    const factors = {
      ingresos: data.ingresos ?? 0.5,
      habitos: data.habitos ?? 0.5,
      puntualidad: data.puntualidad ?? 0.5,
      metas: data.metas ?? 0.5
    };
    const stored = await creditScoreRepository.upsertScore({
      userId,
      score: Number(score.toFixed(2)),
      factors
    });
    const history = await creditScoreRepository.listHistory(userId);
    return { score: stored, history };
  }

  async getScore(userId) {
    const score = await creditScoreRepository.getScore(userId);
    const history = await creditScoreRepository.listHistory(userId);
    if (!score) {
      return this.refreshScore(userId, {});
    }
    return { score, history };
  }
}

const creditScoreService = new CreditScoreService();
export default creditScoreService;
