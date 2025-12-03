import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import SavingsAutomation from '../entities/SavingsAutomation.js';

const runQuery = (client, text, params) => {
  if (client && typeof client.query === 'function') return client.query(text, params);
  return db.query(text, params);
};

const mapRowToAutomation = (row) =>
  new SavingsAutomation({
    id: row.id,
    userId: row.user_id,
    accountId: row.account_id,
    amount: row.amount,
    frequency: row.frequency,
    nextRun: row.next_run,
    lastRun: row.last_run,
    status: row.status,
    metadata: row.metadata,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });

const savingsAutomationRepository = {
  async create({ userId, accountId, amount, frequency, nextRun }, client) {
    const id = crypto.randomUUID();
    const result = await runQuery(
      client,
      `
      INSERT INTO savings_automations (id, user_id, account_id, amount, frequency, next_run)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `,
      [id, userId, accountId, amount, frequency, nextRun || null]
    );
    return mapRowToAutomation(result.rows[0]);
  },

  async list(userId) {
    const result = await db.query(
      `SELECT * FROM savings_automations WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows.map(mapRowToAutomation);
  },

  async findByIdForUser(id, userId) {
    const result = await db.query(
      `SELECT * FROM savings_automations WHERE id = $1 AND user_id = $2 LIMIT 1`,
      [id, userId]
    );
    if (!result.rowCount) return null;
    return mapRowToAutomation(result.rows[0]);
  },

  async updateStatus(id, status) {
    const result = await db.query(
      `UPDATE savings_automations SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, status]
    );
    if (!result.rowCount) return null;
    return mapRowToAutomation(result.rows[0]);
  },

  async markRun(id, nextRun) {
    const result = await db.query(
      `
      UPDATE savings_automations
      SET last_run = NOW(),
          next_run = $2,
          updated_at = NOW()
      WHERE id = $1
      RETURNING *;
    `,
      [id, nextRun || null]
    );
    if (!result.rowCount) return null;
    return mapRowToAutomation(result.rows[0]);
  }
};

export default savingsAutomationRepository;
