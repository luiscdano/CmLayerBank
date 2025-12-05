# Modelo CmLayerScore™ v1

## Objetivo
Calcular un score basado en comportamiento reciente para ofrecer productos (BNPL, IA rate, tarjetas) con riesgo controlado.

## Fuente de datos
- Transacciones de los últimos 30 días (máx. 200) por usuario.
- Tipos: depósitos/ingresos, retiros/egresos; categorías en `metadata.category`.

## Factores (v1)
- Puntualidad (40%): ratio ingresos vs egresos recientes.
- Volumen (35%): monto total en ventana, normalizado a un umbral heurístico.
- Categorías (25%): diversidad de categorías de gasto (hasta 5 categorías).

## Rango
- Score de 400 a 800 (se deriva de un valor 0–1 ponderado y se proyecta a 400–800).

## Política BNPL (score guard y deltas)
- Umbral mínimo para BNPL vía QR: `BNPL_SCORE_MIN` (env), default 450.
- Política de impacto simple (implementada en `creditScoreService.applyBnplOutcome`):
  - `on_time` → +5 pts
  - `late` → -8 pts
  - `missed` → -12 pts
  - Se conserva el rango 300–850 tras aplicar deltas.
  - Factores se mantienen; solo se ajusta el valor del score guardando historial.

## Persistencia
- Tabla `credit_scores` y `credit_score_history` (historial).
- Servicio: `creditScoreService` (`src/app/services/creditScoreService.js`) con `deriveFactors` y `computeScore`.

## Endpoint
- GET `/api/credit/score` → `{ score, history }`
- POST `/api/credit/score` → recalcula con payload opcional `{ puntualidad?, volumen?, categorias? }` (override manual).
- Errores: 401/403 auth; 422 validación.

## Ejemplo de respuesta
```json
{
  "score": { "userId": "u1", "score": 650, "factors": { "puntualidad": 0.7, "volumen": 0.5, "categorias": 0.4 } },
  "history": []
}
```
