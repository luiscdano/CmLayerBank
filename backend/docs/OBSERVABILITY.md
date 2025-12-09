# Observabilidad y Seguridad Operativa (CmLayerBank)

## Stack sugerido
- Prometheus: scrape `/metrics` del API (`:4000/metrics`) y worker (`:9091/metrics`).
- Grafana: dashboards para latencia, errores, colas (BullMQ), health.
- Loki/ELK: centralizar logs Pino (JSON) con labels `service=api/worker`.
- Alertmanager: alertas por
  - Salud: `/api/health` 5xx, DB/Redis degradado.
  - Colas: jobs fallidos, profundidad > umbral.
  - Cron: BNPL reminder/autosave no ejecutan en ventana definida.
- Backups: Postgres + Redis diarios; retención 7/30 días; cifrados.

## Scrape targets
- API: `http://api:4000/metrics`
- Worker: `http://worker:9091/metrics`

## TLS / WAF
- Reverse proxy (nginx/traefik) con:
  - TLS (Let’s Encrypt o cert administrado)
  - HSTS, CSP (connectSrc a dominios permitidos), X-Frame-Options, referrer-policy
  - Rate limit global y WAF básico (path auth/login, BNPL/QR)
- CORS restringido (`CORS_ORIGINS`).

## Checklist rápida
- [ ] Scrape `/metrics` API y worker en Prometheus.
- [ ] Dashboards de latencia/errores/colas en Grafana.
- [ ] Alertas health/colas/cron en Alertmanager.
- [ ] Logs Pino → Loki/ELK (JSON) sin PII.
- [ ] TLS + HSTS + CSP en proxy; rate limit y WAF básico.
- [ ] Backups Postgres/Redis automatizados y verificados.
- [ ] Prueba de restore semanal.

## Logs
- Pino JSON en prod; sin PII; redaction en headers Authorization/cookies.
- Exportar a Loki/ELK vía agente (fluent-bit/filebeat).

## Métricas mínimas
- HTTP: requests, latencia, códigos.
- Worker/Colas: jobs processed/failed/duration por cola.
- BNPL: órdenes por estado, cuotas overdue, recordatorios enviados.
- Seguridad: intentos login fallidos, MFA, dispositivos registrados.

## Backups/retención
- Postgres dump diario + wal-g si aplica.
- Redis snapshot horario (si usa Redis prod).
- Verificación de restore (job semanal).

## Ejemplo docker-compose observability (acoplar según infra)
- Usa `backend/docker/docker-compose.observability.yml` junto a tu stack principal.
- Config en `backend/docker/prometheus.yml` (targets `api:4000/metrics` y `worker:9091/metrics`; adapta los nombres a tus contenedores reales).
- Logs a Loki con `backend/docker/promtail-config.yml` (scrapea `/var/log/containers/*.log`).
- Ejecuta en la misma red Docker que `api` y `worker` (`docker network connect cmlayerbank_default <prometheus|loki|promtail>` si lo levantas aparte).

```
docker compose -f docker/docker-compose.yml \
  -f docker/docker-compose.worker.yml \
  -f docker/docker-compose.observability.yml up -d
```

## Endpoints relevantes
- `/api/health` (chequea DB/Redis)
- `/metrics` (API)
- `:9091/metrics` (worker)
