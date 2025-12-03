import db from '../../infrastructure/database/client.js';

class RefreshTokenRepository {
  async store({ tokenHash, userId, expiresAt }) {
    const query = `
      INSERT INTO refresh_tokens (token_hash, user_id, expires_at)
      VALUES ($1, $2, $3)
      ON CONFLICT (token_hash) DO UPDATE SET
        user_id = EXCLUDED.user_id,
        expires_at = EXCLUDED.expires_at,
        created_at = NOW();
    `;
    await db.query(query, [tokenHash, userId, expiresAt]);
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
}

const refreshTokenRepository = new RefreshTokenRepository();
export default refreshTokenRepository;
