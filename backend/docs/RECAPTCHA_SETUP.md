# RECAPTCHA_SETUP.md

## Backend
- Variable: `RECAPTCHA_SECRET` (clave secreta reCAPTCHA v3).
- Endpoint que la usa: `/api/contact` (valida token vía Google).
- Deploy: setear en entorno (Render/DO/K8s secrets).

## Frontend
- Variable: `RECAPTCHA_SITE_KEY` (clave pública v3).
- Se consume en `frontend/index.html` (window.RECAPTCHA_SITE_KEY) y `frontend/src/main.js` carga script on-demand y envía token en formulario de contacto.
- Deploy: definir en build/entorno o inyectar en HTML.

## Prueba rápida
1. Definir SITE_KEY en front y SECRET en backend.
2. En la landing, enviar contacto y verificar que el backend responde 202 y no “Captcha requerido/Inválido”.
