import cron from 'node-cron';

export const scheduleBnplCron = ({ expression, timezone, queue }) => {
  if (!cron.validate(expression)) {
    // eslint-disable-next-line no-console
    console.warn(`[worker] expresión cron inválida BNPL: ${expression}`);
    return;
  }
  cron.schedule(
    expression,
    () => queue.add('due-check', { timestamp: Date.now() }),
    { timezone }
  );
  // eslint-disable-next-line no-console
  console.log(`[worker] cron BNPL due-check -> ${expression} (${timezone})`);
};

export default scheduleBnplCron;
