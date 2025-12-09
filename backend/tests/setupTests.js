import path from 'node:path';
import dotenv from 'dotenv';
import { query } from '../src/infrastructure/database/client.js';

const envPath = path.resolve(process.cwd(), '.env.test');
dotenv.config({ path: envPath });

const TABLES = [
  'notifications',
  'products',
  'account_transactions',
  'ai_interest_history',
  'savings_automations',
  'bnpl_installments',
  'bnpl_orders',
  'bnpl_merchants',
  'qr_transactions',
  'bnpl_payments',
  'child_accounts',
  'guardians',
  'cards',
  'kyc_records',
  'splitpay_assignments',
  'splitpay_expenses',
  'splitpay_members',
  'splitpay_groups',
  'virtual_box_transactions',
  'virtual_box_members',
  'virtual_boxes',
  'shared_goal_messages',
  'shared_goal_contributions',
  'shared_goal_autosaves',
  'shared_goal_members',
  'shared_goals',
  'power_save_events',
  'saving_goals',
  'subaccounts',
  'accounts',
  'credit_score_history',
  'credit_scores',
  'microloan_payments',
  'microloans',
  'layershield_events',
  'layershield_settings',
  'ai_dashboards',
  'simulator_history',
  'refresh_tokens',
  'users'
];

const truncateAll = async () => {
  await query(`TRUNCATE ${TABLES.join(', ')} RESTART IDENTITY CASCADE;`);
};

beforeEach(async () => {
  await truncateAll();
});
