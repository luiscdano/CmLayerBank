import db from '../../infrastructure/database/client.js';

class RefreshTokenRepository {
  async store({ tokenHash, userId, expiresAt, deviceId }) {
    const query = `
      INSERT INTO refresh_tokens (token_hash, user_id, expires_at, device_id)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (token_hash) DO UPDATE SET
        user_id = EXCLUDED.user_id,
        expires_at = EXCLUDED.expires_at,
        device_id = EXCLUDED.device_id,
        created_at = NOW();
    `;
    await db.query(query, [tokenHash, userId, expiresAt, deviceId || null]);
  }

  async findByTokenHash(tokenHash) {
    const result = await db.query(
      'SELECT * FROM refresh_tokens WHERE token_hash = $1 LIMIT 1;',
      [tokenHash]
    );
    if (!result.rowCount) return null;
    return result.rows[0];
  }

  async deleteByTokenHash(tokenHash) {
    await db.query('DELETE FROM refresh_tokens WHERE token_hash = $1;', [
      tokenHash
    ]);
  }

  async deleteByUserId(userId) {
    await db.query('DELETE FROM refresh_tokens WHERE user_id = $1;', [userId]);
  }

  async deleteByUserAndDevice(userId, deviceId) {
    if (!deviceId) {
      return this.deleteByUserId(userId);
    }
    await db.query('DELETE FROM refresh_tokens WHERE user_id = $1 AND device_id = $2;', [
      userId,
      deviceId
    ]);
  }
}

const refreshTokenRepository = new RefreshTokenRepository();
export default refreshTokenRepository;
