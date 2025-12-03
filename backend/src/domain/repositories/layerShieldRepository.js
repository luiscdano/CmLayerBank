import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import LayerShieldSettings from '../entities/LayerShieldSettings.js';
import LayerShieldEvent from '../entities/LayerShieldEvent.js';

const mapSettings = (row) =>
  new LayerShieldSettings({
    userId: row.user_id,
    ghostMode: row.ghost_mode,
    hiddenAccounts: row.hidden_accounts,
    privacyRules: row.privacy_rules,
    dynamicLocks: row.dynamic_locks,
    biometricsPlaceholder: row.biometrics_placeholder,
    updatedAt: row.updated_at
  });

const mapEvent = (row) =>
  new LayerShieldEvent({
    id: row.id,
    userId: row.user_id,
    type: row.type,
    metadata: row.metadata,
    createdAt: row.created_at
  });

class LayerShieldRepository {
  async upsertSettings(userId, payload) {
    const query = `
      INSERT INTO layershield_settings (user_id, ghost_mode, hidden_accounts, privacy_rules, dynamic_locks, biometrics_placeholder)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (user_id) DO UPDATE SET
        ghost_mode = EXCLUDED.ghost_mode,
        hidden_accounts = EXCLUDED.hidden_accounts,
        privacy_rules = EXCLUDED.privacy_rules,
        dynamic_locks = EXCLUDED.dynamic_locks,
        biometrics_placeholder = EXCLUDED.biometrics_placeholder,
        updated_at = NOW()
      RETURNING *;
    `;
    const result = await db.query(query, [
      userId,
      payload.ghostMode,
      JSON.stringify(payload.hiddenAccounts || []),
      JSON.stringify(payload.privacyRules || {}),
      JSON.stringify(payload.dynamicLocks || {}),
      payload.biometricsPlaceholder ?? false
    ]);
    return mapSettings(result.rows[0]);
  }

  async getSettings(userId) {
    const result = await db.query('SELECT * FROM layershield_settings WHERE user_id = $1;', [userId]);
    if (!result.rowCount) return null;
    return mapSettings(result.rows[0]);
  }

  async logEvent(userId, type, metadata) {
    const id = crypto.randomUUID();
    await db.query(
      'INSERT INTO layershield_events (id, user_id, type, metadata) VALUES ($1, $2, $3, $4);',
      [id, userId, type, JSON.stringify(metadata || {})]
    );
  }

  async listEvents(userId, { limit = 20 } = {}) {
    const result = await db.query(
      'SELECT * FROM layershield_events WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2;',
      [userId, limit]
    );
    return result.rows.map(mapEvent);
  }
}

const layerShieldRepository = new LayerShieldRepository();
export default layerShieldRepository;
