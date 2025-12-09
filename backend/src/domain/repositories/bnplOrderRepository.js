import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import BnplOrder from '../entities/BnplOrder.js';
import BnplInstallment from '../entities/BnplInstallment.js';
import bnplPaymentRepository from './bnplPaymentRepository.js';

const mapOrder = (row) =>
  new BnplOrder({
    id: row.id,
    userId: row.user_id,
    merchantId: row.merchant_id,
    amount: row.amount,
    installments: row.installments,
    description: row.description,
    status: row.status,
    metadata: row.metadata,
    createdAt: row.created_at
  });

const mapInstallment = (row) =>
  new BnplInstallment({
    id: row.id,
    orderId: row.order_id,
    number: row.number,
    dueDate: row.due_date,
    amount: row.amount,
    status: row.status,
    paidAt: row.paid_at,
    createdAt: row.created_at
  });

const bnplOrderRepository = {
  async createOrder({ userId, merchantId, amount, installments, description, metadata }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `INSERT INTO bnpl_orders (id, user_id, merchant_id, amount, installments, description, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *;`,
      [id, userId, merchantId, amount, installments, description ?? null, metadata || {}]
    );
    return mapOrder(res.rows[0]);
  },

  async createInstallments(orderId, schedule) {
    const rows = [];
    for (const item of schedule) {
      const id = crypto.randomUUID();
      const res = await db.query(
        `INSERT INTO bnpl_installments (id, order_id, number, due_date, amount, status)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;`,
        [id, orderId, item.number, item.dueDate, item.amount, item.status || 'pending']
      );
      rows.push(mapInstallment(res.rows[0]));
    }
    return rows;
  },

  async listByUser(userId) {
    const res = await db.query(
      `SELECT * FROM bnpl_orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50;`,
      [userId]
    );
    const orders = res.rows.map(mapOrder);
    const orderIds = orders.map((o) => o.id);
    if (!orderIds.length) return [];
    const inst = await db.query(
      `SELECT * FROM bnpl_installments WHERE order_id = ANY($1::uuid[]) ORDER BY number;`,
      [orderIds]
    );
    const grouped = inst.rows.map(mapInstallment);
    const payments = [];
    for (const orderId of orderIds) {
      const p = await bnplPaymentRepository.listByOrder(orderId);
      payments.push(...p.map((row) => ({ ...row, orderId })));
    }
    return orders.map((o) => ({
      ...o,
      installments: grouped.filter((i) => i.orderId === o.id),
      payments: payments.filter((p) => p.orderId === o.id)
    }));
  },

  async findInstallmentWithOrder(installmentId) {
    const instRes = await db.query(
      `SELECT * FROM bnpl_installments WHERE id = $1 LIMIT 1;`,
      [installmentId]
    );
    if (!instRes.rowCount) return null;
    const installment = mapInstallment(instRes.rows[0]);
    const orderRes = await db.query(
      `SELECT * FROM bnpl_orders WHERE id = $1 LIMIT 1;`,
      [installment.orderId]
    );
    if (!orderRes.rowCount) return null;
    return {
      order: mapOrder(orderRes.rows[0]),
      installment
    };
  },

  async markInstallmentPaid(installmentId) {
    const res = await db.query(
      `
      UPDATE bnpl_installments
      SET status = 'paid', paid_at = NOW()
      WHERE id = $1
      RETURNING *;
    `,
      [installmentId]
    );
    if (!res.rowCount) return null;
    return mapInstallment(res.rows[0]);
  },

  async updateOrderStatus(orderId, status) {
    const res = await db.query(
      `UPDATE bnpl_orders SET status = $2 WHERE id = $1 RETURNING *;`,
      [orderId, status]
    );
    if (!res.rowCount) return null;
    return mapOrder(res.rows[0]);
  },

  async markOverdueInstallments() {
    const res = await db.query(
      `
      UPDATE bnpl_installments
      SET status = 'overdue'
      WHERE status = 'pending' AND due_date::date < CURRENT_DATE
      RETURNING id, order_id, number;
    `
    );
    return res.rows;
  },

  async recalcOrderStatus(orderId) {
    const instRes = await db.query(
      `SELECT status FROM bnpl_installments WHERE order_id = $1;`,
      [orderId]
    );
    const statuses = instRes.rows.map((r) => r.status);
    const allPaid = statuses.every((s) => s === 'paid');
    const anyOverdue = statuses.some((s) => s === 'overdue');
    const status = allPaid ? 'paid' : anyOverdue ? 'overdue' : 'approved';
    await this.updateOrderStatus(orderId, status);
    return status;
  },

  async listInstallments(orderId) {
    const res = await db.query(
      `SELECT * FROM bnpl_installments WHERE order_id = $1 ORDER BY number;`,
      [orderId]
    );
    return res.rows.map(mapInstallment);
  }
};

export default bnplOrderRepository;
