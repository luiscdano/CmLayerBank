import db from './client.js';

const usersTable = `
  CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const accountsTable = `
  CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    currency TEXT NOT NULL DEFAULT 'DOP',
    balance NUMERIC(18,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const subaccountsTable = `
  CREATE TABLE IF NOT EXISTS subaccounts (
    id UUID PRIMARY KEY,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    goal_amount NUMERIC(18,2),
    balance NUMERIC(18,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const transactionsTable = `
  CREATE TABLE IF NOT EXISTS account_transactions (
    id UUID PRIMARY KEY,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    subaccount_id UUID REFERENCES subaccounts(id) ON DELETE SET NULL,
    type TEXT NOT NULL,
    amount NUMERIC(18,2) NOT NULL,
    description TEXT,
    balance_after NUMERIC(18,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reference TEXT,
    status TEXT NOT NULL DEFAULT 'completed',
    reversal_of UUID REFERENCES account_transactions(id) ON DELETE SET NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
  );
`;

const refreshTokensTable = `
  CREATE TABLE IF NOT EXISTS refresh_tokens (
    token_hash TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const kycRecordsTable = `
  CREATE TABLE IF NOT EXISTS kyc_records (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    document_type TEXT NOT NULL,
    document_number TEXT NOT NULL,
    selfie_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    attempt_count INTEGER NOT NULL DEFAULT 0,
    last_attempt TIMESTAMPTZ,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const savingGoalsTable = `
  CREATE TABLE IF NOT EXISTS saving_goals (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    target_amount NUMERIC(18,2) NOT NULL,
    current_amount NUMERIC(18,2) NOT NULL DEFAULT 0,
    deadline DATE,
    status TEXT NOT NULL DEFAULT 'active',
    ai_score NUMERIC(5,2),
    ai_recommendation TEXT,
    power_save_mode BOOLEAN NOT NULL DEFAULT false,
    round_up_to NUMERIC(5,2) NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const powerSaveEventsTable = `
  CREATE TABLE IF NOT EXISTS power_save_events (
    id UUID PRIMARY KEY,
    goal_id UUID NOT NULL REFERENCES saving_goals(id) ON DELETE CASCADE,
    transaction_amount NUMERIC(18,2) NOT NULL,
    round_up_amount NUMERIC(18,2) NOT NULL,
    contribution NUMERIC(18,2) NOT NULL,
    description TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const sharedGoalsTable = `
  CREATE TABLE IF NOT EXISTS shared_goals (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    target_amount NUMERIC(18,2) NOT NULL,
    current_amount NUMERIC(18,2) NOT NULL DEFAULT 0,
    deadline DATE,
    status TEXT NOT NULL DEFAULT 'active',
    autosave_enabled BOOLEAN NOT NULL DEFAULT false,
    autosave_amount NUMERIC(18,2) NOT NULL DEFAULT 0,
    autosave_frequency TEXT DEFAULT 'monthly',
    power_save_mode BOOLEAN NOT NULL DEFAULT false,
    round_up_to NUMERIC(5,2) NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const sharedGoalMembersTable = `
  CREATE TABLE IF NOT EXISTS shared_goal_members (
    id UUID PRIMARY KEY,
    goal_id UUID NOT NULL REFERENCES shared_goals(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(goal_id, user_id)
  );
`;

const sharedGoalContributionsTable = `
  CREATE TABLE IF NOT EXISTS shared_goal_contributions (
    id UUID PRIMARY KEY,
    goal_id UUID NOT NULL REFERENCES shared_goals(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    amount NUMERIC(18,2) NOT NULL,
    type TEXT NOT NULL,
    message TEXT,
    reference TEXT,
    ledger_transaction_id UUID REFERENCES account_transactions(id) ON DELETE SET NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const sharedGoalMessagesTable = `
  CREATE TABLE IF NOT EXISTS shared_goal_messages (
    id UUID PRIMARY KEY,
    goal_id UUID NOT NULL REFERENCES shared_goals(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const sharedGoalAutosavesTable = `
  CREATE TABLE IF NOT EXISTS shared_goal_autosaves (
    id UUID PRIMARY KEY,
    goal_id UUID NOT NULL REFERENCES shared_goals(id) ON DELETE CASCADE,
    amount NUMERIC(18,2) NOT NULL,
    frequency TEXT NOT NULL,
    next_run TIMESTAMPTZ,
    last_run TIMESTAMPTZ,
    active BOOLEAN NOT NULL DEFAULT true,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const splitpayGroupsTable = `
  CREATE TABLE IF NOT EXISTS splitpay_groups (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    settlement_account UUID REFERENCES accounts(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const splitpayMembersTable = `
  CREATE TABLE IF NOT EXISTS splitpay_members (
    id UUID PRIMARY KEY,
    group_id UUID NOT NULL REFERENCES splitpay_groups(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    weight NUMERIC(10,4) NOT NULL DEFAULT 1,
    ai_adjustment NUMERIC(10,4) NOT NULL DEFAULT 0,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(group_id, user_id)
  );
`;

const splitpayExpensesTable = `
  CREATE TABLE IF NOT EXISTS splitpay_expenses (
    id UUID PRIMARY KEY,
    group_id UUID NOT NULL REFERENCES splitpay_groups(id) ON DELETE CASCADE,
    paid_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount NUMERIC(18,2) NOT NULL,
    description TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const splitpayAssignmentsTable = `
  CREATE TABLE IF NOT EXISTS splitpay_assignments (
    id UUID PRIMARY KEY,
    expense_id UUID NOT NULL REFERENCES splitpay_expenses(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    share NUMERIC(18,2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
  );
`;

const virtualBoxesTable = `
  CREATE TABLE IF NOT EXISTS virtual_boxes (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    balance NUMERIC(18,2) NOT NULL DEFAULT 0,
    rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    multi_sig BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const virtualBoxMembersTable = `
  CREATE TABLE IF NOT EXISTS virtual_box_members (
    id UUID PRIMARY KEY,
    box_id UUID NOT NULL REFERENCES virtual_boxes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    approvals_required INTEGER NOT NULL DEFAULT 1,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(box_id, user_id)
  );
`;

const virtualBoxTransactionsTable = `
  CREATE TABLE IF NOT EXISTS virtual_box_transactions (
    id UUID PRIMARY KEY,
    box_id UUID NOT NULL REFERENCES virtual_boxes(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    amount NUMERIC(18,2) NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    approvals JSONB NOT NULL DEFAULT '{}'::jsonb,
    ledger_transaction_id UUID REFERENCES account_transactions(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const cardsTable = `
  CREATE TABLE IF NOT EXISTS cards (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT 'VISA',
    last4 TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    credit_limit NUMERIC(18,2) NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const savingsAutomationsTable = `
  CREATE TABLE IF NOT EXISTS savings_automations (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    amount NUMERIC(18,2) NOT NULL,
    frequency TEXT NOT NULL,
    next_run TIMESTAMPTZ,
    last_run TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const aiInterestHistoryTable = `
  CREATE TABLE IF NOT EXISTS ai_interest_history (
    id UUID PRIMARY KEY,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    rate NUMERIC(6,4) NOT NULL,
    amount NUMERIC(18,2) NOT NULL,
    factors JSONB NOT NULL,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const creditScoreTable = `
  CREATE TABLE IF NOT EXISTS credit_scores (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    score NUMERIC(5,2) NOT NULL,
    factors JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const creditScoreHistoryTable = `
  CREATE TABLE IF NOT EXISTS credit_score_history (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score NUMERIC(5,2) NOT NULL,
    factors JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const microloansTable = `
  CREATE TABLE IF NOT EXISTS microloans (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount NUMERIC(18,2) NOT NULL,
    status TEXT NOT NULL,
    interest_rate NUMERIC(5,2) NOT NULL,
    term_months INTEGER NOT NULL,
    approved_at TIMESTAMPTZ,
    disbursed_at TIMESTAMPTZ,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const microloanPaymentsTable = `
  CREATE TABLE IF NOT EXISTS microloan_payments (
    id UUID PRIMARY KEY,
    loan_id UUID NOT NULL REFERENCES microloans(id) ON DELETE CASCADE,
    due_date DATE NOT NULL,
    amount NUMERIC(18,2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    paid_at TIMESTAMPTZ,
    ledger_transaction_id UUID REFERENCES account_transactions(id) ON DELETE SET NULL
  );
`;

const layershieldSettingsTable = `
  CREATE TABLE IF NOT EXISTS layershield_settings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    ghost_mode BOOLEAN NOT NULL DEFAULT false,
    hidden_accounts JSONB NOT NULL DEFAULT '[]'::jsonb,
    privacy_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    dynamic_locks JSONB NOT NULL DEFAULT '{}'::jsonb,
    biometrics_placeholder BOOLEAN NOT NULL DEFAULT false,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const layershieldEventsTable = `
  CREATE TABLE IF NOT EXISTS layershield_events (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const aiDashboardsTable = `
  CREATE TABLE IF NOT EXISTS ai_dashboards (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    insights JSONB NOT NULL,
    recommendations JSONB NOT NULL,
    predicted_cashflow NUMERIC(18,2),
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const simulatorHistoryTable = `
  CREATE TABLE IF NOT EXISTS simulator_history (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    type TEXT NOT NULL,
    input JSONB NOT NULL,
    result JSONB NOT NULL,
    exported BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const bnplMerchantsTable = `
  CREATE TABLE IF NOT EXISTS bnpl_merchants (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    qr_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const bnplOrdersTable = `
  CREATE TABLE IF NOT EXISTS bnpl_orders (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    merchant_id UUID REFERENCES bnpl_merchants(id) ON DELETE SET NULL,
    amount NUMERIC(18,2) NOT NULL,
    installments INTEGER NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'approved',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const bnplInstallmentsTable = `
  CREATE TABLE IF NOT EXISTS bnpl_installments (
    id UUID PRIMARY KEY,
    order_id UUID NOT NULL REFERENCES bnpl_orders(id) ON DELETE CASCADE,
    number INTEGER NOT NULL,
    due_date DATE NOT NULL,
    amount NUMERIC(18,2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const qrTransactionsTable = `
  CREATE TABLE IF NOT EXISTS qr_transactions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    merchant_id UUID REFERENCES bnpl_merchants(id) ON DELETE SET NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    amount NUMERIC(18,2) NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'DOP',
    status TEXT NOT NULL DEFAULT 'scanned',
    type TEXT NOT NULL DEFAULT 'scan',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const guardiansTable = `
  CREATE TABLE IF NOT EXISTS guardians (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    relation TEXT NOT NULL,
    contact JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const childAccountsTable = `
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
`;

export const initializeDatabase = async () => {
  await db.query(usersTable);
  await db.query(accountsTable);
  await db.query(subaccountsTable);
  await db.query(transactionsTable);
  await db.query(refreshTokensTable);
  await db.query(kycRecordsTable);
  await db.query(savingGoalsTable);
  await db.query(powerSaveEventsTable);
  await db.query(sharedGoalsTable);
  await db.query(sharedGoalMembersTable);
  await db.query(sharedGoalContributionsTable);
  await db.query(sharedGoalMessagesTable);
  await db.query(sharedGoalAutosavesTable);
  await db.query(splitpayGroupsTable);
  await db.query(splitpayMembersTable);
  await db.query(splitpayExpensesTable);
  await db.query(splitpayAssignmentsTable);
  await db.query(virtualBoxesTable);
  await db.query(virtualBoxMembersTable);
  await db.query(virtualBoxTransactionsTable);
  await db.query(cardsTable);
  await db.query(savingsAutomationsTable);
  await db.query(aiInterestHistoryTable);
  await db.query(creditScoreTable);
  await db.query(creditScoreHistoryTable);
  await db.query(microloansTable);
  await db.query(microloanPaymentsTable);
  await db.query(layershieldSettingsTable);
  await db.query(layershieldEventsTable);
  await db.query(aiDashboardsTable);
  await db.query(simulatorHistoryTable);
  await db.query(bnplMerchantsTable);
  await db.query(bnplOrdersTable);
  await db.query(bnplInstallmentsTable);
  await db.query(qrTransactionsTable);
  await db.query(guardiansTable);
  await db.query(childAccountsTable);
  await db.query(
    `ALTER TABLE account_transactions ADD COLUMN IF NOT EXISTS reference TEXT;`
  );
  await db.query(
    `ALTER TABLE account_transactions ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'completed';`
  );
  await db.query(
    `ALTER TABLE account_transactions ADD COLUMN IF NOT EXISTS reversal_of UUID REFERENCES account_transactions(id) ON DELETE SET NULL;`
  );
  await db.query(
    `ALTER TABLE account_transactions ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;`
  );
};

export default initializeDatabase;
