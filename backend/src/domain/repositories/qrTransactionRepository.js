import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import QRTransaction from '../entities/QRTransaction.js';

const mapRow = (row) =>
  new QRTransaction({
    id: row.id,
    userId: row.user_id,
    merchantId: row.merchant_id,
    payload: row.payload,
    amount: row.amount,
    currency: row.currency,
    status: row.status,
    type: row.type,
    metadata: row.metadata,
    createdAt: row.created_at
  });

const qrTransactionRepository = {
  async log({ userId, merchantId, payload, amount, currency, status, type, metadata }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `INSERT INTO qr_transactions (id, user_id, merchant_id, payload, amount, currency, status, type, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *;`,
      [id, userId, merchantId, payload || {}, amount || 0, currency || 'DOP', status, type, metadata || {}]
    );
    return mapRow(res.rows[0]);
  },

  async listByUser(userId) {
    const res = await db.query(
      `SELECT * FROM qr_transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100;`,
      [userId]
    );
    return res.rows.map(mapRow);
  }
};

export default qrTransactionRepository;
