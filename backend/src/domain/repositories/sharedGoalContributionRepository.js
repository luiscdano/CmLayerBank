import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import SharedGoalContribution from '../entities/SharedGoalContribution.js';

const mapContribution = (row) =>
  new SharedGoalContribution({
    id: row.id,
    goalId: row.goal_id,
    userId: row.user_id,
    amount: row.amount,
    type: row.type,
    message: row.message,
    reference: row.reference,
    ledgerTransactionId: row.ledger_transaction_id,
    metadata: row.metadata,
    createdAt: row.created_at
  });

class SharedGoalContributionRepository {
  async create({ goalId, userId, amount, type, message, reference, ledgerTransactionId, metadata }, client) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO shared_goal_contributions (id, goal_id, user_id, amount, type, message, reference, ledger_transaction_id, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;
    `;
    const result = await (client || db).query(query, [
      id,
      goalId,
      userId,
      amount,
      type,
      message ?? null,
      reference ?? null,
      ledgerTransactionId ?? null,
      metadata ? JSON.stringify(metadata) : JSON.stringify({})
    ]);
    return mapContribution(result.rows[0]);
  }

  async listByGoal(goalId, { limit = 20 } = {}) {
    const query = `
      SELECT * FROM shared_goal_contributions
      WHERE goal_id = $1
      ORDER BY created_at DESC
      LIMIT $2;
    `;
    const result = await db.query(query, [goalId, limit]);
    return result.rows.map(mapContribution);
  }
}

const sharedGoalContributionRepository = new SharedGoalContributionRepository();
export default sharedGoalContributionRepository;
