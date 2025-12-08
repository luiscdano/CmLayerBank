import db from '../../infrastructure/database/client.js';
import autoSavingsService from '../../app/services/autoSavingsService.js';
import { trackJob } from '../../infrastructure/metrics/metrics.js';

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
  const result = await db.query(
    `
    SELECT COUNT(*)::int AS total_due
    FROM bnpl_installments
    WHERE status IN ('pending', 'overdue')
      AND due_date::date <= CURRENT_DATE + INTERVAL '1 day';
    `
  );
  return { dueSoon: result.rows[0]?.total_due ?? 0 };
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
