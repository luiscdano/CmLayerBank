# SECURITY.md — Política de Seguridad Avanzada (CmLayerBank)

## 1. Política general
- Proteger confidencialidad, integridad y disponibilidad de backend, frontend, móvil y CI/CD.
- Prioridad a parches rápidos, mínima superficie de ataque y prácticas de ingeniería seguras.

## 2. Alcance
- Backend: API Node/Express (carpeta `backend`), dependencias npm, base de datos y Redis.
- Frontend: sitio estático (carpeta `frontend`) que consume `https://cmlayerbank.com/api`.
- Móvil: clientes futuros (React Native) y cualquier build móvil asociado.
- CI/CD: GitHub Actions, secretos y artefactos generados.

## 3. Manejo de secretos y variables
- Nunca commitear `.env` ni llaves; usar GitHub Secrets/Variables o inyección en runtime.
- Rotar llaves al menor indicio de exposición; registrar rotaciones.
- Acceso a secretos bajo mínimo privilegio y 2FA obligatorio.

## 4. Política anti-malware y anti-gusanos (incl. Shai Hulud 2.0)
- Instalaciones con `npm ci --ignore-scripts --no-audit` (scripts de instalación deshabilitados).
- Solo usar `package-lock.json` versionado; prohibido instalar sin lock o desde forks no auditados.
- No ejecutar binarios no firmados ni adjuntos desconocidos en CI/local.
- Auditoría continua de dependencias (workflow `security-audit.yml`); bloquear versiones maliciosas.
- Mitigación Shai Hulud 2.0 (gusano de supply-chain): deshabilitar scripts de postinstall, verificar hashes del lock, no usar `--unsafe-perm`, revisar cambios de mantenedores en paquetes críticos y congelar versiones ante anomalías.

## 5. Estándares recomendados
- OWASP ASVS: aplicar controles de Nivel 2 como base para API y autenticación.
- NIST 800-53: controles de acceso (AC), auditoría (AU), contingencia (CP) y gestión de configuración (CM).
- ISO 27001: gestión de riesgos, activos, control de acceso, criptografía y operación segura.

## 6. Dependencias seguras
- Instalación: `npm ci --ignore-scripts --no-audit` en CI y preproducción.
- Auditoría: `npm audit --omit=dev --production`; parches con `npm audit fix` solo si no rompe build.
- Lockfiles obligatorios; no mezclar gestores ni eliminar el lock sin regenerar y revisar.

## 7. Acceso y control de permisos
- Principio de mínimo privilegio y separación de funciones (dev, ops, seguridad).
- 2FA obligatorio en GitHub y proveedores cloud; prohibido compartir cuentas.
- Revisar permisos de repos, Actions y ambientes; revocar accesos inactivos.

## 8. Cifrado
- En tránsito: HTTPS/TLS 1.2+ para API y frontend; HSTS en dominios públicos.
- En reposo: cifrar volúmenes de base de datos, backups y discos de CI donde se almacenen secretos.
- Gestión de llaves: rotación periódica, sin almacenamiento en repos, uso de KMS cuando aplique.

## 9. Tokens, llaves y credenciales
- JWT firmados con secreto robusto y rotación de refresh tokens; TTL cortos para access tokens.
- No loggear tokens, secretos ni PII; usar redaction en logs.
- Firmas y webhook secrets almacenados solo en secretos de CI o vars de entorno en host seguro.

## 10. Seguridad en CI/CD (GitHub Actions)
- Usar acciones versionadas con SHA o tags inmutables; mínimo permisos de GITHUB_TOKEN.
- `npm ci --ignore-scripts` en pipelines; sin instalaciones globales.
- No exponer secretos en logs; usar `::add-mask::`.
- No usar runners self-hosted con acceso a redes sensibles sin endurecimiento.

## 10.1 Logging y Auditoría (v2)
- Logs estructurados (Pino) en formato JSON: timestamp, método, URL, status, userId (si aplica), deviceId (cabecera opcional).
- Niveles por estado HTTP: 2xx/3xx → info; 4xx → warn; 5xx → error.
- Dev usa pino-pretty; prod en JSON para centralizar en observabilidad.
- Eventos críticos (fraud guard, MFA, dispositivos) se registran en LayerShield y risk_events.

## 10.2 Rate Limiting (Hardening)
- Límites aplicados a endpoints sensibles:
  - Login: 15 min, máx. 20.
  - MFA: 10 min, máx. 15.
  - QR/BNPL: 5 min, máx. 40.
  - IA rate/insights: 1 min, máx. 60.
- Objetivo: mitigar fuerza bruta y abuso de APIs expuestas.

## 11. Playbook de respuesta a incidentes
- Clasificación: Criticidad Alta (RCE/escalada/exfiltración), Media (DoS limitado, bug auth parcial), Baja (info leak menor).
- Contención: revocar tokens/llaves, deshabilitar rutas afectadas, aislar workloads.
- Erradicación: parchear, actualizar dependencias, limpiar artefactos y credenciales expuestas.
- Recuperación: restablecer servicios con versiones corregidas, monitorear logs y métricas.
- Lecciones aprendidas: postmortem en ≤7 días, acciones preventivas y dueños asignados.

## 12. Privacidad inicial
- Minimizar datos personales; usar anonimización en entornos de prueba.
- No almacenar PII en logs; aplicar retención mínima necesaria.
- Cumplir solicitudes de borrado/exportación cuando aplique normativa local/regional.

## 13. Reporte responsable
- Enviar hallazgos a `security@cmlayer.com` con PoC, impacto y alcance.
- No abrir issues públicos para vulnerabilidades activas.
- SLA de primera respuesta: 72 h; críticas se priorizan de inmediato.

## 14. Gobernanza y responsabilidades
- Security Lead: coordina respuesta y prioriza parches.
- Tech Lead Backend/Frontend/Móvil: aplica fixes en su dominio.
- DevOps/Infra: protección de CI/CD y secretos.
- CODEX: debe seguir este documento al generar cambios automatizados.

## 15. Checklist continuo (devs y CODEX)
- Usar Node LTS; `npm ci --ignore-scripts` + lock vigente.
- Auditar prod deps (`npm audit --omit=dev --production`) y revisar resultados del workflow.
- Sin secretos en repo ni logs; usar Secrets de Actions / env locales.
- Revisar dependencias nuevas (origen, mantenedor, licencias).
- Endurecer CORS, auth y validación de entradas (ASVS L2).
- Verificar HTTPS y cabeceras de seguridad en frontend/backend publicados.
