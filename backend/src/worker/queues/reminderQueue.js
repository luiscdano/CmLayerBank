import { Queue } from 'bullmq';
import connection from './connection.js';

export const reminderQueue = new Queue('reminder', {
  connection,
  defaultJobOptions: {
    removeOnComplete: true,
    attempts: 1
  }
});

export default reminderQueue;
