import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import AiInterestHistory from '../entities/AiInterestHistory.js';

const mapRow = (row) =>
  new AiInterestHistory({
    id: row.id,
    accountId: row.account_id,
    rate: row.rate,
    amount: row.amount,
    factors: row.factors,
    appliedAt: row.applied_at
  });

const aiInterestRepository = {
  async log({ accountId, rate, amount, factors }) {
    const id = crypto.randomUUID();
    const result = await db.query(
      `
      INSERT INTO ai_interest_history (id, account_id, rate, amount, factors)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `,
      [id, accountId, rate, amount, JSON.stringify(factors || {})]
    );
    return mapRow(result.rows[0]);
  },

  async listByAccount(accountId, { limit = 20 } = {}) {
    const result = await db.query(
      `
      SELECT * FROM ai_interest_history
      WHERE account_id = $1
      ORDER BY applied_at DESC
      LIMIT $2;
    `,
      [accountId, limit]
    );
    return result.rows.map(mapRow);
  }
};

export default aiInterestRepository;
