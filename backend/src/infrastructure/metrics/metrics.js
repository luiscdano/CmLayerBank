import client from 'prom-client';

const register = new client.Registry();

client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: 'cmlayer_http_requests_total',
  help: 'Total de peticiones HTTP',
  labelNames: ['method', 'path', 'status_code']
});

const httpRequestDurationSeconds = new client.Histogram({
  name: 'cmlayer_http_request_duration_seconds',
  help: 'Duración de peticiones HTTP en segundos',
  labelNames: ['method', 'path', 'status_code'],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5]
});

const jobsTotal = new client.Counter({
  name: 'cmlayer_jobs_total',
  help: 'Conteo de jobs procesados',
  labelNames: ['job_type', 'status']
});

const jobDurationSeconds = new client.Histogram({
  name: 'cmlayer_job_duration_seconds',
  help: 'Duración de jobs en segundos',
  labelNames: ['job_type', 'status'],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30]
});

register.registerMetric(httpRequestsTotal);
register.registerMetric(httpRequestDurationSeconds);
register.registerMetric(jobsTotal);
register.registerMetric(jobDurationSeconds);

export const metricsMiddleware = (req, res, next) => {
  const start = httpRequestDurationSeconds.startTimer();
  res.on('finish', () => {
    const labels = {
      method: req.method,
      path: req.route?.path || req.path || req.url,
      status_code: String(res.statusCode)
    };
    httpRequestsTotal.inc(labels);
    start(labels);
  });
  next();
};

export const trackJob = (jobType, status, durationSeconds) => {
  const labels = { job_type: jobType, status };
  jobsTotal.inc(labels);
  if (typeof durationSeconds === 'number') {
    jobDurationSeconds.observe(labels, durationSeconds);
  }
};

export const renderMetrics = async () => register.metrics();

export const metricsHandler = async (_req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await renderMetrics());
};

export default {
  register,
  metricsMiddleware,
  metricsHandler,
  trackJob
};
