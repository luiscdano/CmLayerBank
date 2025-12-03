import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import VirtualBox from '../entities/VirtualBox.js';
import VirtualBoxMember from '../entities/VirtualBoxMember.js';
import VirtualBoxTransaction from '../entities/VirtualBoxTransaction.js';

const mapBox = (row) =>
  new VirtualBox({
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    description: row.description,
    balance: row.balance,
    rules: row.rules,
    multiSig: row.multi_sig,
    createdAt: row.created_at
  });

const mapMember = (row) =>
  new VirtualBoxMember({
    id: row.id,
    boxId: row.box_id,
    userId: row.user_id,
    role: row.role,
    approvalsRequired: row.approvals_required,
    joinedAt: row.joined_at
  });

const mapTransaction = (row) =>
  new VirtualBoxTransaction({
    id: row.id,
    boxId: row.box_id,
    type: row.type,
    amount: row.amount,
    description: row.description,
    status: row.status,
    approvals: row.approvals,
    ledgerTransactionId: row.ledger_transaction_id,
    createdAt: row.created_at
  });

class VirtualBoxRepository {
  async createBox({ ownerId, name, description, rules, multiSig }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO virtual_boxes (id, owner_id, name, description, rules, multi_sig)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      ownerId,
      name,
      description ?? null,
      rules ? JSON.stringify(rules) : JSON.stringify({}),
      Boolean(multiSig)
    ]);
    return mapBox(result.rows[0]);
  }

  async addMember({ boxId, userId, role, approvalsRequired }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO virtual_box_members (id, box_id, user_id, role, approvals_required)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (box_id, user_id) DO UPDATE SET role = EXCLUDED.role, approvals_required = EXCLUDED.approvals_required
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      boxId,
      userId,
      role,
      approvalsRequired ?? 1
    ]);
    return mapMember(result.rows[0]);
  }

  async listBoxes(userId) {
    const query = `
      SELECT b.* FROM virtual_boxes b
      JOIN virtual_box_members m ON m.box_id = b.id
      WHERE m.user_id = $1
      ORDER BY b.created_at DESC;
    `;
    const result = await db.query(query, [userId]);
    return result.rows.map(mapBox);
  }

  async findBoxForUser(boxId, userId) {
    const query = `
      SELECT b.* FROM virtual_boxes b
      JOIN virtual_box_members m ON m.box_id = b.id
      WHERE b.id = $1 AND m.user_id = $2
      LIMIT 1;
    `;
    const result = await db.query(query, [boxId, userId]);
    if (!result.rowCount) return null;
    return mapBox(result.rows[0]);
  }

  async listMembers(boxId) {
    const result = await db.query(
      'SELECT * FROM virtual_box_members WHERE box_id = $1;',
      [boxId]
    );
    return result.rows.map(mapMember);
  }

  async createTransaction({ boxId, type, amount, description, approvals, status }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO virtual_box_transactions (id, box_id, type, amount, description, approvals, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      boxId,
      type,
      amount,
      description ?? null,
      approvals ? JSON.stringify(approvals) : JSON.stringify({}),
      status || 'pending'
    ]);
    return mapTransaction(result.rows[0]);
  }

  async updateTransaction(id, fields) {
    const query = `
      UPDATE virtual_box_transactions
      SET status = COALESCE($2, status),
          approvals = COALESCE($3, approvals),
          ledger_transaction_id = COALESCE($4, ledger_transaction_id)
      WHERE id = $1
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      fields.status ?? null,
      fields.approvals ? JSON.stringify(fields.approvals) : null,
      fields.ledgerTransactionId ?? null
    ]);
    if (!result.rowCount) return null;
    return mapTransaction(result.rows[0]);
  }

  async listTransactions(boxId) {
    const result = await db.query(
      'SELECT * FROM virtual_box_transactions WHERE box_id = $1 ORDER BY created_at DESC;',
      [boxId]
    );
    return result.rows.map(mapTransaction);
  }
}

const virtualBoxRepository = new VirtualBoxRepository();
export default virtualBoxRepository;
