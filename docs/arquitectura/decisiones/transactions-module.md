# Decisión: Módulo de Ledger /transactions

- **Objetivo**: contar con un ledger bancario profesional que soporte depósitos, retiros, transferencias internas y reversos auditablemente.
- **Esquema**: la tabla `account_transactions` mantiene referencia, estado (`completed`/`reversed`), relación opcional con otra transacción (`reversal_of`) y metadatos JSONB para rastrear pares de transferencias o razones de reverso.
- **Dominio**: `transactionService` encapsula la lógica de negocio utilizando transacciones SQL y verificaciones de propiedad para garantizar balances consistentes. Los movimientos críticos usan `BEGIN/COMMIT` y fallan si se detecta saldo negativo.
- **API**: endpoints dedicados bajo `/api/transactions` permiten realizar depósitos, retiros, transferencias y reversos, además de listar el historial filtrado por cuenta. Todos los endpoints requieren JWT y devuelven la información del movimiento junto al nuevo balance.
