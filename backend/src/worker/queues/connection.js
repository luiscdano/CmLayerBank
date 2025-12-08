import dotenv from 'dotenv';

dotenv.config();

export const connection = {
  url: process.env.REDIS_URL || 'redis://localhost:6379'
};

export default connection;
