import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';

const deviceRepository = {
  async create({ userId, deviceFingerprint, name, trustLevel = 'low' }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `INSERT INTO devices (id, user_id, device_fingerprint, name, trust_level, last_seen)
       VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING *;`,
      [id, userId, deviceFingerprint || null, name || 'device', trustLevel]
    );
    return res.rows[0];
  },

  async touch(id) {
    await db.query(`UPDATE devices SET last_seen = NOW() WHERE id = $1;`, [id]);
  }
};

export default deviceRepository;
