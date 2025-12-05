const tables = [
  `
  CREATE TABLE IF NOT EXISTS bnpl_payments (
    id UUID PRIMARY KEY,
    order_id UUID NOT NULL REFERENCES bnpl_orders(id) ON DELETE CASCADE,
    installment_id UUID REFERENCES bnpl_installments(id) ON DELETE SET NULL,
    amount NUMERIC(18,2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'recorded',
    paid_at TIMESTAMPTZ,
    method TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS guardians (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    relation TEXT NOT NULL,
    contact JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS child_accounts (
    id UUID PRIMARY KEY,
    guardian_id UUID NOT NULL REFERENCES guardians(id) ON DELETE CASCADE,
    child_name TEXT NOT NULL,
    nickname TEXT,
    balance NUMERIC(18,2) NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'DOP',
    spending_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS child_rules (
    id UUID PRIMARY KEY,
    child_account_id UUID NOT NULL REFERENCES child_accounts(id) ON DELETE CASCADE,
    max_amount NUMERIC(18,2) NOT NULL DEFAULT 0,
    allowed_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
    blocked_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
    schedule JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS child_goals (
    id UUID PRIMARY KEY,
    child_account_id UUID NOT NULL REFERENCES child_accounts(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    target_amount NUMERIC(18,2) NOT NULL,
    progress NUMERIC(18,2) NOT NULL DEFAULT 0,
    reward TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS devices (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_fingerprint TEXT,
    name TEXT,
    trust_level TEXT DEFAULT 'low',
    last_seen TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS trusted_devices (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
    added_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS mfa_codes (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    consumed BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS risk_events (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    type TEXT NOT NULL,
    level TEXT NOT NULL,
    context JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  `
];

const migration = {
  id: '002_security_kids_bnpl',
  description: 'Kids extras, devices, MFA codes, risk events, bnpl payments',
  up: async (db) => {
    for (const sql of tables) {
      // eslint-disable-next-line no-await-in-loop
      await db.query(sql);
    }
  }
};

export default migration;
