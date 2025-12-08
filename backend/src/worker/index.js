import http from 'node:http';
import dotenv from 'dotenv';
import { Worker } from 'bullmq';
import connection from './queues/connection.js';
import bnplQueue from './queues/bnplQueue.js';
import reminderQueue from './queues/reminderQueue.js';
import { bnplProcessor } from './processors/bnplProcessor.js';
import { reminderProcessor } from './processors/reminderProcessor.js';
import { scheduleBnplCron } from './cron/bnpl.cron.js';
import { scheduleAutosaveCron } from './cron/autosave.cron.js';
import { renderMetrics } from '../infrastructure/metrics/metrics.js';

dotenv.config();

const bnplWorker = new Worker('bnpl', bnplProcessor, { connection, concurrency: 5 });
const reminderWorker = new Worker('reminder', reminderProcessor, { connection, concurrency: 3 });

const logWorker = (name, worker) => {
  worker.on('completed', (job, result) => {
    // eslint-disable-next-line no-console
    console.log(`[${name}] job ${job.id} (${job.name}) completado`, result);
  });
  worker.on('failed', (job, err) => {
    // eslint-disable-next-line no-console
    console.error(`[${name}] job ${job?.id} (${job?.name}) falló`, err?.message);
  });
};

logWorker('bnplWorker', bnplWorker);
logWorker('reminderWorker', reminderWorker);

// Cron jobs
scheduleBnplCron({
  expression: process.env.CRON_BNPL_DUE || '0 3 * * *',
  timezone: process.env.CRON_TZ || 'UTC',
  queue: bnplQueue
});

scheduleAutosaveCron({
  autosaveExpression: process.env.CRON_AUTOSAVE || '30 3 * * *',
  reminderExpression: process.env.CRON_BNPL_REMINDER || '0 4 * * *',
  timezone: process.env.CRON_TZ || 'UTC',
  queue: reminderQueue
});

// Servidor mínimo para /metrics del worker
const metricsPort = Number(process.env.METRICS_PORT || 9091);
const metricsServer = http.createServer(async (req, res) => {
  if (req.url === '/metrics') {
    const body = await renderMetrics();
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(body);
    return;
  }
  res.writeHead(404);
  res.end('Not Found');
});

metricsServer.listen(metricsPort, '0.0.0.0', () => {
  // eslint-disable-next-line no-console
  console.log(`[worker] métricas disponibles en :${metricsPort}/metrics`);
});
