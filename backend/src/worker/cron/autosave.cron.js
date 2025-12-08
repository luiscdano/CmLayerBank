import cron from 'node-cron';

export const scheduleAutosaveCron = ({ autosaveExpression, reminderExpression, timezone, queue }) => {
  if (autosaveExpression && cron.validate(autosaveExpression)) {
    cron.schedule(
      autosaveExpression,
      () => queue.add('autosave-run', { timestamp: Date.now() }),
      { timezone }
    );
    // eslint-disable-next-line no-console
    console.log(`[worker] cron autosave -> ${autosaveExpression} (${timezone})`);
  } else {
    // eslint-disable-next-line no-console
    console.warn(`[worker] expresión cron inválida autosave: ${autosaveExpression}`);
  }

  if (reminderExpression && cron.validate(reminderExpression)) {
    cron.schedule(
      reminderExpression,
      () => queue.add('bnpl-reminder', { timestamp: Date.now() }),
      { timezone }
    );
    // eslint-disable-next-line no-console
    console.log(`[worker] cron bnpl-reminder -> ${reminderExpression} (${timezone})`);
  } else {
    // eslint-disable-next-line no-console
    console.warn(`[worker] expresión cron inválida bnpl-reminder: ${reminderExpression}`);
  }
};

export default scheduleAutosaveCron;
