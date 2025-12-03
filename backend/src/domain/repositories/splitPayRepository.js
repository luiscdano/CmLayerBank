import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import SplitPayGroup from '../entities/SplitPayGroup.js';
import SplitPayMember from '../entities/SplitPayMember.js';
import SplitPayExpense from '../entities/SplitPayExpense.js';
import SplitPayAssignment from '../entities/SplitPayAssignment.js';

const mapGroup = (row) =>
  new SplitPayGroup({
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    description: row.description,
    settlementAccount: row.settlement_account,
    createdAt: row.created_at
  });

const mapMember = (row) =>
  new SplitPayMember({
    id: row.id,
    groupId: row.group_id,
    userId: row.user_id,
    weight: row.weight,
    aiAdjustment: row.ai_adjustment,
    joinedAt: row.joined_at
  });

const mapExpense = (row) =>
  new SplitPayExpense({
    id: row.id,
    groupId: row.group_id,
    paidBy: row.paid_by,
    amount: row.amount,
    description: row.description,
    metadata: row.metadata,
    createdAt: row.created_at
  });

const mapAssignment = (row) =>
  new SplitPayAssignment({
    id: row.id,
    expenseId: row.expense_id,
    userId: row.user_id,
    share: row.share,
    status: row.status
  });

class SplitPayRepository {
  async createGroup({ ownerId, name, description, settlementAccount }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO splitpay_groups (id, owner_id, name, description, settlement_account)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      ownerId,
      name,
      description ?? null,
      settlementAccount ?? null
    ]);
    return mapGroup(result.rows[0]);
  }

  async addMember({ groupId, userId, weight, aiAdjustment }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO splitpay_members (id, group_id, user_id, weight, ai_adjustment)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (group_id, user_id) DO UPDATE SET weight = EXCLUDED.weight, ai_adjustment = EXCLUDED.ai_adjustment
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      groupId,
      userId,
      weight ?? 1,
      aiAdjustment ?? 0
    ]);
    return mapMember(result.rows[0]);
  }

  async listGroupsForUser(userId) {
    const query = `
      SELECT g.* FROM splitpay_groups g
      JOIN splitpay_members m ON m.group_id = g.id
      WHERE m.user_id = $1
      ORDER BY g.created_at DESC;
    `;
    const result = await db.query(query, [userId]);
    return result.rows.map(mapGroup);
  }

  async findGroupForUser(groupId, userId) {
    const query = `
      SELECT g.* FROM splitpay_groups g
      JOIN splitpay_members m ON m.group_id = g.id
      WHERE g.id = $1 AND m.user_id = $2
      LIMIT 1;
    `;
    const result = await db.query(query, [groupId, userId]);
    if (!result.rowCount) return null;
    return mapGroup(result.rows[0]);
  }

  async listMembers(groupId) {
    const result = await db.query(
      'SELECT * FROM splitpay_members WHERE group_id = $1 ORDER BY joined_at ASC;',
      [groupId]
    );
    return result.rows.map(mapMember);
  }

  async createExpense({ groupId, paidBy, amount, description, metadata }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO splitpay_expenses (id, group_id, paid_by, amount, description, metadata)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      groupId,
      paidBy,
      amount,
      description ?? null,
      metadata ? JSON.stringify(metadata) : JSON.stringify({})
    ]);
    return mapExpense(result.rows[0]);
  }

  async createAssignments(expenseId, assignments) {
    const values = assignments.map((assignment) => [
      crypto.randomUUID(),
      expenseId,
      assignment.userId,
      assignment.share,
      assignment.status || 'pending'
    ]);
    const query = `
      INSERT INTO splitpay_assignments (id, expense_id, user_id, share, status)
      VALUES ${values.map((_, idx) => `($${idx * 5 + 1}, $${idx * 5 + 2}, $${idx * 5 + 3}, $${idx * 5 + 4}, $${idx * 5 + 5})`).join(', ')}
      RETURNING *;
    `;
    const flat = values.flat();
    const result = await db.query(query, flat);
    return result.rows.map(mapAssignment);
  }

  async listExpenses(groupId) {
    const result = await db.query(
      'SELECT * FROM splitpay_expenses WHERE group_id = $1 ORDER BY created_at DESC;',
      [groupId]
    );
    return result.rows.map(mapExpense);
  }

  async listAssignments(expenseId) {
    const result = await db.query(
      'SELECT * FROM splitpay_assignments WHERE expense_id = $1;',
      [expenseId]
    );
    return result.rows.map(mapAssignment);
  }
}

const splitPayRepository = new SplitPayRepository();
export default splitPayRepository;
