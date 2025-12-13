import path from 'node:path';
import dotenv from 'dotenv';

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: path.resolve(process.cwd(), envFile) });

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import config from './infrastructure/config/config.js';
import authRoutes from './app/routes/authRoutes.js';
import { authenticate } from './app/middleware/authMiddleware.js';
import accountRoutes from './app/routes/accountRoutes.js';
import transactionRoutes from './app/routes/transactionRoutes.js';
import goalRoutes from './app/routes/goalRoutes.js';
import sharedGoalRoutes from './app/routes/sharedGoalRoutes.js';
import splitPayRoutes from './app/routes/splitPayRoutes.js';
import virtualBoxRoutes from './app/routes/virtualBoxRoutes.js';
import creditScoreRoutes from './app/routes/creditScoreRoutes.js';
import microloanRoutes from './app/routes/microloanRoutes.js';
import layerShieldRoutes from './app/routes/layerShieldRoutes.js';
import dashboardAiRoutes from './app/routes/dashboardAiRoutes.js';
import simulatorRoutes from './app/routes/simulatorRoutes.js';
import kycRoutes from './app/routes/kycRoutes.js';
import cardRoutes from './app/routes/cardRoutes.js';
import cardProtectRoutes from './app/routes/cardProtectRoutes.js';
import autoSavingsRoutes from './app/routes/autoSavingsRoutes.js';
import interestRoutes from './app/routes/interestRoutes.js';
import financialAnalysisRoutes from './app/routes/financialAnalysisRoutes.js';
import bnplRoutes from './app/routes/bnplRoutes.js';
import aiRateRoutes from './app/routes/aiRateRoutes.js';
import layerShieldMfaRoutes from './app/routes/layerShieldMfaRoutes.js';
import aiInsightsRoutes from './app/routes/aiInsightsRoutes.js';
import aiBehaviorRoutes from './app/routes/aiBehaviorRoutes.js';
import aiAnomalyRoutes from './app/routes/aiAnomalyRoutes.js';
import fraudGuardRoutes from './app/routes/fraudGuardRoutes.js';
import qrRoutes from './app/routes/qrRoutes.js';
import kidsRoutes from './app/routes/kidsRoutes.js';
import marketplaceRoutes from './app/routes/marketplaceRoutes.js';
import notificationRoutes from './app/routes/notificationRoutes.js';
import dealsRoutes from './app/routes/dealsRoutes.js';
import baasRoutes from './app/routes/baasRoutes.js';
import rateLimit from './app/middleware/rateLimit.js';
import loggerMiddleware from './app/middleware/logger.js';
import contactRoutes from './app/routes/contactRoutes.js';
import {
  metricsMiddleware,
  metricsHandler
} from './infrastructure/metrics/metrics.js';
import crypto from 'node:crypto';
import sanitizeMiddleware from './app/middleware/sanitize.js';
import db from './infrastructure/database/client.js';
import { get as redisGet } from './infrastructure/redis/client.js';

const app = express();
app.set('trust proxy', 1);

// Request ID para trazabilidad
app.use((req, res, next) => {
  const rid =
    req.get('x-request-id') ||
    crypto.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  req.id = rid;
  res.setHeader('X-Request-Id', rid);
  next();
});

// CORS allowlist: use env CORS_ORIGINS (comma-separated) or fall back to known domains.
const defaultOrigins = [
  'https://cmlayerbank.com',
  'https://www.cmlayerbank.com',
  'https://api.cmlayerbank.com',
  'https://luiscdano.github.io'
];
// Sanitiza origenes: separa por coma, recorta espacios y elimina comillas envolventes
const allowedOrigins = (process.env.CORS_ORIGINS || defaultOrigins.join(','))
  .split(',')
  .map((o) => o.trim().replace(/^"+|"+$/g, '').replace(/^'+|'+$/g, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    // Permit device headers used for LayerShield/device binding
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-device-id',
      'x-device-fingerprint'
    ],
    credentials: false
  })
);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: process.env.NODE_ENV === 'production'
      ? {
          useDefaults: true,
          directives: {
            defaultSrc: ["'self'"],
            imgSrc: ["'self'", 'data:', 'https://www.cmlayerbank.com'],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            // Permitir las APIs configuradas en CORS para fetch/AJAX
            connectSrc: ["'self'", ...allowedOrigins]
          }
        }
      : false,
    hsts: process.env.NODE_ENV === 'production'
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(loggerMiddleware);
app.use(metricsMiddleware);
app.use(sanitizeMiddleware);

if (process.env.RATE_LIMIT_GLOBAL === 'true') {
  const rlGlobal = rateLimit({ windowMs: 60 * 1000, max: Number(process.env.RATE_LIMIT_MAX || 200) });
  app.use(rlGlobal);
}

// rate limits
const rlLogin = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
const rlMfa = rateLimit({ windowMs: 10 * 60 * 1000, max: 15 });
const rlQrBnpl = rateLimit({ windowMs: 5 * 60 * 1000, max: 40 });
const rlInsights = rateLimit({ windowMs: 1 * 60 * 1000, max: 60 });

app.use('/api/auth', rlLogin, authRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/accounts', authenticate, accountRoutes);
app.use('/api/transactions', authenticate, transactionRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/shared-goals', sharedGoalRoutes);
app.use('/api/splitpay', splitPayRoutes);
app.use('/api/virtual-boxes', virtualBoxRoutes);
app.use('/api/credit', creditScoreRoutes);
app.use('/api/microloans', microloanRoutes);
app.use('/api/layershield', layerShieldRoutes);
app.use('/api/dashboard-ai', dashboardAiRoutes);
app.use('/api/simulators', simulatorRoutes);
app.use('/api/kyc', kycRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/cards/protect', cardProtectRoutes);
app.use('/api/auto-savings', autoSavingsRoutes);
app.use('/api/interest', interestRoutes);
app.use('/api/analysis', financialAnalysisRoutes);
app.use('/api/bnpl', bnplRoutes);
app.use('/api/ai/interest-rate', rlInsights, aiRateRoutes);
app.use('/api/layershield/mfa', rlMfa, layerShieldMfaRoutes);
app.use('/api/ai/insights', rlInsights, aiInsightsRoutes);
app.use('/api/ai/behavior-flags', aiBehaviorRoutes);
app.use('/api/ai/anomalies', aiAnomalyRoutes);
app.use('/api/ai/fraud-guard', fraudGuardRoutes);
app.use('/api/qr', rlQrBnpl, qrRoutes);
app.use('/api/kids', kidsRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/deals', dealsRoutes);
app.use('/api/baas', baasRoutes);

app.get('/metrics', metricsHandler);

app.get('/api/health', async (_req, res) => {
  const result = {
    status: 'ok',
    service: config.app.name,
    env: config.env,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    checks: {
      db: 'pending',
      redis: 'pending'
    }
  };
  try {
    await db.query('SELECT 1;');
    result.checks.db = 'ok';
  } catch (error) {
    result.checks.db = 'error';
    result.status = 'degraded';
    result.dbError = error.message;
  }
  try {
    await redisGet('health:ping');
    result.checks.redis = 'ok';
  } catch (error) {
    result.checks.redis = 'error';
    result.status = 'degraded';
    result.redisError = error.message;
  }
  res.status(result.status === 'ok' ? 200 : 503).json(result);
});

export default app;
