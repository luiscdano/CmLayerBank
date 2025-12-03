import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import KycRecord from '../entities/KycRecord.js';

const runQuery = (client, text, params) => {
  if (client && typeof client.query === 'function') return client.query(text, params);
  return db.query(text, params);
};

const mapRowToRecord = (row) =>
  new KycRecord({
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    documentType: row.document_type,
    documentNumber: row.document_number,
    selfieUrl: row.selfie_url,
    status: row.status,
    attemptCount: row.attempt_count,
    lastAttempt: row.last_attempt,
    verifiedAt: row.verified_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });

const kycRepository = {
  async create({ userId, fullName, documentType, documentNumber, selfieUrl }, client) {
    const id = crypto.randomUUID();
    const result = await runQuery(
      client,
      `
      INSERT INTO kyc_records (id, user_id, full_name, document_type, document_number, selfie_url, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'pending')
      RETURNING *;
    `,
      [id, userId, fullName, documentType, documentNumber, selfieUrl || null]
    );
    return mapRowToRecord(result.rows[0]);
  },

  async findLatestForUser(userId, client) {
    const result = await runQuery(
      client,
      `
      SELECT * FROM kyc_records
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 1;
    `,
      [userId]
    );
    if (!result.rowCount) return null;
    return mapRowToRecord(result.rows[0]);
  },

  async updateStatus(id, status, client) {
    const result = await runQuery(
      client,
      `
      UPDATE kyc_records
      SET status = $2,
          verified_at = CASE WHEN $2 = 'approved' THEN NOW() ELSE verified_at END,
          updated_at = NOW()
      WHERE id = $1
      RETURNING *;
    `,
      [id, status]
    );
    if (!result.rowCount) return null;
    return mapRowToRecord(result.rows[0]);
  },

  async incrementAttempts(id, client) {
    const result = await runQuery(
      client,
      `
      UPDATE kyc_records
      SET attempt_count = attempt_count + 1,
          last_attempt = NOW(),
          updated_at = NOW()
      WHERE id = $1
      RETURNING *;
    `,
      [id]
    );
    if (!result.rowCount) return null;
    return mapRowToRecord(result.rows[0]);
  },

  async updateRecord(id, payload, client) {
    const { fullName, documentType, documentNumber, selfieUrl } = payload;
    const result = await runQuery(
      client,
      `
      UPDATE kyc_records
      SET full_name = COALESCE($2, full_name),
          document_type = COALESCE($3, document_type),
          document_number = COALESCE($4, document_number),
          selfie_url = COALESCE($5, selfie_url),
          updated_at = NOW()
      WHERE id = $1
      RETURNING *;
    `,
      [id, fullName || null, documentType || null, documentNumber || null, selfieUrl || null]
    );
    if (!result.rowCount) return null;
    return mapRowToRecord(result.rows[0]);
  }
};

export default kycRepository;
