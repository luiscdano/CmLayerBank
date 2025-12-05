# Dataset del Dashboard – CmLayerBank

## Endpoints utilizados
- `/api/auth/me`: datos básicos de usuario/sesión.
- `/api/credit/score`: score y history.
- `/api/ai/interest-rate`: tasa IA por cuenta.
- `/api/ai/insights`: net 30d, categorías y sugerencias.
- `/api/ai/behavior-flags`: banderas de comportamiento (concentración, tendencia de gasto, dependencia BNPL).
- `/api/cards`: listado de tarjetas (Protect incluida).
- `/api/layershield` (opcional): estado de seguridad (ghost, limits, devices) — aún parcial.

## Campos mínimos esperados
- Usuario: `user.email`, `user.id`.
- Score: `score.score`, `factors`.
- IA Rate: `annualRate`, `monthlyProjection`, `factors.score`, `factors.balance`.
- Insights: `summary.net`, `summary.income`, `summary.expenses`, `alerts[]`, `suggestions[]`, `categories[]`.
- Behavior: `flags[]` (key, level, message, detail).
- Cards: `id`, `last4`, `status`, `metadata.cvvPreview`, `metadata.features.protect`.
- LayerShield: `securityProfile` (mfaEnabled, deviceBinding, spendLimits), `events?`.

## Partes reales vs mock
- Reales: login/sesión, score, IA rate, insights, emisión/freeze Protect (mock CVV), MFA/device binding (mock).
- Mock/parcial: saldos en dashboard, BNPL/QR flows, LayerShield hardened, limits reales, metrics completas.

## Contrato FE/BE
- Dashboard debe tratar campos faltantes con defaults seguros.
- Cuando se añada BNPL/QR, extender dataset con `bnplOrders`, `bnplSchedule`, `qrPayload`.
