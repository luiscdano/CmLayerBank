import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import SharedGoalMember from '../entities/SharedGoalMember.js';

const mapMember = (row) =>
  new SharedGoalMember({
    id: row.id,
    goalId: row.goal_id,
    userId: row.user_id,
    role: row.role,
    permissions: row.permissions,
    joinedAt: row.joined_at
  });

class SharedGoalMemberRepository {
  async addMember({ goalId, userId, role, permissions }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO shared_goal_members (id, goal_id, user_id, role, permissions)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (goal_id, user_id) DO UPDATE SET role = EXCLUDED.role, permissions = EXCLUDED.permissions
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      goalId,
      userId,
      role,
      permissions ? JSON.stringify(permissions) : JSON.stringify({})
    ]);
    return mapMember(result.rows[0]);
  }

  async findMember(goalId, userId) {
    const result = await db.query(
      'SELECT * FROM shared_goal_members WHERE goal_id = $1 AND user_id = $2 LIMIT 1;',
      [goalId, userId]
    );
    if (!result.rowCount) return null;
    return mapMember(result.rows[0]);
  }

  async listMembers(goalId) {
    const result = await db.query(
      'SELECT * FROM shared_goal_members WHERE goal_id = $1 ORDER BY joined_at ASC;',
      [goalId]
    );
    return result.rows.map(mapMember);
  }
}

const sharedGoalMemberRepository = new SharedGoalMemberRepository();
export default sharedGoalMemberRepository;
