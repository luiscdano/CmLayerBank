import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';

const mapRow = (row) => ({
  id: row.id,
  userId: row.user_id,
  channel: row.channel,
  template: row.template,
  payload: row.payload,
  status: row.status,
  sentAt: row.sent_at,
  createdAt: row.created_at
});

const notificationRepository = {
  async create({ userId, channel, template, payload, status }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `
      INSERT INTO notifications (id, user_id, channel, template, payload, status, sent_at)
      VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $6 = 'sent' THEN NOW() ELSE NULL END)
      RETURNING *;
    `,
      [id, userId, channel, template, payload || {}, status || 'pending']
    );
    return mapRow(res.rows[0]);
  },

  async listByUser(userId, { limit = 50 } = {}) {
    const res = await db.query(
      `
      SELECT * FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2;
    `,
      [userId, limit]
    );
    return res.rows.map(mapRow);
  },

  async updateStatus(id, status) {
    const res = await db.query(
      `UPDATE notifications SET status = $2, sent_at = CASE WHEN $2 = 'sent' THEN NOW() ELSE sent_at END WHERE id = $1 RETURNING *;`,
      [id, status]
    );
    if (!res.rowCount) return null;
    return mapRow(res.rows[0]);
  }
};

export default notificationRepository;
