import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import Microloan from '../entities/Microloan.js';
import MicroloanPayment from '../entities/MicroloanPayment.js';

const mapLoan = (row) =>
  new Microloan({
    id: row.id,
    userId: row.user_id,
    amount: row.amount,
    status: row.status,
    interestRate: row.interest_rate,
    termMonths: row.term_months,
    approvedAt: row.approved_at,
    disbursedAt: row.disbursed_at,
    metadata: row.metadata,
    createdAt: row.created_at
  });

const mapPayment = (row) =>
  new MicroloanPayment({
    id: row.id,
    loanId: row.loan_id,
    dueDate: row.due_date,
    amount: row.amount,
    status: row.status,
    paidAt: row.paid_at,
    ledgerTransactionId: row.ledger_transaction_id
  });

class MicroloanRepository {
  async createLoan({ userId, amount, interestRate, termMonths, metadata }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO microloans (id, user_id, amount, status, interest_rate, term_months, metadata)
      VALUES ($1, $2, $3, 'pending', $4, $5, $6)
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      userId,
      amount,
      interestRate,
      termMonths,
      metadata ? JSON.stringify(metadata) : JSON.stringify({})
    ]);
    return mapLoan(result.rows[0]);
  }

  async updateLoan(id, fields) {
    const query = `
      UPDATE microloans
      SET status = COALESCE($2, status),
          approved_at = COALESCE($3, approved_at),
          disbursed_at = COALESCE($4, disbursed_at),
          metadata = COALESCE($5, metadata)
      WHERE id = $1
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      fields.status ?? null,
      fields.approvedAt ?? null,
      fields.disbursedAt ?? null,
      fields.metadata ? JSON.stringify(fields.metadata) : null
    ]);
    if (!result.rowCount) return null;
    return mapLoan(result.rows[0]);
  }

  async listLoans(userId) {
    const result = await db.query('SELECT * FROM microloans WHERE user_id = $1;', [userId]);
    return result.rows.map(mapLoan);
  }

  async findLoan(id, userId) {
    const result = await db.query('SELECT * FROM microloans WHERE id = $1 AND user_id = $2;', [
      id,
      userId
    ]);
    if (!result.rowCount) return null;
    return mapLoan(result.rows[0]);
  }

  async createPaymentSchedule(loanId, payments) {
    const values = payments.map((payment) => [
      crypto.randomUUID(),
      loanId,
      payment.dueDate,
      payment.amount
    ]);
    const query = `
      INSERT INTO microloan_payments (id, loan_id, due_date, amount)
      VALUES ${values.map((_, idx) => `($${idx * 4 + 1}, $${idx * 4 + 2}, $${idx * 4 + 3}, $${idx * 4 + 4})`).join(', ')}
      RETURNING *;
    `;
    const flat = values.flat();
    const result = await db.query(query, flat);
    return result.rows.map(mapPayment);
  }

  async listPayments(loanId) {
    const result = await db.query(
      'SELECT * FROM microloan_payments WHERE loan_id = $1 ORDER BY due_date ASC;',
      [loanId]
    );
    return result.rows.map(mapPayment);
  }

  async markPayment(id, fields) {
    const query = `
      UPDATE microloan_payments
      SET status = COALESCE($2, status),
          paid_at = COALESCE($3, paid_at),
          ledger_transaction_id = COALESCE($4, ledger_transaction_id)
      WHERE id = $1
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      fields.status ?? null,
      fields.paidAt ?? null,
      fields.ledgerTransactionId ?? null
    ]);
    if (!result.rowCount) return null;
    return mapPayment(result.rows[0]);
  }

  async findPaymentById(paymentId) {
    const result = await db.query('SELECT * FROM microloan_payments WHERE id = $1 LIMIT 1;', [
      paymentId
    ]);
    if (!result.rowCount) return null;
    return mapPayment(result.rows[0]);
  }
}

const microloanRepository = new MicroloanRepository();
export default microloanRepository;
