import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import CreditScore from '../entities/CreditScore.js';
import CreditScoreHistory from '../entities/CreditScoreHistory.js';

const mapScore = (row) =>
  new CreditScore({
    userId: row.user_id,
    score: row.score,
    factors: row.factors,
    updatedAt: row.updated_at
  });

const mapHistory = (row) =>
  new CreditScoreHistory({
    id: row.id,
    userId: row.user_id,
    score: row.score,
    factors: row.factors,
    createdAt: row.created_at
  });

class CreditScoreRepository {
  async upsertScore({ userId, score, factors }) {
    const query = `
      INSERT INTO credit_scores (user_id, score, factors)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id) DO UPDATE SET score = EXCLUDED.score, factors = EXCLUDED.factors, updated_at = NOW()
      RETURNING *;
    `;
    const result = await db.query(query, [userId, score, JSON.stringify(factors)]);
    await db.query(
      'INSERT INTO credit_score_history (id, user_id, score, factors) VALUES ($1, $2, $3, $4);',
      [crypto.randomUUID(), userId, score, JSON.stringify(factors)]
    );
    return mapScore(result.rows[0]);
  }

  async getScore(userId) {
    const result = await db.query('SELECT * FROM credit_scores WHERE user_id = $1;', [userId]);
    if (!result.rowCount) return null;
    return mapScore(result.rows[0]);
  }

  async listHistory(userId, { limit = 12 } = {}) {
    const result = await db.query(
      'SELECT * FROM credit_score_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2;',
      [userId, limit]
    );
    return result.rows.map(mapHistory);
  }
}

const creditScoreRepository = new CreditScoreRepository();
export default creditScoreRepository;
