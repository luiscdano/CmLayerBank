import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import db from '../../infrastructure/database/client.js';

const hashCode = async (code) => bcrypt.hash(code, 10);

const mfaCodeRepository = {
  async createCode(userId, code, expiresAt) {
    const id = crypto.randomUUID();
    const codeHash = await hashCode(code);
    await db.query(
      `INSERT INTO mfa_codes (id, user_id, code_hash, expires_at, consumed) VALUES ($1, $2, $3, $4, false);`,
      [id, userId, codeHash, expiresAt]
    );
    return { id, userId, expiresAt };
  },

  async getLatestValid(userId) {
    const res = await db.query(
      `SELECT * FROM mfa_codes WHERE user_id = $1 AND consumed = false AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1;`,
      [userId]
    );
    if (!res.rowCount) return null;
    return res.rows[0];
  },

  async consume(id) {
    await db.query(`UPDATE mfa_codes SET consumed = true WHERE id = $1;`, [id]);
  },

  async verifyCode(id, code) {
    const res = await db.query(`SELECT code_hash FROM mfa_codes WHERE id = $1 LIMIT 1;`, [id]);
    if (!res.rowCount) return false;
    const stored = res.rows[0].code_hash;
    return bcrypt.compare(code, stored);
  }
};

export default mfaCodeRepository;
