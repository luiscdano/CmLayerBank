import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import SharedGoalAutosave from '../entities/SharedGoalAutosave.js';

const mapAutosave = (row) =>
  new SharedGoalAutosave({
    id: row.id,
    goalId: row.goal_id,
    amount: row.amount,
    frequency: row.frequency,
    nextRun: row.next_run,
    lastRun: row.last_run,
    active: row.active,
    metadata: row.metadata,
    createdAt: row.created_at
  });

class SharedGoalAutosaveRepository {
  async upsert({ goalId, amount, frequency, nextRun, metadata }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO shared_goal_autosaves (id, goal_id, amount, frequency, next_run, metadata)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (goal_id) DO UPDATE SET
        amount = EXCLUDED.amount,
        frequency = EXCLUDED.frequency,
        next_run = EXCLUDED.next_run,
        metadata = EXCLUDED.metadata,
        active = true,
        updated_at = NOW()
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      goalId,
      amount,
      frequency,
      nextRun ?? null,
      metadata ? JSON.stringify(metadata) : JSON.stringify({})
    ]);
    return mapAutosave(result.rows[0]);
  }

  async pause(goalId) {
    await db.query('UPDATE shared_goal_autosaves SET active = false WHERE goal_id = $1;', [goalId]);
  }

  async findByGoal(goalId) {
    const result = await db.query(
      'SELECT * FROM shared_goal_autosaves WHERE goal_id = $1 LIMIT 1;',
      [goalId]
    );
    if (!result.rowCount) return null;
    return mapAutosave(result.rows[0]);
  }
}

const sharedGoalAutosaveRepository = new SharedGoalAutosaveRepository();
export default sharedGoalAutosaveRepository;
