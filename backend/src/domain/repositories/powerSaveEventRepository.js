import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import PowerSaveEvent from '../entities/PowerSaveEvent.js';

const runQuery = (client, text, params) => {
  if (client) return client.query(text, params);
  return db.query(text, params);
};

const mapRow = (row) =>
  new PowerSaveEvent({
    id: row.id,
    goalId: row.goal_id,
    transactionAmount: row.transaction_amount,
    roundUpAmount: row.round_up_amount,
    contribution: row.contribution,
    description: row.description,
    metadata: row.metadata,
    createdAt: row.created_at
  });

class PowerSaveEventRepository {
  async create({ goalId, transactionAmount, roundUpAmount, contribution, description, metadata }, client) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO power_save_events (id, goal_id, transaction_amount, round_up_amount, contribution, description, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    const result = await runQuery(client, query, [
      id,
      goalId,
      transactionAmount,
      roundUpAmount,
      contribution,
      description ?? null,
      metadata ? JSON.stringify(metadata) : JSON.stringify({})
    ]);
    return mapRow(result.rows[0]);
  }

  async listByGoal(goalId, { limit = 50 } = {}) {
    const result = await db.query(
      'SELECT * FROM power_save_events WHERE goal_id = $1 ORDER BY created_at DESC LIMIT $2;',
      [goalId, limit]
    );
    return result.rows.map(mapRow);
  }
}

const powerSaveEventRepository = new PowerSaveEventRepository();
export default powerSaveEventRepository;
