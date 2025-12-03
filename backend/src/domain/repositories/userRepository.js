import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';
import User from '../entities/User.js';

const mapRowToUser = (row) =>
  new User({
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    createdAt: row.created_at
  });

class UserRepository {
  async create({ name, email, passwordHash }) {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO users (id, name, email, password_hash)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const result = await db.query(query, [id, name, email, passwordHash]);
    return mapRowToUser(result.rows[0]);
  }

  async findByEmail(email) {
    const result = await db.query('SELECT * FROM users WHERE email = $1 LIMIT 1;', [
      email
    ]);
    if (!result.rowCount) return null;
    return mapRowToUser(result.rows[0]);
  }

  async findById(id) {
    const result = await db.query('SELECT * FROM users WHERE id = $1 LIMIT 1;', [
      id
    ]);
    if (!result.rowCount) return null;
    return mapRowToUser(result.rows[0]);
  }
}

const userRepository = new UserRepository();
export default userRepository;
