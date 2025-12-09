import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import Account from '../entities/Account.js';

// Runner unificado (pool o client en transacciones)
const runQuery = (client, text, params) => {
  if (client) return client.query(text, params);
  if (typeof db.query === 'function') return db.query(text, params);
  if (db.pool && typeof db.pool.query === 'function') return db.pool.query(text, params);
  throw new Error('No hay cliente ni pool disponible');
};

// Mapear fila de BD a objeto de dominio
const mapRowToAccount = (row) => {
  if (!row) return null;

  const source = row;

  const account = {
    id: source.id,
    userId: source.user_id ?? source.userId,
    name: source.name,
    type: source.type,
    currency: source.currency,
    balance: source.balance,
    createdAt: source.created_at ?? source.createdAt ?? null
  };

  try {
    return new Account(account);
  } catch {
    return account;
  }
};

const accountRepository = {
  async create({ userId, name, type, currency }, client) {
    const id = crypto.randomUUID();

    const query = `
      INSERT INTO accounts (id, user_id, name, type, currency, balance, created_at)
      VALUES ($1, $2, $3, $4, $5, 0, NOW())
      RETURNING *;
    `;

    const params = [id, userId, name, type, currency];
    const result = await runQuery(client, query, params);

    if (!result.rowCount || !result.rows[0]) {
      console.error('Fallo al crear la cuenta', { result });
      const error = new Error('No se pudo crear la cuenta');
      error.status = 500;
      throw error;
    }

    return mapRowToAccount(result.rows[0]);
  },

  async findById(id, client) {
    const result = await runQuery(
      client,
      `SELECT * FROM accounts WHERE id = $1 LIMIT 1`,
      [id]
    );
    return mapRowToAccount(result.rows[0]);
  },

  async findByIdForUser(id, userId, client) {
    const result = await runQuery(
      client,
      `SELECT * FROM accounts WHERE id = $1 AND user_id = $2 LIMIT 1`,
      [id, userId]
    );
    return mapRowToAccount(result.rows[0]);
  },

  async listByUser(userId, client) {
    const result = await runQuery(
      client,
      `SELECT * FROM accounts WHERE user_id = $1 ORDER BY created_at ASC`,
      [userId]
    );
    return result.rows.map(mapRowToAccount);
  },

  async findAllByUser(userId, client) {
    return this.listByUser(userId, client);
  },

  async adjustBalance(id, delta, client) {
    const result = await runQuery(
      client,
      `
      UPDATE accounts
      SET balance = balance + $2
      WHERE id = $1
        AND balance + $2 >= 0
      RETURNING *
    `,
      [id, delta]
    );

    if (!result.rowCount) return null;
    return mapRowToAccount(result.rows[0]);
  }
};

export default accountRepository;
