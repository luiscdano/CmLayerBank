import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';

const mapRow = (row) => ({
  id: row.id,
  orderId: row.order_id,
  installmentId: row.installment_id,
  amount: row.amount,
  status: row.status,
  paidAt: row.paid_at,
  method: row.method,
  metadata: row.metadata,
  createdAt: row.created_at
});

const bnplPaymentRepository = {
  async create({ orderId, installmentId, amount, status, method, metadata }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `
      INSERT INTO bnpl_payments (id, order_id, installment_id, amount, status, method, paid_at, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $5 = 'recorded' OR $5 = 'paid' THEN NOW() ELSE NULL END, $7)
      RETURNING *;
    `,
      [id, orderId, installmentId || null, amount, status || 'recorded', method || 'internal', metadata || {}]
    );
    return mapRow(res.rows[0]);
  },

  async listByOrder(orderId) {
    const res = await db.query(
      `SELECT * FROM bnpl_payments WHERE order_id = $1 ORDER BY created_at DESC;`,
      [orderId]
    );
    return res.rows.map(mapRow);
  }
};

export default bnplPaymentRepository;
