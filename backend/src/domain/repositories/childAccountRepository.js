import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import ChildAccount from '../entities/ChildAccount.js';

const mapRow = (row) =>
  new ChildAccount({
    id: row.id,
    guardianId: row.guardian_id,
    childName: row.child_name,
    nickname: row.nickname,
    balance: row.balance,
    currency: row.currency,
    spendingRules: row.spending_rules,
    createdAt: row.created_at
  });

const childAccountRepository = {
  async create({ guardianId, childName, nickname, currency, balance }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `INSERT INTO child_accounts (id, guardian_id, child_name, nickname, currency, balance) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;`,
      [id, guardianId, childName, nickname || childName, currency || 'DOP', balance || 0]
    );
    return mapRow(res.rows[0]);
  },

  async listByGuardian(guardianId) {
    const res = await db.query(
      `SELECT * FROM child_accounts WHERE guardian_id = $1 ORDER BY created_at DESC;`,
      [guardianId]
    );
    return res.rows.map(mapRow);
  },

  async updateRules(childId, rules) {
    const res = await db.query(
      `UPDATE child_accounts SET spending_rules = $1 WHERE id = $2 RETURNING *;`,
      [rules || {}, childId]
    );
    if (!res.rowCount) return null;
    return mapRow(res.rows[0]);
  },

  async adjustBalance(childId, amount) {
    const res = await db.query(
      `UPDATE child_accounts SET balance = balance + $1 WHERE id = $2 RETURNING *;`,
      [amount, childId]
    );
    if (!res.rowCount) return null;
    return mapRow(res.rows[0]);
  }
};

export default childAccountRepository;
