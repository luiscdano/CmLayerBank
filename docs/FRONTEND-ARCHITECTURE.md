# Arquitectura del Frontend – CmLayerBank

## Objetivo
Dejar documentada la arquitectura técnica del frontend (SPA) y cómo se conectará con las capacidades clave: CmLayerScore™, IA Interest Rate™, BNPL (Pay in 3/4), QR-Pay Later RD™, Kids & Teens Hub y Marketplace.

## Stack y patrones
- SPA con React.
- React Router para navegación entre vistas (`home`, `login`, `dashboard`, `bnpl`, `qr`, `kids`, `cards`).
- Estado global sugerido: Zustand o Context + Reducer (simple, sin boilerplate excesivo).
- Consumo de API: fetch/axios con wrapper que adjunte bearer token y manejo de errores.
- Estilos: CSS plano en `frontend/public/css/styles.css`; theme en `src/ui/theme.js`.

## Estructura de carpetas (actual)
- `frontend/src/main.js`: bootstrap y routing de vistas.
- `frontend/src/ui/theme.js`: paleta, tipografía, constantes visuales.
- `frontend/src/components/`: piezas reutilizables (`Layout`, `Nav`).
- `frontend/src/pages/`: vistas (home, login, dashboard, bnpl, qr, kids, cards).

## Routing
- Vistas registradas en `ROUTES` dentro de `main.js`.
- Navegación vía tabs (atributo `data-view`) que cambia el estado de vista y re-renderiza.
- Se incluirá React Router cuando se integre la lógica de sesión y URLs reales.

## Manejo de sesión (plan)
- Guardar `accessToken` y `refreshToken` en `localStorage` (o `sessionStorage` para sesiones efímeras).
- Wrapper de fetch/axios con header `Authorization: Bearer <token>`.
- Refresh token automático ante 401 (una sola vez) y logout si falla.
- Estado global para usuario/permisos; redirección a login si no hay sesión.

## Manejo de estado (plan)
- Store global ligero (Zustand o Context+Reducer) para:
  - sesión (token, usuario),
  - datos de dashboard (saldo, score, IA rate),
  - BNPL (órdenes, schedule),
  - QR payload y detalle de comercio,
  - cards (Protect),
  - kids/teens (perfiles/guardian).

## Manejo de errores y carga (plan)
- Loading per-view y per-acción; spinner/banners.
- Manejo centralizado de errores (401/403 redirigen; 422 muestran detalle; 500 banner genérico).
- Toasters para acciones (emitir tarjeta, crear BNPL, actualizar LayerShield).

## Integraciones futuras
- CmLayerScore™: widget en dashboard y detalle de factores.
- IA Interest Rate™: card con rango y factores; simulación por cuenta.
- BNPL Pay in 3/4: vistas bnpl y qr usan el store para órdenes y schedules.
- QR-Pay Later RD™: módulo de cámara/lector QR + payload firmado.
- Kids & Teens Hub: vistas kids para metas/misiones; control tutor.
- Marketplace: grid de merchants/productos; integración con BNPL/QR.

## Convenciones
- Componentes en PascalCase; páginas en `src/pages`.
- Hooks y stores en archivos separados (a crear) cuando se agregue lógica.
- Peticiones API en un módulo `api/client` (pendiente de añadir cuando se conecte backend).
