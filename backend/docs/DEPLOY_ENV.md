# Variables de entorno requeridas (CmLayerBank)

## Backend
- DATABASE_URL
- DATABASE_SSL (true/false)
- REDIS_URL
- JWT_SECRET
- ADMIN_EMAIL (seed admin en deploy si no se crea manualmente)
- ADMIN_PASSWORD (solo para siembra inicial; rotar y no commitear)
- PORT (default 4000)
- APP_NAME (opcional)
- CORS_ORIGINS (dominios permitidos)
- QR_SECRET (HMAC para QR)
- BNPL_SCORE_MIN (score mínimo para BNPL/QR)
- BNPL_HIGH_RISK_THRESHOLD (monto para bloquear riesgo alto)
- CONTACT_TO
- MAIL_FROM
- RESEND_API_KEY
- RECAPTCHA_SECRET (validación en /api/contact)
- TWILIO_ACCOUNT_SID (opcional, SMS/WA)
- TWILIO_AUTH_TOKEN (opcional)
- TWILIO_FROM (número o whatsapp:+num)
- NOTIF_SMS_TO / NOTIF_WA_TO (destinos de prueba)
- CRON_BNPL_DUE, CRON_BNPL_REMINDER, CRON_AUTOSAVE, CRON_TZ
- METRICS_PORT (default 9091 en worker)
- LOGIN_MFA_REQUIRED (true/false)
- ENFORCE_TRUSTED_DEVICES (true/false)

## Frontend
- API_BASE (URL del backend)
- RECAPTCHA_SITE_KEY (clave pública v3 para /api/contact)

## Notas
- No commitear `.env` ni secrets.
- Healthchecks: `/api/health` requiere DB/Redis operativos.
- TLS/WAF/CSP a nivel de reverse proxy (nginx/traefik).
