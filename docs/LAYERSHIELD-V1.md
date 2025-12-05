# LayerShield™ v1 (MFA y Device Binding Mock)

## MFA (mock)
- Generación: `POST /api/layershield/mfa/request` (auth) → retorna preview del código y TTL (300s). En v1 no se envía por SMS/email, solo preview.
- Verificación: `POST /api/layershield/mfa/verify` body `{ code }` (6 dígitos). Mock acepta cualquier código válido en formato.
- Estados previstos: `mfa_pending`, `mfa_verified` (log de eventos en DB).

## Device Binding (mock)
- Ruta: `POST /api/layershield/mfa/bind-device` body `{ deviceName }` → registra deviceId UUID y evento `device_bound`.
- Device_id es UUID generado en servidor (mock); no se valida fingerprint real en v1.

## Rutas principales
- `/api/layershield` (settings/profile) — ya existente para ghost/locks.
- `/api/layershield/mfa/request`
- `/api/layershield/mfa/verify`
- `/api/layershield/mfa/bind-device`

## Seguridad y futuras mejoras
- Enviar MFA real por SMS/Email o push.
- Validar fingerprint de dispositivo y tokens de confianza.
- Limitar intentos, antifraude y expiración de códigos.
- Asociar MFA y device binding a acciones sensibles (BNPL, tarjetas, cambios de límites).

## Kids & Teens — Controles (v1)
- Todas las operaciones Kids requieren autenticación del tutor.
- Cambios de límites/reglas Kids pueden requerir MFA (LayerShield) en versiones posteriores.
- BNPL no está permitido en cuentas Kids; se recomienda registrar operaciones Kids como eventos informativos en LayerShield.
