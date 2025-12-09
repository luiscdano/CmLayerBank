const migration = {
  id: '004_constraints_indexes',
  description: 'Balance constraints, device tracking y nuevos índices de performance',
  up: async (db) => {
    // Constraints de saldo no negativo
    await db.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE table_name = 'accounts' AND constraint_name = 'accounts_balance_non_negative'
        ) THEN
          ALTER TABLE accounts ADD CONSTRAINT accounts_balance_non_negative CHECK (balance >= 0);
        END IF;
      END$$;
    `);

    await db.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE table_name = 'subaccounts' AND constraint_name = 'subaccounts_balance_non_negative'
        ) THEN
          ALTER TABLE subaccounts ADD CONSTRAINT subaccounts_balance_non_negative CHECK (balance >= 0);
        END IF;
      END$$;
    `);

    // Columnas y tracking de dispositivos para refresh tokens
    await db.query(`
      ALTER TABLE refresh_tokens
      ADD COLUMN IF NOT EXISTS device_id TEXT;
    `);
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_device
      ON refresh_tokens (user_id, device_id);
    `);

    // Índices de performance y consultas operativas
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_bnpl_installments_status_due
      ON bnpl_installments (status, due_date);
    `);
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_microloan_payments_status_due
      ON microloan_payments (status, due_date);
    `);
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_risk_events_user_created
      ON risk_events (user_id, created_at);
    `);
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_qr_transactions_user_created
      ON qr_transactions (user_id, created_at);
    `);
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_ai_interest_history_account
      ON ai_interest_history (account_id, applied_at);
    `);
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_account_transactions_account_created
      ON account_transactions (account_id, created_at);
    `);
  }
};

export default migration;
