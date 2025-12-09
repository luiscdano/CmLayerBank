import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import BnplMerchant from '../entities/BnplMerchant.js';

const mapRow = (row) =>
  new BnplMerchant({
    id: row.id,
    name: row.name,
    category: row.category,
    qrPayload: row.qr_payload,
    createdAt: row.created_at
  });

const seedMerchants = [
  { name: 'La Sirena', category: 'retail', qr_payload: { merchantId: 'la-sirena' } },
  { name: 'Jumbo', category: 'retail', qr_payload: { merchantId: 'jumbo' } },
  { name: 'TecnoPlus', category: 'tech', qr_payload: { merchantId: 'tecnoplus' } },
  { name: 'ModaRD', category: 'fashion', qr_payload: { merchantId: 'modard' } }
];

const ensureSeeded = async () => {
  const existing = await db.query('SELECT COUNT(*) as total FROM bnpl_merchants;');
  const total = Number(existing.rows[0]?.total || 0);
  if (total > 0) return;
  for (const item of seedMerchants) {
    const id = crypto.randomUUID();
    await db.query(
      `INSERT INTO bnpl_merchants (id, name, category, qr_payload) VALUES ($1, $2, $3, $4)`,
      [id, item.name, item.category, JSON.stringify(item.qr_payload)]
    );
  }
};

const bnplMerchantRepository = {
  async list() {
    await ensureSeeded();
    const res = await db.query('SELECT * FROM bnpl_merchants ORDER BY name;');
    return res.rows.map(mapRow);
  },

  async findById(id) {
    const res = await db.query('SELECT * FROM bnpl_merchants WHERE id = $1 LIMIT 1;', [id]);
    if (!res.rowCount) return null;
    return mapRow(res.rows[0]);
  },

  async create({ name, category, qrPayload }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `INSERT INTO bnpl_merchants (id, name, category, qr_payload) VALUES ($1, $2, $3, $4) RETURNING *;`,
      [id, name, category, qrPayload || {}]
    );
    return mapRow(res.rows[0]);
  },

  async update(id, payload) {
    const fields = [];
    const params = [];
    if (payload.name !== undefined) {
      params.push(payload.name);
      fields.push(`name = $${params.length}`);
    }
    if (payload.category !== undefined) {
      params.push(payload.category);
      fields.push(`category = $${params.length}`);
    }
    if (payload.qrPayload !== undefined) {
      params.push(payload.qrPayload);
      fields.push(`qr_payload = $${params.length}`);
    }
    if (!fields.length) return this.findById(id);
    params.push(id);
    const res = await db.query(
      `UPDATE bnpl_merchants SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${params.length} RETURNING *;`,
      params
    );
    if (!res.rowCount) return null;
    return mapRow(res.rows[0]);
  },

  async remove(id) {
    await db.query('DELETE FROM bnpl_merchants WHERE id = $1;', [id]);
    return true;
  }
};

export default bnplMerchantRepository;
