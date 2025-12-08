import pino from 'pino';
import pinoHttp from 'pino-http';

const baseLogger = pino({
  level: process.env.LOG_LEVEL || 'info',
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["x-api-key"]',
      'req.headers["x-device-id"]',
      'req.headers["x-user-token"]',
      'req.body.password',
      'req.body.token',
      'req.body.refreshToken'
    ],
    censor: '[REDACTED]'
  },
  transport: process.env.NODE_ENV === 'production' ? undefined : { target: 'pino-pretty' }
});

const loggerMiddleware = pinoHttp({
  logger: baseLogger,
  customLogLevel: function (res, err) {
    if (res.statusCode >= 500 || err) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  customSuccessMessage: function (req, res) {
    return `${req.method} ${req.url} ${res.statusCode}`;
  },
  customErrorMessage: function (req, res, err) {
    return `${req.method} ${req.url} ${res.statusCode} - ${err?.message}`;
  },
  serializers: {
    req(req) {
      return {
        method: req.method,
        url: req.url,
        userId: req.raw?.user?.id || req.user?.id,
        deviceId: req.raw?.headers?.['x-device-id'] || undefined
      };
    },
    res(res) {
      return {
        statusCode: res.statusCode
      };
    }
  }
});

export const logger = baseLogger;
export default loggerMiddleware;
