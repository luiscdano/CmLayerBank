# Decisión: Módulo de Cuentas y Subcuentas

- **Dominio**: cada usuario puede tener múltiples cuentas (`accounts`) y dentro de ellas subcuentas (`subaccounts`) para metas o buckets. Las transacciones (`account_transactions`) registran depósitos y retiros, manteniendo el balance histórico.
- **Persistencia**: tablas normalizadas en PostgreSQL con llaves foráneas y saldos almacenados en NUMERIC(18,2). Los saldos se actualizan de forma atómica dentro de transacciones SQL para evitar condiciones de carrera.
- **Servicios**: `accountService` orquesta la creación de cuentas, subcuentas y transacciones. Las operaciones críticas (depósito/retiro) utilizan `BEGIN/COMMIT` y bloque optimista mediante `balance + delta >= 0` para garantizar que no se generen saldos negativos.
- **API**: endpoints REST bajo `/api/accounts` protegen todos los recursos con JWT. Se exponen acciones para crear/listar cuentas, gestionar subcuentas y registrar transacciones básicas.
