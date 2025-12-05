# Seguridad en CmLayerBank

## Reporte de vulnerabilidades
- Reporta hallazgos a `security@cmlayer.com` con evidencia, pasos para reproducir y alcance.
- No abras issues públicos para vulnerabilidades activas.
- Tiempo objetivo de primera respuesta: 72 h; prioridad alta si hay RCE, escalada de privilegios, exposición de datos o bypass de autenticación.

## Versiones cubiertas
- Rama `main` y despliegues actuales (backend y frontend publicados).
- No se brindan fixes para ramas antiguas; haz rebase contra `main` antes de reportar.

## Alcance técnico
- Backend (`/backend`): API Node.js/Express, dependencias npm.
- Frontend (`/frontend`): sitio estático + llamadas a `https://cmlayerbank.com/api`.
- Infra CI/CD: GitHub Actions de este repo.

## Política anti-malware / anti-gusanos
- Instalaciones con `npm ci --ignore-scripts --no-audit` (scripts deshabilitados) salvo necesidad explícita.
- Solo dependencias fijadas en `package-lock.json`; no se permiten installs sin lock.
- No se aceptan dependencias empaquetadas desde forks no auditados.
- Prohibido `npm install` global en pipelines; usar workdir del proyecto y sin `--unsafe-perm`.
- Escaneo automatizado en cada push (ver workflow `security-audit.yml`).

## Recomendaciones adicionales
- Usar Node LTS + `npm ci` en CI y pre-producción.
- Variables sensibles solo por secretos de Actions / env locales; nunca commitear `.env`.
- Para PoC de explotación, usa datos sintéticos y cuentas de prueba.

Gracias por ayudar a mantener seguro CmLayerBank.
