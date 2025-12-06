# Política de Sesión y Tokens – CmLayerBank (v1)

## Cómo funciona hoy
- Login: `POST /api/auth/login` con email/password → responde `{ user, tokens }` (accessToken usado en frontend).
- Sesión frontend: `localStorage` guarda `cmlayer_token` y `cmlayer_user`; `main.js` hidrata sesión al cargar, llama `/api/auth/me` para validar y adjunta bearer en fetch.
- Logout básico: limpiar `localStorage` (`cmlayer_token`, `cmlayer_user`) y estado en memoria.

## Tokens y vida útil (v1)
- Access token: JWT firmado; expiración definida en backend (ver `config.security.jwtSecret`); refresco aún no implementado.
- Política sugerida v1: TTL corto para access (15m–60m) y refresh de 7d con rotación; almacenar refresh en HttpOnly cookie o secure storage (pendiente de implementación).

## Flujo recomendado de sesión
1) Login → guardar access en memoria y storage; opcional refresh seguro.
2) Hidratar: leer token de storage, validar con `/api/auth/me`; si falla, limpiar y redirigir a login.
3) Requests: adjuntar `Authorization: Bearer <token>`.
4) Errores 401/403: intentar refresh (cuando se implemente) y, si falla, logout.

## Cierre de sesión (logout)
- Quitar `cmlayer_token` y `cmlayer_user` de storage.
- Resetear estado global (usuario y datos asociados).
- Redirigir a `/login`.

## Registro público
- El registro público está deshabilitado (HTTP 403 en `/api/auth/register` a menos que `ALLOW_SIGNUP=true`).
- Los usuarios se crean solo de forma interna/seed (propietario Adm1@cmlayerbank.com) hasta nuevo aviso.
- El acceso al login se expone únicamente mediante flag de acceso en la URL (parámetro de control).

## Consideraciones futuras (refresh token)
- Guardar refresh en cookie HttpOnly/SameSite=Lax o en storage seguro.
- Rotación de refresh en cada uso; revocar en servidor al usarse/expirar.
- Protección CSRF si se usa cookie; o encabezado doble-submit.
- Invalidar tokens al cambiar contraseña o cerrar sesión desde el servidor.
