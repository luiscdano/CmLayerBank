# IA Interest Rate™ v1

## Objetivo
Asignar una tasa dinámica por cuenta usando comportamiento y score para incentivar buen uso y mitigar riesgo.

## Fuente de datos
- Balance de la cuenta.
- Score del usuario (CmLayerScore v1).
- Indicadores de comportamiento: uso de pagos recurrentes, uso de tarjeta, depósitos programados.

## Rango y cálculo
- Rango: 3% – 7% anual (clamp en el servicio).
- computeRate: parte de 2% base + incrementos por balance, pagos recurrentes, uso de tarjeta, depósitos programados; mínimo 3%, máximo 7%.
- Score: se incluye en factores y puede modular la tasa hacia el rango superior/inferior (versión simple).

## Endpoint
- GET `/api/ai/interest-rate` (auth) → `{ accountId, annualRate, monthlyProjection, factors }`
- Factores incluyen: balance, hasRecurrentPayments, hasCardUsage, hasScheduledDeposits, score.
- Requiere `accountId` (query) o `defaultAccountId` del usuario; si no existen, toma la primera cuenta del usuario.

## Ejemplo de respuesta
```json
{
  "accountId": "acc-1",
  "annualRate": 0.05,
  "monthlyProjection": 250,
  "factors": {
    "balance": 60000,
    "hasRecurrentPayments": true,
    "hasCardUsage": true,
    "hasScheduledDeposits": true,
    "score": 720
  }
}
```

## Notas
- Ver servicio `interestService` en `src/app/services/interestService.js`.
- Optimizar factores y rangos en versiones posteriores; separar simulación vs aplicación.
