import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import SharedGoalMessage from '../entities/SharedGoalMessage.js';

const mapMessage = (row) =>
  new SharedGoalMessage({
    id: row.id,
    goalId: row.goal_id,
    userId: row.user_id,
    content: row.content,
    createdAt: row.created_at
  });

class SharedGoalMessageRepository {
  async create({ goalId, userId, content }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO shared_goal_messages (id, goal_id, user_id, content)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const result = await db.query(query, [id, goalId, userId, content]);
    return mapMessage(result.rows[0]);
  }

  async list(goalId, { limit = 20 } = {}) {
    const result = await db.query(
      'SELECT * FROM shared_goal_messages WHERE goal_id = $1 ORDER BY created_at DESC LIMIT $2;',
      [goalId, limit]
    );
    return result.rows.map(mapMessage);
  }
}

const sharedGoalMessageRepository = new SharedGoalMessageRepository();
export default sharedGoalMessageRepository;
