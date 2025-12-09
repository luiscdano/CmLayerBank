import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';

const trustedDeviceRepository = {
  async add({ userId, deviceId }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `INSERT INTO trusted_devices (id, user_id, device_id, added_at) VALUES ($1, $2, $3, NOW()) RETURNING *;`,
      [id, userId, deviceId]
    );
    return res.rows[0];
  },

  async listByUser(userId) {
    const res = await db.query(
      `
      SELECT td.id,
             td.user_id,
             td.device_id,
             td.added_at,
             d.device_fingerprint,
             d.name,
             d.trust_level,
             d.last_seen
      FROM trusted_devices td
      JOIN devices d ON td.device_id = d.id
      WHERE td.user_id = $1
      ORDER BY td.added_at DESC;
    `,
      [userId]
    );
    return res.rows;
  },

  async findByFingerprint(userId, fingerprint) {
    const res = await db.query(
      `
      SELECT td.*
      FROM trusted_devices td
      JOIN devices d ON td.device_id = d.id
      WHERE td.user_id = $1 AND d.device_fingerprint = $2
      LIMIT 1;
    `,
      [userId, fingerprint]
    );
    if (!res.rowCount) return null;
    return res.rows[0];
  }
};

export default trustedDeviceRepository;
