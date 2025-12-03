import path from 'node:path';
import dotenv from 'dotenv';
import pg from 'pg';
import { execSync } from 'node:child_process';

const ensureDatabase = async (connectionString) => {
  const { Pool } = pg;
  const pool = new Pool({ connectionString });

  try {
    await pool.query('SELECT 1');
    await pool.end();
    return;
  } catch (error) {
    await pool.end().catch(() => {});
    await createDatabase(connectionString);
  }
};

const createDatabase = async (connectionString) => {
  const url = new URL(connectionString);
  const dbName = url.pathname.replace('/', '');
  const host = url.hostname || 'localhost';
  const port = url.port || '5432';
  const user = url.username || process.env.USER;
  const env = { ...process.env };

  if (url.password) {
    env.PGPASSWORD = url.password;
  }

  try {
    execSync(`createdb -h ${host} -p ${port} -U ${user} ${dbName}`, {
      stdio: 'ignore',
      env
    });
  } catch (error) {
    const message = String(error);
    if (!/already exists/i.test(message)) {
      throw error;
    }
  }
};

export default async () => {
  process.env.NODE_ENV = 'test';
  const envPath = path.resolve(process.cwd(), '.env.test');
  dotenv.config({ path: envPath });

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL not defined for tests');
  }

  await ensureDatabase(connectionString);

  const { default: initializeDatabase } = await import('../src/infrastructure/database/init.js');
  await initializeDatabase();
};
