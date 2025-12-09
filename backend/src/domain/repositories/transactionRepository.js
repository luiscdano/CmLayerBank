import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import AccountTransaction from '../entities/AccountTransaction.js';

const runQuery = (client, text, params) => {
  if (client) {
    return client.query(text, params);
  }
  return db.query(text, params);
};

const mapRowToTransaction = (row) =>
  new AccountTransaction({
    id: row.id,
    accountId: row.account_id,
    subaccountId: row.subaccount_id,
    type: row.type,
    amount: row.amount,
    description: row.description,
    balanceAfter: row.balance_after,
    createdAt: row.created_at,
    reference: row.reference,
    status: row.status,
    reversalOf: row.reversal_of,
    metadata: row.metadata,
    userId: row.user_id
  });

class TransactionRepository {
  async create(
    { accountId, subaccountId, type, amount, description, balanceAfter, reference, status, reversalOf, metadata },
    client
  ) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO account_transactions (id, account_id, subaccount_id, type, amount, description, balance_after, reference, status, reversal_of, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *;
    `;
    const result = await runQuery(client, query, [
      id,
      accountId,
      subaccountId ?? null,
      type,
      amount,
      description ?? null,
      balanceAfter,
      reference ?? null,
      status ?? 'completed',
      reversalOf ?? null,
      metadata ? JSON.stringify(metadata) : JSON.stringify({})
    ]);
    return mapRowToTransaction(result.rows[0]);
  }

  async listByAccount(accountId, { limit = 50 } = {}) {
    const query = `
      SELECT t.*, a.user_id FROM account_transactions t
      JOIN accounts a ON t.account_id = a.id
      WHERE t.account_id = $1
      ORDER BY t.created_at DESC
      LIMIT $2;
    `;
    const result = await db.query(query, [accountId, limit]);
    return result.rows.map(mapRowToTransaction);
  }

  async listByUser(userId, { limit = 100 } = {}) {
    const query = `
      SELECT t.*, a.user_id FROM account_transactions t
      JOIN accounts a ON t.account_id = a.id
      WHERE a.user_id = $1
      ORDER BY t.created_at DESC
      LIMIT $2;
    `;
    const result = await db.query(query, [userId, limit]);
    return result.rows.map(mapRowToTransaction);
  }

  async findByIdWithUser(transactionId) {
    const query = `
      SELECT t.*, a.user_id FROM account_transactions t
      JOIN accounts a ON t.account_id = a.id
      WHERE t.id = $1
      LIMIT 1;
    `;
    const result = await db.query(query, [transactionId]);
    if (!result.rowCount) return null;
    return mapRowToTransaction(result.rows[0]);
  }

  async updateStatus(transactionId, status, metadata) {
    const query = `
      UPDATE account_transactions
      SET status = $2,
          metadata = COALESCE(metadata, '{}'::jsonb) || $3::jsonb
      WHERE id = $1
      RETURNING *;
    `;
    const result = await db.query(query, [
      transactionId,
      status,
      JSON.stringify(metadata || {})
    ]);
    if (!result.rowCount) return null;
    return mapRowToTransaction(result.rows[0]);
  }

  async sumSpentLast24h(userId) {
    const query = `
      SELECT COALESCE(SUM(ABS(t.amount)), 0) AS total
      FROM account_transactions t
      JOIN accounts a ON t.account_id = a.id
      WHERE a.user_id = $1
        AND t.type IN ('withdraw', 'transfer_out', 'transfer_debit', 'payment', 'purchase')
        AND t.created_at >= NOW() - INTERVAL '1 day';
    `;
    const result = await db.query(query, [userId]);
    return Number(result.rows[0]?.total || 0);
  }
}

const transactionRepository = new TransactionRepository();
export default transactionRepository;
