import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';

const mapRow = (row) => ({
  id: row.id,
  merchantId: row.merchant_id,
  name: row.name,
  price: row.price,
  currency: row.currency,
  status: row.status,
  metadata: row.metadata,
  createdAt: row.created_at
});

const seedProducts = [
  { name: 'Gift Card La Sirena', price: 1500, currency: 'DOP', merchantHint: 'la-sirena' },
  { name: 'Audífonos Tech', price: 3200, currency: 'DOP', merchantHint: 'tecnoplus' },
  { name: 'Kit Escolar', price: 1200, currency: 'DOP', merchantHint: 'jumbo' }
];

const productRepository = {
  async ensureSeeded() {
    const totalRes = await db.query('SELECT COUNT(*)::int as total FROM products;');
    const total = Number(totalRes.rows[0]?.total || 0);
    if (total > 0) return;

    const merchants = await db.query('SELECT id, qr_payload FROM bnpl_merchants;');
    for (const item of seedProducts) {
      const merchantMatch = merchants.rows.find((m) => {
        const hint = m.qr_payload?.merchantId || m.qr_payload?.merchant;
        return hint === item.merchantHint;
      });
      const id = crypto.randomUUID();
      await db.query(
        `
        INSERT INTO products (id, merchant_id, name, price, currency, status, metadata)
        VALUES ($1, $2, $3, $4, $5, 'active', $6)
        `,
        [id, merchantMatch?.id || null, item.name, item.price, item.currency, {}]
      );
    }
  },

  async list({ status } = {}) {
    const clauses = [];
    const params = [];
    if (status) {
      params.push(status);
      clauses.push(`status = $${params.length}`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const res = await db.query(
      `SELECT * FROM products ${where} ORDER BY created_at DESC LIMIT 100;`,
      params
    );
    return res.rows.map(mapRow);
  },

  async create({ merchantId, name, price, currency, status, metadata }) {
    const id = crypto.randomUUID();
    const res = await db.query(
      `
      INSERT INTO products (id, merchant_id, name, price, currency, status, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `,
      [id, merchantId || null, name, price, currency || 'DOP', status || 'active', metadata || {}]
    );
    return mapRow(res.rows[0]);
  }
};

export default productRepository;
