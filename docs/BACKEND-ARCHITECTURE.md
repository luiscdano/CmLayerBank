# Arquitectura del Backend – CmLayerBank

## Objetivo
Documentar la arquitectura en capas del backend y el flujo Request → Controller → Service/Use Case → Repository → DB, alineado con los módulos clave (Auth/KYC, cuentas, Score, IA Rate, BNPL, QR, Marketplace, Kids, LayerShield).

## Capas y responsabilidades
- **Domain** (`src/domain`): entidades, repositorios, contratos y reglas de negocio. Define modelos (User, Account, Subaccount, Transaction, CreditScore, AiInterestHistory, BNPL entities, Card, LayerShield, etc.) y repos de persistencia.
- **App** (`src/app`): servicios (coordinan casos de uso y validaciones), controllers (adaptan HTTP), validators (zod), rutas (Express routers), middleware (auth).
- **Infrastructure** (`src/infrastructure`): base de datos y clientes (pg), redis, configuración (`config.js`), inicialización de tablas (`database/init.js`), auth helpers.
- **Server** (`src/app.js`, `src/server.js`): entrypoint HTTP, middlewares globales (CORS, JSON), montaje de rutas.

## Flujo de petición
`Request HTTP -> Middleware (auth/validación) -> Controller -> Service/Use Case -> Repository -> DB -> Response`
- Errores gestionados en controllers con códigos HTTP apropiados.
- Validaciones en validators (zod) previas al service.

## Módulos principales
- **Auth/KYC**: login/registro, refresh, KYC records y estado; tokens JWT y refresh en repositorio dedicado.
- **Cuentas/Subcuentas/Transacciones**: creación de cuentas, subcuentas, movimientos; transactions repo.
- **CmLayerScore™**: cálculo y refresco de score; historial (credit_score_history).
- **IA Interest Rate™**: simulación y aplicación de tasas dinámicas; historial ai_interest_history.
- **BNPL (Pay in 3/4)**: merchants, órdenes y cuotas (bnpl_merchants, bnpl_orders, bnpl_installments); servicio bnplService.
- **QR-Pay Later RD™**: consume payload firmado de merchant/QR; usa BNPL para generar contratos/cuotas.
- **Marketplace**: listado de merchants/productos (futuro) y su uso en BNPL/QR.
- **Kids & Teens**: perfiles niño y tutor (futuro), metas/misiones.
- **LayerShield™**: MFA, device binding, límites de gasto, ghost mode; auditoría de eventos.
- **Tarjetas**: emisión virtual/protect y físicas; estados active/blocked/cancelled.
- **Análisis Financiero**: snapshot 30 días, categorías y alertas.

## Enrutamiento (Express)
- `app.js` monta rutas `/api/auth`, `/api/accounts`, `/api/transactions`, `/api/goals`, `/api/cards`, `/api/credit`, `/api/interest`, `/api/bnpl`, `/api/layershield`, `/api/analysis`, etc.
- Autenticación: middleware `authenticate` protege rutas privadas.

## Persistencia
- PostgreSQL con tablas creadas en `infrastructure/database/init.js`.
- Repositorios separan SQL del dominio. PK UUID; FK con ON DELETE apropiados.
- Redis (placeholder) para sesiones/cache (a extender).

## Configuración
- Variables en `.env`/`.env.test`; `config.js` expone `app.port`, `database.url`, `redis.url`, `security.jwtSecret`.
- CORS configurado en `app.js` con allowlist.

## Notas de alineación
- Mantener nombres de entidades y repositorios en singular y consistentes con tablas.
- Validar que nuevos módulos (Kids, Marketplace, QR) sigan el patrón controller → service → repo.
- Para futuras integraciones de colas/cron (BNPL schedules, notificaciones), usar una capa de jobs/infra separada.
