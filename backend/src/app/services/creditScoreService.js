import creditScoreRepository from '../../domain/repositories/creditScoreRepository.js';
import transactionRepository from '../../domain/repositories/transactionRepository.js';

const DAYS_WINDOW = 30;

const FACTOR_WEIGHTS = {
  puntualidad: 0.4,
  volumen: 0.35,
  categorias: 0.25
};

class CreditScoreService {
  segment(score) {
    if (score >= 750) return 'Muy Bajo';
    if (score >= 680) return 'Bajo';
    if (score >= 580) return 'Medio';
    return 'Alto';
  }

  explainFactors(factors) {
    return Object.entries(factors)
      .map(([key, value]) => ({ factor: key, weight: FACTOR_WEIGHTS[key] ?? 0, contribution: value }))
      .sort((a, b) => (b.contribution * b.weight) - (a.contribution * a.weight));
  }

  computeScore(input) {
    // Modelo v1 documentado en docs/SCORE-MODEL.md
    const normalized = Object.entries(FACTOR_WEIGHTS).reduce((acc, [factor, weight]) => {
      const value = Math.max(0, Math.min(1, input[factor] ?? 0.5));
      return acc + value * weight;
    }, 0);

    return 400 + normalized * 400;
  }

  async refreshScore(userId, data = {}) {
    const derived = await this.deriveFactors(userId, data);
    const factors = {
      puntualidad: derived.puntualidad ?? 0.5,
      volumen: derived.volumen ?? 0.5,
      categorias: derived.categorias ?? 0.5
    };
    const score = this.computeScore(factors);
    const stored = await creditScoreRepository.upsertScore({
      userId,
      score: Number(score.toFixed(2)),
      factors
    });
    const history = await creditScoreRepository.listHistory(userId);
    const segment = this.segment(stored.score);
    const explained = this.explainFactors(factors);
    return { score: { ...stored, segment, factors, explained }, history };
  }

  async getScore(userId) {
    const score = await creditScoreRepository.getScore(userId);
    const history = await creditScoreRepository.listHistory(userId);
    if (!score) {
      return this.refreshScore(userId, {});
    }
    const segment = this.segment(score.score);
    const explained = this.explainFactors(score.factors || {});
    return { score: { ...score, segment, explained }, history };
  }

  async deriveFactors(userId, payload) {
    // Si viene data explícita, úsala como override.
    if (payload && Object.keys(payload).length) {
      return {
        puntualidad: payload.puntualidad ?? 0.5,
        volumen: payload.volumen ?? 0.5,
        categorias: payload.categorias ?? 0.5
      };
    }

    const windowMs = DAYS_WINDOW * 24 * 60 * 60 * 1000;
    const cutoff = Date.now() - windowMs;
    const transactions = await transactionRepository.listByUser(userId, { limit: 200 });
    const recent = transactions.filter((tx) => new Date(tx.createdAt).getTime() >= cutoff);

    const totalVolume = recent.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    const maxVolume = 50000; // umbral heurístico para normalizar
    const volumen = Math.min(1, totalVolume / maxVolume);

    const categories = new Set(
      recent
        .map((tx) => tx.metadata?.category)
        .filter(Boolean)
        .map((c) => String(c).toLowerCase())
    );
    const categorias = Math.min(1, categories.size / 5);

    // Heurística de puntualidad: asumimos transacciones "status" completadas, usamos ratio de ingresos vs egresos
    const deposits = recent.filter((t) => ['deposit', 'transfer_in'].includes(t.type)).length;
    const withdrawals = recent.filter((t) => ['withdraw', 'transfer_out'].includes(t.type)).length;
    const punctualidad =
      deposits + withdrawals > 0 ? Math.min(1, deposits / (deposits + withdrawals)) : 0.6;

    return { puntualidad, volumen, categorias };
  }

  async applyBnplOutcome(userId, outcome) {
    const current = await this.getScore(userId);
    const baseScore = current?.score?.score ?? 500;
    const factors = current?.score?.factors || { puntualidad: 0.5, volumen: 0.5, categorias: 0.5 };

    let delta = 0;
    if (outcome === 'on_time') delta = 5;
    if (outcome === 'late') delta = -8;
    if (outcome === 'missed') delta = -12;

    const adjusted = Math.max(300, Math.min(850, baseScore + delta));
    const stored = await creditScoreRepository.upsertScore({
      userId,
      score: Number(adjusted.toFixed(2)),
      factors
    });
    const history = await creditScoreRepository.listHistory(userId);
    return { score: stored, history, appliedDelta: delta };
  }
}

const creditScoreService = new CreditScoreService();
export default creditScoreService;
