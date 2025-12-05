# Reglas de Anomalías v1 (Deterministas)

## Objetivo
Detectar señales obvias de comportamiento atípico sin modelos ML, como preparación para un motor de detección más avanzado.

## Reglas actuales
1) **Transacción muy superior al promedio**
   - Se calcula el gasto promedio (tipos purchase/payment/transfer_out/withdraw) en las últimas ~200 transacciones.
   - Si una transacción supera 3x el promedio, se marca `amount_outlier` (nivel `alert`).

2) **Transacciones repetidas en ventana corta**
   - Si dos transacciones consecutivas con el mismo monto ocurren en ≤10 minutos, se marca `repeated_amount` (nivel `warn`).

3) **Spike de BNPL**
   - Se compara uso BNPL últimos 30 días vs 60–90 días previos.
   - Si no había historial y hay ≥3 órdenes recientes, o si se duplica el conteo respecto al periodo previo, se marca `bnpl_spike` (nivel `warn`).

## Endpoint
- `GET /api/ai/anomalies` (auth) → `{ anomalies: [ { key, level, message, detail } ] }`

## Integración futura
- Convertir reglas en features para un modelo de anomalías/antifraude v2.
- Enlazar con LayerShield™ para respuestas graduadas (alerta → step-up MFA → bloqueo temporal).
- Añadir firmas de dispositivo y merchant cuando el modelo de datos las incluya.
