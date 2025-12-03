import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import Subaccount from '../entities/Subaccount.js';

const runQuery = (client, text, params) => {
  if (client) {
    return client.query(text, params);
  }
  return db.query(text, params);
};

const mapRowToSubaccount = (row) =>
  new Subaccount({
    id: row.id,
    accountId: row.account_id,
    name: row.name,
    goalAmount: row.goal_amount,
    balance: row.balance,
    createdAt: row.created_at
  });

class SubaccountRepository {
  async create({ accountId, name, goalAmount }, client) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO subaccounts (id, account_id, name, goal_amount)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const result = await runQuery(client, query, [
      id,
      accountId,
      name,
      goalAmount ?? null
    ]);
    return mapRowToSubaccount(result.rows[0]);
  }

  async listByAccount(accountId) {
    const result = await db.query(
      'SELECT * FROM subaccounts WHERE account_id = $1 ORDER BY created_at DESC;',
      [accountId]
    );
    return result.rows.map(mapRowToSubaccount);
  }

  async findById(subaccountId, client) {
    const result = await runQuery(
      client,
      'SELECT * FROM subaccounts WHERE id = $1 LIMIT 1;',
      [subaccountId]
    );
    if (!result.rowCount) return null;
    return mapRowToSubaccount(result.rows[0]);
  }

  async adjustBalance(subaccountId, delta, client) {
    const query = `
      UPDATE subaccounts
      SET balance = balance + $1
      WHERE id = $2 AND balance + $1 >= 0
      RETURNING *;
    `;
    const result = await runQuery(client, query, [delta, subaccountId]);
    if (!result.rowCount) return null;
    return mapRowToSubaccount(result.rows[0]);
  }
}

const subaccountRepository = new SubaccountRepository();
export default subaccountRepository;
