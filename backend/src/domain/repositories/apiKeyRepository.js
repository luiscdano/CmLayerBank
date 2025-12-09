import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';

const mapRow = (row) => ({
  id: row.id,
  partner: row.partner,
  scopes: row.scopes || [],
  status: row.status,
  userId: row.user_id,
  createdAt: row.created_at
});

const hashSecret = (secret) =>
  crypto.createHash('sha256').update(secret).digest('hex');

const apiKeyRepository = {
  async create({ partner, secret, scopes = [], userId, status = 'active' }) {
    const id = crypto.randomUUID();
    const secretHash = hashSecret(secret);
    const res = await db.query(
      `
      INSERT INTO api_keys (id, secret_hash, partner, scopes, status, user_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `,
      [id, secretHash, partner, scopes, status, userId]
    );
    return { ...mapRow(res.rows[0]), rawSecret: secret };
  },

  async findBySecret(secret) {
    const secretHash = hashSecret(secret);
    const res = await db.query(
      `SELECT * FROM api_keys WHERE secret_hash = $1 AND status = 'active' LIMIT 1;`,
      [secretHash]
    );
    if (!res.rowCount) return null;
    return mapRow(res.rows[0]);
  },

  async list() {
    const res = await db.query(`SELECT * FROM api_keys ORDER BY created_at DESC;`);
    return res.rows.map(mapRow);
  }
};

export default apiKeyRepository;
