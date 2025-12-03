import path from 'node:path';
import dotenv from 'dotenv';

const ENVIRONMENT = process.env.NODE_ENV || 'development';
const envFile = ENVIRONMENT === 'test' ? '.env.test' : '.env';

dotenv.config({ path: path.resolve(process.cwd(), envFile) });

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const requiredKeys = ['DATABASE_URL', 'REDIS_URL', 'JWT_SECRET'];
const missingKeys = requiredKeys.filter((key) => !process.env[key]);

if (missingKeys.length && ENVIRONMENT !== 'test') {
  console.warn(
    `Advertencia: variables de entorno faltantes -> ${missingKeys.join(', ')}`
  );
}

const config = {
  env: ENVIRONMENT,
  app: {
    name: process.env.APP_NAME || 'CmLayerBank API',
    port: toNumber(process.env.PORT, 4000)
  },
  database: {
    url:
      process.env.DATABASE_URL ||
      'postgres://cmlayer:cmlayer@localhost:5432/cmlayerbank',
    ssl:
      process.env.DATABASE_SSL === 'true'
        ? { rejectUnauthorized: false }
        : false
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  },
  security: {
    jwtSecret: process.env.JWT_SECRET || 'define-una-clave-segura'
  }
};

export default config;
