import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';

class DashboardAiRepository {
  async storeSnapshot(userId, payload) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO ai_dashboards (id, user_id, insights, recommendations, predicted_cashflow)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const result = await db.query(query, [
      id,
      userId,
      JSON.stringify(payload.insights),
      JSON.stringify(payload.recommendations),
      payload.predictedCashflow
    ]);
    return result.rows[0];
  }

  async getLatest(userId) {
    const result = await db.query(
      'SELECT * FROM ai_dashboards WHERE user_id = $1 ORDER BY generated_at DESC LIMIT 1;',
      [userId]
    );
    if (!result.rowCount) return null;
    return result.rows[0];
  }
}

const aiDashboardsRepository = new DashboardAiRepository();
export default aiDashboardsRepository;
