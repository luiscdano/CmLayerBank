import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import ChildGoal from '../entities/ChildGoal.js';

const mapRow = (row) =>
  new ChildGoal({
    id: row.id,
    childAccountId: row.child_account_id,
    title: row.title,
    targetAmount: row.target_amount,
    progress: row.progress,
    reward: row.reward,
    status: row.status,
    createdAt: row.created_at
  });

const childGoalRepository = {
  async create({ childAccountId, title, targetAmount, reward }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `
      INSERT INTO child_goals (id, child_account_id, title, target_amount, progress, reward, status)
      VALUES ($1, $2, $3, $4, 0, $5, 'active')
      RETURNING *;
    `,
      [id, childAccountId, title, targetAmount, reward || null]
    );
    return mapRow(res.rows[0]);
  },

  async list(childAccountId) {
    const res = await db.query(
      `SELECT * FROM child_goals WHERE child_account_id = $1 ORDER BY created_at DESC;`,
      [childAccountId]
    );
    return res.rows.map(mapRow);
  }
};

export default childGoalRepository;
