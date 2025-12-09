import db from '../../infrastructure/database/client.js';
import autoSavingsService from '../../app/services/autoSavingsService.js';
import { trackJob } from '../../infrastructure/metrics/metrics.js';
import notificationRepository from '../../domain/repositories/notificationRepository.js';
import bnplOrderRepository from '../../domain/repositories/bnplOrderRepository.js';

const findDueAutomations = async () => {
  const result = await db.query(
    `
    SELECT id, user_id
    FROM savings_automations
    WHERE status = 'active'
      AND (next_run IS NULL OR next_run <= NOW())
    LIMIT 50;
    `
  );
  return result.rows.map((row) => ({ automationId: row.id, userId: row.user_id }));
};

const runAutosave = async () => {
  const due = await findDueAutomations();
  const summary = { processed: 0, errors: 0, details: [] };

  for (const item of due) {
    const started = Date.now();
    try {
      await autoSavingsService.run(item.userId, item.automationId);
      summary.processed += 1;
      trackJob('autosave_run', 'completed', (Date.now() - started) / 1000);
    } catch (error) {
      summary.errors += 1;
      summary.details.push({ automationId: item.automationId, error: error.message });
      trackJob('autosave_run', 'failed', (Date.now() - started) / 1000);
    }
  }
  return summary;
};

const bnplReminderSnapshot = async () => {
  // marca cuotas vencidas
  const overdue = await bnplOrderRepository.markOverdueInstallments();
  const uniqueOrders = [...new Set(overdue.map((o) => o.order_id))];
  for (const orderId of uniqueOrders) {
    await bnplOrderRepository.recalcOrderStatus(orderId);
  }

  const dueRes = await db.query(
    `
    SELECT bo.user_id, bi.id AS installment_id, bi.due_date, bi.amount
    FROM bnpl_installments bi
    JOIN bnpl_orders bo ON bo.id = bi.order_id
    WHERE bi.status IN ('pending', 'overdue')
      AND bi.due_date::date <= CURRENT_DATE + INTERVAL '1 day'
    LIMIT 100;
    `
  );
  const rows = dueRes.rows || [];
  for (const row of rows) {
    await notificationRepository.create({
      userId: row.user_id,
      channel: 'in-app',
      template: 'bnpl_due',
      payload: {
        installmentId: row.installment_id,
        dueDate: row.due_date,
        amount: row.amount
      },
      status: 'pending'
    });
    // canal secundario (stub)
    await notificationRepository.create({
      userId: row.user_id,
      channel: 'email',
      template: 'bnpl_due',
      payload: {
        installmentId: row.installment_id,
        dueDate: row.due_date,
        amount: row.amount
      },
      status: 'pending'
    });
    await notificationRepository.create({
      userId: row.user_id,
      channel: 'sms',
      template: 'bnpl_due',
      payload: {
        installmentId: row.installment_id,
        dueDate: row.due_date,
        amount: row.amount
      },
      status: 'pending'
    });
  }
  return { dueSoon: rows.length };
};

export const reminderProcessor = async (job) => {
  const started = Date.now();
  try {
    if (job.name === 'autosave-run') {
      return await runAutosave();
    }
    if (job.name === 'bnpl-reminder') {
      const res = await bnplReminderSnapshot();
      trackJob('bnpl_reminder', 'completed', (Date.now() - started) / 1000);
      return res;
    }
    trackJob('reminder_unknown', 'completed', (Date.now() - started) / 1000);
    return { ignored: true };
  } catch (error) {
    trackJob(job.name || 'reminder', 'failed', (Date.now() - started) / 1000);
    throw error;
  }
};

export default reminderProcessor;
