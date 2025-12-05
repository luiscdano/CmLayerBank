# QR-Pay Later RD™ – Modelo Conceptual (Preparación)

## Payload de QR
- Campos: `merchantId`, `amount`, `currency`, `description`, `nonce`, `exp` (timestamp), `signature/checksum`.
- Puede ser informativo (solo mostrar) o confirmable (permite crear BNPLContract).

## Relación con BNPL
- Un QR confirmable se traduce en `BNPLContract` + `BNPLSchedule` al confirmar (Pay in 3/4).
- Merchant debe existir y payload debe ser validado/firma verificada.

## Estados
- QR Transaction (conceptual): `pending` (escaneado), `confirmed` (se creó contrato), `expired`, `rejected`.

## Notas
- No hay endpoints públicos finales aún; solo base conceptual.
- Validar expiración (`exp`) y firma antes de generar contrato.
- Diferenciar QR informativo vs QR confirmable para evitar fraudes.
