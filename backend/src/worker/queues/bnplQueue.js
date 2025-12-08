import { Queue } from 'bullmq';
import connection from './connection.js';

export const bnplQueue = new Queue('bnpl', {
  connection,
  defaultJobOptions: {
    removeOnComplete: true,
    attempts: 1
  }
});

export default bnplQueue;
