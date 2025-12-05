import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import RiskEvent from '../entities/RiskEvent.js';

const mapRow = (row) =>
  new RiskEvent({
    id: row.id,
    userId: row.user_id,
    type: row.type,
    level: row.level,
    context: row.context,
    createdAt: row.created_at
  });

const riskEventRepository = {
  async log({ userId, type, level, context }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `INSERT INTO risk_events (id, user_id, type, level, context) VALUES ($1, $2, $3, $4, $5) RETURNING *;`,
      [id, userId || null, type, level, context || {}]
    );
    return mapRow(res.rows[0]);
  },

  async listByUser(userId, { limit = 50 } = {}) {
    const res = await db.query(
      `SELECT * FROM risk_events WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2;`,
      [userId, limit]
    );
    return res.rows.map(mapRow);
  }
};

export default riskEventRepository;
