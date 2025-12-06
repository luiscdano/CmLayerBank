import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const ADMIN_EMAIL = 'Adm1@cmlayerbank.com';
const ADMIN_PASSWORD = 'Adm1!zP4qL9#sX7v';

const migration = {
  id: '003_seed_admin',
  description: 'Seed admin owner user',
  up: async (db) => {
    const exists = await db.query('SELECT 1 FROM users WHERE lower(email) = lower($1) LIMIT 1;', [ADMIN_EMAIL]);
    if (exists.rowCount) return;
    const id = crypto.randomUUID();
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await db.query(
      `INSERT INTO users (id, name, email, password_hash)
       VALUES ($1, $2, $3, $4);`,
      [id, 'Owner', ADMIN_EMAIL, hash]
    );
  }
};

export default migration;
