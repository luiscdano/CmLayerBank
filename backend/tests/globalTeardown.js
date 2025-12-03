import { closePool } from '../src/infrastructure/database/client.js';
import redisClient from '../src/infrastructure/redis/client.js';

export default async function globalTeardown() {
  await closePool();
  await redisClient.disconnect();
}
