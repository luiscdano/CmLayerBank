import crypto from 'node:crypto';
import db from '../../infrastructure/database/client.js';

class SimulatorRepository {
  async log(userId, type, input, result) {
    const id = crypto.randomUUID();
    await db.query(
      'INSERT INTO simulator_history (id, user_id, type, input, result) VALUES ($1, $2, $3, $4, $5);',
      [id, userId ?? null, type, JSON.stringify(input), JSON.stringify(result)]
    );
    return { id, userId, type, input, result };
  }
}

const simulatorRepository = new SimulatorRepository();
export default simulatorRepository;
