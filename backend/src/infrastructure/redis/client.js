import { createClient } from 'redis';
import path from 'node:path';
import dotenv from 'dotenv';

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: path.resolve(process.cwd(), envFile) });

const useMemory = process.env.NODE_ENV === 'test' || !process.env.REDIS_URL;
const memoryStore = new Map();

const ensureClient = () => {
  if (useMemory) return null;
  if (!global.__cmlayerRedisClientPromise) {
    const client = createClient({ url: process.env.REDIS_URL });
    client.on('error', (err) => console.error('Redis error', err));
    global.__cmlayerRedisClientPromise = client.connect().then(() => client);
  }
  return global.__cmlayerRedisClientPromise;
};

const memoryGet = (key) => {
  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (entry.expiresAt && entry.expiresAt <= Date.now()) {
    memoryStore.delete(key);
    return null;
  }
  return entry.value;
};

const memorySet = (key, value, ttlSeconds) => {
  memoryStore.set(key, {
    value,
    expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null
  });
  return 'OK';
};

const memoryDel = (key) => memoryStore.delete(key);

export const set = async (key, value, ttlSeconds) => {
  if (useMemory) return memorySet(key, value, ttlSeconds);
  const client = await ensureClient();
  return client.set(key, value, ttlSeconds ? { EX: ttlSeconds } : undefined);
};

export const get = async (key) => {
  if (useMemory) return memoryGet(key);
  const client = await ensureClient();
  return client.get(key);
};

export const del = async (key) => {
  if (useMemory) return memoryDel(key);
  const client = await ensureClient();
  return client.del(key);
};

export const disconnect = async () => {
  if (useMemory) {
    memoryStore.clear();
    return;
  }
  if (global.__cmlayerRedisClientPromise) {
    const client = await global.__cmlayerRedisClientPromise;
    await client.quit();
    global.__cmlayerRedisClientPromise = null;
  }
};

export default { set, get, del, disconnect };
