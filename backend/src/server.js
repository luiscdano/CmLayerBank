import config from './infrastructure/config/config.js';
import initializeDatabase from './infrastructure/database/init.js';
import app from './app.js';

const startServer = async () => {
  try {
    await initializeDatabase();
    app.listen(config.app.port, () => {
      console.log(`CmLayerBank backend running on port ${config.app.port}`);
    });
  } catch (error) {
    console.error('Error inicializando el backend', error);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
