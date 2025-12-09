# Política de Backups y Retención — CmLayerBank

## Objetivo
Asegurar continuidad y recuperación ante fallos para bases de datos, colas y artefactos críticos.

## Alcance
- Postgres (base transaccional).
- Redis (colas BullMQ, tokens/OTP si se habilitan).
- Artefactos estáticos (frontend), configuración y secrets (solo en gestores de secretos).

## Frecuencia y Retención
- Postgres: backups completos diarios, diferenciales cada 6h. Retención: 30 días en storage cifrado.
- Redis: snapshot cada 4h (si se usa persistencia). Retención: 7 días.
- Config/infra as code: versionado en Git; sin backups manuales.

## Procedimiento
- Usar `pg_dump` o snapshots del proveedor (RDS/CloudSQL) con cifrado at-rest.
- Almacenar en bucket cifrado (KMS), con control de acceso mínimo.
- Probar restauraciones mensuales en entorno aislado.
- Registrar hash/checksum de backups y fecha.

## RPO/RTO
- RPO: ≤ 6 horas (por diferenciales).
- RTO: ≤ 4 horas para base principal; ≤ 1 hora para frontend estático.

## Alertas
- Notificar fallos de job de backup.
- Alertar si no hay snapshot válido en <24h.

## Datos sensibles
- No almacenar secrets en backups.
- Cifrar in-transit y at-rest; acceso solo a DevOps/Security.
