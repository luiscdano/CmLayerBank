# CmLayerBank BaaS / API pública (borrador)

## Objetivo
Exponer APIs para comercios/partners (BNPL/QR, checkout, consultas) con rate-limit por API key y scopes.

## Componentes
- API keys (tabla `api_keys`: id, secret_hash, scopes, status, partner, created_at).
- Rate limiting por key y por IP.
- Endpoints:
  - `POST /api/baas/checkout` (crear BNPL/QR order con apiKey).
  - `GET /api/baas/orders` (listar órdenes del partner).
  - `POST /api/baas/webhooks` (suscripción a eventos).
- Seguridad: JWT interno firmado, HMAC de payloads, CORS restringido, logs de auditoría.

## Roadmap corto
1. Crear tabla `api_keys` + seeds internas.
2. Middleware `authenticateApiKey` (header `x-api-key`).
3. Reusar servicios BNPL/QR con contexto partner.
4. Webhooks stub (registrar URL y eventos).
