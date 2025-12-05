import runMigrations from './migrations/runner.js';

const initializeDatabase = async () => {
  await runMigrations();
};

export default initializeDatabase;
