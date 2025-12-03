import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import SavingGoal from '../entities/SavingGoal.js';

const runQuery = (client, text, params) => {
  if (client) return client.query(text, params);
  return db.query(text, params);
};

const mapRowToGoal = (row) =>
  new SavingGoal({
    id: row.id,
    userId: row.user_id,
    accountId: row.account_id,
    name: row.name,
    description: row.description,
    targetAmount: row.target_amount,
    currentAmount: row.current_amount,
    deadline: row.deadline,
    status: row.status,
    aiScore: row.ai_score,
    aiRecommendation: row.ai_recommendation,
    powerSaveMode: row.power_save_mode,
    roundUpTo: row.round_up_to,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });

class SavingGoalRepository {
  async create({ userId, accountId, name, description, targetAmount, deadline }, client) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO saving_goals (id, user_id, account_id, name, description, target_amount, deadline)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    const result = await runQuery(client, query, [
      id,
      userId,
      accountId ?? null,
      name,
      description ?? null,
      targetAmount,
      deadline ?? null
    ]);
    return mapRowToGoal(result.rows[0]);
  }

  async listByUser(userId) {
    const result = await db.query(
      'SELECT * FROM saving_goals WHERE user_id = $1 ORDER BY created_at DESC;',
      [userId]
    );
    return result.rows.map(mapRowToGoal);
  }

  async findByIdForUser(goalId, userId, client) {
    const result = await runQuery(
      client,
      'SELECT * FROM saving_goals WHERE id = $1 AND user_id = $2 LIMIT 1;',
      [goalId, userId]
    );
    if (!result.rowCount) return null;
    return mapRowToGoal(result.rows[0]);
  }

  async updateGoal(goalId, userId, fields, client) {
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
          aiScore: 'ai_score',
          aiRecommendation: 'ai_recommendation',
          powerSaveMode: 'power_save_mode',
          roundUpTo: 'round_up_to'
        }[key];
      if (!column) return;
      setClauses.push(`${column} = $${idx}`);
      values.push(value);
      idx += 1;
    });

    setClauses.push(`updated_at = NOW()`);

    const query = `
      UPDATE saving_goals
      SET ${setClauses.join(', ')}
      WHERE id = $${idx} AND user_id = $${idx + 1}
      RETURNING *;
    `;
    values.push(goalId, userId);
    const result = await runQuery(client, query, values);
    if (!result.rowCount) return null;
    return mapRowToGoal(result.rows[0]);
  }

  async incrementAmount(goalId, userId, delta, client) {
    const query = `
      UPDATE saving_goals
      SET current_amount = current_amount + $1,
          updated_at = NOW()
      WHERE id = $2 AND user_id = $3
      RETURNING *;
    `;
    const result = await runQuery(client, query, [delta, goalId, userId]);
    if (!result.rowCount) return null;
    return mapRowToGoal(result.rows[0]);
  }
}

const savingGoalRepository = new SavingGoalRepository();
export default savingGoalRepository;
