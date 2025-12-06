# API Contracts – CmLayerBank (High-Level)

## Formato general
- JSON; headers: `Content-Type: application/json`.
- Auth: `Authorization: Bearer <accessToken>` en rutas privadas.
- Errores estándar: 400/401/403/404/422/500 → `{ message, errors? }`.

## Auth
- POST `/api/auth/register` — body `{ name, email, password }` → 201 `{ user, tokens }`.
- POST `/api/auth/login` — body `{ email, password }` → 200 `{ user, tokens }`.
- POST `/api/auth/refresh` — body `{ refreshToken }` → 200 `{ user, tokens }`.
  - 401 si token inválido/expirado; 422 validación.

## Accounts y Subaccounts
- GET `/api/accounts` → 200 `[ { id, name, type, currency, balance, subaccounts[] } ]`.
- POST `/api/accounts` — body `{ name, type, currency }` → 201 `{ id, ... }`.
- GET `/api/accounts/:accountId` → 200 `{ id, ... , subaccounts[] }` o 404.
- POST `/api/accounts/:accountId/subaccounts` — body `{ name, goalAmount? }` → 201 `{ id, ... }`.
- GET `/api/accounts/:accountId/subaccounts` → 200 `[]`.
- POST `/api/accounts/:accountId/transactions` — body `{ type: deposit|withdraw, amount, description?, subaccountId? }` → 201 `{ id, balanceAfter, ... }`.
- GET `/api/accounts/:accountId/transactions` → 200 `[tx...]`.
  - Auth required (401/403).

## CmLayerScore™
- GET `/api/credit/score` → 200 `{ score: { score, segment, factors, explained }, history }`.
- POST `/api/credit/score` — body `{ puntualidad?, volumen?, categorias? }` → 200 `{ score: { score, segment, factors, explained }, history }`.
  - 401/403 si sin token; 422 validación.

## Contacto (landing)
- POST `/api/contact` — body `{ name, email, message, device?, language?, source? }` → 202 `{ message }`.
  - Envía correo a `CONTACT_TO` (`luiscdano@gmail.com` por defecto) si SMTP configurado (`SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS/SMTP_FROM`); en modo dev registra en log y responde 202.
  - Incluye metadata básica: device, language, IP y timestamp.
  - Rate limit aplicado.

## IA Interest Rate™
- POST `/api/interest/:accountId/simulate` — body `{ hasRecurrentPayments?, hasCardUsage? }` → 200 `{ annualRate, monthlyProjection, factors }`.
- POST `/api/interest/:accountId/apply` — body idem → 201 `{ annualRate, monthlyProjection, factors, ledger }`.
  - 404 si cuenta no pertenece; 400 si sin balance.

## IA Behavioral Flags
- GET `/api/ai/behavior-flags` → 200 `{ flags: [ { key, level, message, detail } ] }`.
  - Flags actuales: concentración de gasto, gasto creciente, dependencia/uso BNPL.
  - 401/403 si sin token.

## BNPL (Pay in 3/4)
- GET `/api/bnpl/merchants` → 200 `[ { id, name, category, qr_payload } ]`.
- GET `/api/bnpl/orders` → 200 `[ { id, amount, installments, status, merchant, installments: [{ number, dueDate, amount, status }] } ]`.
- POST `/api/bnpl/orders` — body `{ merchantId?, amount?, installments:3|4, description?, qrData? }` → 201 `{ order, installments[] }`.
  - 400 si cuotas inválidas o monto <= 0; 401/403 si sin token; 422 validación.

## QR-Pay Later RD™
- POST `/api/qr/scan` — body `{ merchantId, amount, currency, description, expiresAt, checksum }` → 200 `{ valid, merchant, amount, currency, description, expiresAt }`.
  - Valida firma SHA256 (checksum), expiración y comercio.
- POST `/api/qr/create-bnpl` — body (mismo payload del scan) → 201 `{ order, aiRate?, score }`.
  - Usa BNPL existente (3/4 cuotas) + score guard (`BNPL_SCORE_MIN`).
- GET `/api/qr/history` — retorna `{ items: [ { id, payload, status, type, amount, currency, metadata, createdAt } ] }`.
  - Guarda eventos de scan y conversión a BNPL en `qr_transactions`.

## Kids & Teens (futuro)
## Kids & Teens (MVP supervisado)
- POST `/api/kids/accounts` — body `{ childName, nickname?, currency?, guardian? }` → 201 `{ guardian, child }`.
- GET `/api/kids/accounts` → 200 `{ guardian?, accounts: [] }` (solo las del tutor autenticado).
- PATCH `/api/kids/accounts/:childId/rules` — body `{ maxAmount?, allowedCategories?, blockedCategories?, schedule? }` → 200 `{ childAccount }`.
- POST `/api/kids/accounts/:childId/movements` — body `{ amount, category?, description? }` → 201 `{ account, movement }`.
  - Validaciones: requiere token del tutor; sin BNPL; aplica límites de monto/categorías; rechaza si saldo insuficiente.

## Marketplace (futuro)
- GET `/api/marketplace/merchants` → 200 `[merchants]`.
- GET `/api/marketplace/products` → 200 `[products]`.
- POST `/api/marketplace/checkout` — body `{ productId, installments?, paymentMethod }` → 201 `{ order }`.

## Tarjeta Virtual Protect
- GET `/api/cards` → 200 `[ { id, type, brand, last4, status, metadata } ]`.
- POST `/api/cards` — body `{ accountId, type?: debit|credit|virtual_protect, creditLimit? }` → 201 `{ card }`.
- PATCH `/api/cards/:cardId/status` — body `{ status: active|blocked|cancelled }` → 200 `{ card }`.
  - 404 si tarjeta no existe; 403 si no pertenece.

## LayerShield™
- GET `/api/layershield` → 200 `{ settings, events, securityProfile }`.
- POST `/api/layershield` — body `{ securityProfile: { mfaEnabled?, deviceBinding?, trustedDevices?, spendLimits? } , ghostMode?, hiddenAccounts?, privacyRules?, dynamicLocks? }` → 200 `{ settings, securityProfile }`.
- POST `/api/layershield/ghost-mode` — body `{ enabled: boolean }` → 200 `{ settings }`.
- POST `/api/layershield/mfa/request` — genera código (mock, retorna preview/TTL).
- POST `/api/layershield/mfa/verify` — body `{ code }` (6 dígitos, mock).
- POST `/api/layershield/mfa/bind-device` — body `{ deviceName }`.

## Financial Analysis
- GET `/api/analysis/snapshot` → 200 `{ summary, categories, alerts }`.

## Notificaciones/Seguridad (futuro)
- Endpoints de notificaciones y registro de dispositivos se agregarán con antifraude y LayerShield.

## Códigos de estado y seguridad
- 200/201: éxito; 400: bad request; 401: falta token/refresh vencido; 403: sin permisos; 404: recurso no encontrado; 422: validación; 500: error interno.
- Todas las rutas sensibles requieren bearer token; registrar eventos críticos en LayerShield events (login, cambio de dispositivo, bloqueo, BNPL alta).
