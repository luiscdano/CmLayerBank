# Fraud Guard v1 (Determinista)

## Objetivo
Evaluar riesgo transaccional combinando score/segmento, banderas de comportamiento y reglas de anomalías, dejando listo el pipeline para un modelo ML futuro.

## Entradas
- CmLayerScore v2: valor y segmento (Muy Bajo/Bajo/Medio/Alto).
- Behavioral Flags: concentración de gasto, gasto creciente, dependencia BNPL.
- Anomaly Rules: outlier de monto, transacciones repetidas en 10 min, spike BNPL.

## Lógica de riesgo
- `riskScore`: derivado de score/segmento (Alto <580 → HIGH; Medio → MEDIUM; Bajo/Muy Bajo → LOW).
- `riskFlags`: HIGH si hay anomalía `alert`; MEDIUM si hay `warn`; LOW si no hay flags.
- `overall`: máximo entre `riskScore` y `riskFlags` (LOW < MEDIUM < HIGH).

## Endpoint
- `GET /api/ai/fraud-guard` (auth) → `{ risk, score: { value, segment }, flags, anomalies }`
- Registra evento en LayerShield (`fraud_guard_evaluation`) para auditoría.

## Futuro
- Añadir features de dispositivo, merchant, geolocalización, canal y velocidad.
- Integrar acciones graduadas en LayerShield (alerta → MFA → bloqueo temporal).
- Reemplazar reglas deterministas por modelo híbrido (ML + reglas) con umbrales calibrados.
