import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import Card from '../entities/Card.js';

const runQuery = (client, text, params) => {
  if (client && typeof client.query === 'function') return client.query(text, params);
  return db.query(text, params);
};

const mapRowToCard = (row) =>
  new Card({
    id: row.id,
    userId: row.user_id,
    accountId: row.account_id,
    type: row.type,
    brand: row.brand,
    last4: row.last4,
    status: row.status,
    creditLimit: row.credit_limit,
    metadata: row.metadata,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });

const cardRepository = {
  async create({ userId, accountId, type, brand, last4, creditLimit, metadata }, client) {
    const id = crypto.randomUUID();
    const result = await runQuery(
      client,
      `
      INSERT INTO cards (id, user_id, account_id, type, brand, last4, status, credit_limit, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, 'active', $7, $8)
      RETURNING *;
    `,
      [id, userId, accountId, type, brand, last4, creditLimit || 0, metadata || {}]
    );
    return mapRowToCard(result.rows[0]);
  },

  async listByUser(userId) {
    const result = await db.query(
      `SELECT * FROM cards WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows.map(mapRowToCard);
  },

  async findByIdForUser(id, userId) {
    const result = await db.query(
      `SELECT * FROM cards WHERE id = $1 AND user_id = $2 LIMIT 1`,
      [id, userId]
    );
    if (!result.rowCount) return null;
    return mapRowToCard(result.rows[0]);
  },

  async updateStatus(id, status) {
    const result = await db.query(
      `
      UPDATE cards SET status = $2, updated_at = NOW()
      WHERE id = $1
      RETURNING *;
    `,
      [id, status]
    );
    if (!result.rowCount) return null;
    return mapRowToCard(result.rows[0]);
  }
};

export default cardRepository;
