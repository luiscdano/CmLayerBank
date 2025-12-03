import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import SharedGoal from '../entities/SharedGoal.js';

const runQuery = (client, text, params) => {
  if (client) return client.query(text, params);
  return db.query(text, params);
};

const mapGoal = (row) =>
  new SharedGoal({
    id: row.id,
    ownerId: row.owner_id,
    accountId: row.account_id,
    name: row.name,
    description: row.description,
    targetAmount: row.target_amount,
    currentAmount: row.current_amount,
    deadline: row.deadline,
    status: row.status,
    autosaveEnabled: row.autosave_enabled,
    autosaveAmount: row.autosave_amount,
    autosaveFrequency: row.autosave_frequency,
    powerSaveMode: row.power_save_mode,
    roundUpTo: row.round_up_to,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });

class SharedGoalRepository {
  async create({ ownerId, accountId, name, description, targetAmount, deadline }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO shared_goals (id, owner_id, account_id, name, description, target_amount, deadline)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      ownerId,
      accountId ?? null,
      name,
      description ?? null,
      targetAmount,
      deadline ?? null
    ]);
    return mapGoal(result.rows[0]);
  }

  async findById(goalId, client) {
    const result = await runQuery(client, 'SELECT * FROM shared_goals WHERE id = $1 LIMIT 1;', [
      goalId
    ]);
    if (!result.rowCount) return null;
    return mapGoal(result.rows[0]);
  }

  async findForUser(goalId, userId) {
    const query = `
      SELECT g.* FROM shared_goals g
      JOIN shared_goal_members m ON m.goal_id = g.id
      WHERE g.id = $1 AND m.user_id = $2
      LIMIT 1;
    `;
    const result = await db.query(query, [goalId, userId]);
    if (!result.rowCount) return null;
    return mapGoal(result.rows[0]);
  }

  async listForUser(userId) {
    const query = `
      SELECT g.*, m.role FROM shared_goals g
      JOIN shared_goal_members m ON m.goal_id = g.id
      WHERE m.user_id = $1
      ORDER BY g.created_at DESC;
    `;
    const result = await db.query(query, [userId]);
    return result.rows.map((row) => ({ goal: mapGoal(row), role: row.role }));
  }

  async update(goalId, fields, client) {
    const setClauses = [];
    const values = [];
    let idx = 1;
    Object.entries(fields).forEach(([key, value]) => {
      if (value === undefined) return;
      const column =
        {
          name: 'name',
          description: 'description',
          targetAmount: 'target_amount',
          currentAmount: 'current_amount',
          deadline: 'deadline',
          status: 'status',
          autosaveEnabled: 'autosave_enabled',
          autosaveAmount: 'autosave_amount',
          autosaveFrequency: 'autosave_frequency',
          powerSaveMode: 'power_save_mode',
          roundUpTo: 'round_up_to'
        }[key];
      if (!column) return;
      setClauses.push(`${column} = $${idx}`);
      values.push(value);
      idx += 1;
    });
    setClauses.push('updated_at = NOW()');
    const query = `
      UPDATE shared_goals
      SET ${setClauses.join(', ')}
      WHERE id = $${idx}
      RETURNING *;
    `;
    values.push(goalId);
    const result = await runQuery(client, query, values);
    if (!result.rowCount) return null;
    return mapGoal(result.rows[0]);
  }

  async incrementAmount(goalId, delta, client) {
    const query = `
      UPDATE shared_goals
      SET current_amount = current_amount + $1,
          updated_at = NOW()
      WHERE id = $2
      RETURNING *;
    `;
    const result = await runQuery(client, query, [delta, goalId]);
    if (!result.rowCount) return null;
    return mapGoal(result.rows[0]);
  }
}

const sharedGoalRepository = new SharedGoalRepository();
export default sharedGoalRepository;
