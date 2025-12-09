import db from '../client.js';
import migration001 from './001_base.js';
import migration002 from './002_security_kids_bnpl.js';
import migration003 from './003_seed_admin.js';
import migration004 from './004_constraints_indexes.js';
import migration005 from './005_products_notifications.js';

const migrations = [migration001, migration002, migration003, migration004, migration005];

const ensureSchemaMigrations = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      description TEXT,
      run_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
};

const hasRun = async (id) => {
  const res = await db.query('SELECT 1 FROM schema_migrations WHERE id = $1 LIMIT 1;', [id]);
  return res.rowCount > 0;
};

const recordRun = async (id, description) => {
  await db.query('INSERT INTO schema_migrations (id, description) VALUES ($1, $2);', [id, description]);
};

const runMigrations = async () => {
  await ensureSchemaMigrations();
  for (const migration of migrations) {
    const done = await hasRun(migration.id);
    if (done) continue;
    await migration.up(db);
    await recordRun(migration.id, migration.description || '');
  }
};

export default runMigrations;
