# IA Interest Rate™ v1

## Objetivo
Asignar una tasa dinámica por cuenta usando comportamiento y score para incentivar buen uso y mitigar riesgo. Versión v2 incorpora pricing por segmento de riesgo proveniente de CmLayerScore™ v2.

## Fuente de datos
- Balance de la cuenta.
- Score del usuario (CmLayerScore v2) y su segmento.
- Indicadores de comportamiento: uso de pagos recurrentes, uso de tarjeta, depósitos programados.

## Rango y cálculo (v2 por segmento)
- Tabla de pricing por segmento (anual):
  - Muy Bajo: 3% – 4%
  - Bajo: 4% – 5%
  - Medio: 5% – 6%
  - Alto: 6% – 7%
- computeRate v2:
  - Parte del punto medio del rango del segmento.
  - Ajustes (máx. dentro del rango):
    - Depósitos programados: -0.20 pp
    - Pagos recurrentes: -0.10 pp
    - Uso de tarjeta: +0.05 pp
    - Balance ≥ RD$5,000: -0.05 pp
- Resultado:
  - `annualRate`
  - `range` (min/max según segmento)
  - `segment` (tomado del score v2)
  - `explanation` (lista de razones aplicadas)

## Endpoint
- GET `/api/ai/interest-rate` (auth) → `{ accountId, segment, range, annualRate, monthlyProjection, factors, explanation }`
- Factores incluyen: balance, hasRecurrentPayments, hasCardUsage, hasScheduledDeposits, score, segment.
- Requiere `accountId` (query) o `defaultAccountId` del usuario; si no existen, toma la primera cuenta del usuario.

## Ejemplo de respuesta
```json
{
  "accountId": "acc-1",
  "segment": "Bajo",
  "range": { "min": 0.04, "max": 0.05 },
  "annualRate": 0.0415,
  "monthlyProjection": 34.58,
  "factors": {
    "balance": 60000,
    "hasRecurrentPayments": true,
    "hasCardUsage": true,
    "hasScheduledDeposits": true,
    "score": 720,
    "segment": "Bajo"
  },
  "explanation": [
    "Segmento Bajo aplicado (4.0–5.0%)",
    "Depósitos programados activos",
    "Pagos recurrentes estables",
    "Uso de tarjeta registrado",
    "Buen nivel de balance"
  ]
}
```

## Notas
- Ver servicio `interestService` en `src/app/services/interestService.js`.
- Optimizar factores y rangos en versiones posteriores; separar simulación vs aplicación.
