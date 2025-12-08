import db from '../../infrastructure/database/client.js';
import { trackJob } from '../../infrastructure/metrics/metrics.js';

const markOverdueInstallments = async () => {
  const result = await db.query(
    `
    UPDATE bnpl_installments
    SET status = 'overdue'
    WHERE status = 'pending' AND due_date::date <= CURRENT_DATE
    RETURNING id, order_id, number;
    `
  );
  return { updated: result.rowCount, installments: result.rows };
};

export const bnplProcessor = async (job) => {
  const started = Date.now();
  try {
    if (job.name === 'due-check') {
      const res = await markOverdueInstallments();
      trackJob('bnpl_due_check', 'completed', (Date.now() - started) / 1000);
      return res;
    }
    trackJob('bnpl_unknown', 'completed', (Date.now() - started) / 1000);
    return { ignored: true };
  } catch (error) {
    trackJob(job.name || 'bnpl', 'failed', (Date.now() - started) / 1000);
    throw error;
  }
};

export default bnplProcessor;
