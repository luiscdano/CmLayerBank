# Decisión: Módulo de Autenticación

- **Stack**: Node.js + Express con JWT para tokens de acceso y refresh tokens persistidos en PostgreSQL.
- **Persistencia**: tablas `users` y `refresh_tokens` se crean automáticamente al iniciar el backend. Los tokens se almacenan usando `token_hash` (SHA-256) para evitar guardar el token en plano.
- **Capas**:
  - `domain/entities/User`: representación del usuario.
  - `domain/repositories`: acceso a usuarios y refresh tokens.
  - `app/services/authService`: reglas de negocio (registro, login, refresh, perfil).
  - `app/middleware/authMiddleware`: protege rutas consumiendo el servicio.
- **Seguridad**: cada login/regeneración revoca tokens previos del usuario. Los refresh tokens expiran en 7 días y se verifican tanto por JWT como por presencia en BD.
