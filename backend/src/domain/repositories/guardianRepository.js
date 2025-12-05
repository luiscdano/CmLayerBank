import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import Guardian from '../entities/Guardian.js';

const mapRow = (row) =>
  new Guardian({
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    relation: row.relation,
    contact: row.contact,
    createdAt: row.created_at
  });

const guardianRepository = {
  async upsert({ userId, fullName, relation, contact }) {
    const existing = await db.query('SELECT * FROM guardians WHERE user_id = $1 LIMIT 1;', [userId]);
    if (existing.rowCount) {
      const res = await db.query(
        `UPDATE guardians SET full_name = $1, relation = $2, contact = $3 WHERE user_id = $4 RETURNING *;`,
        [fullName, relation, contact || {}, userId]
      );
      return mapRow(res.rows[0]);
    }
    const id = crypto.randomUUID();
    const res = await db.query(
      `INSERT INTO guardians (id, user_id, full_name, relation, contact) VALUES ($1, $2, $3, $4, $5) RETURNING *;`,
      [id, userId, fullName, relation, contact || {}]
    );
    return mapRow(res.rows[0]);
  },

  async findByUser(userId) {
    const res = await db.query('SELECT * FROM guardians WHERE user_id = $1 LIMIT 1;', [userId]);
    if (!res.rowCount) return null;
    return mapRow(res.rows[0]);
  }
};

export default guardianRepository;
