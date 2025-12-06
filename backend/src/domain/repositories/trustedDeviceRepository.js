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
  }
};

export default trustedDeviceRepository;
