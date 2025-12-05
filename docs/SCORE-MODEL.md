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

## CmLayerScore v2 — Segmentos y Explicabilidad
- Segmentos de riesgo (derivados del score numérico):
  - `Muy Bajo`: 750–800
  - `Bajo`: 680–749
  - `Medio`: 580–679
  - `Alto`: < 580
- El servicio expone:
  - `score`: valor numérico calculado.
  - `segment`: categoría de riesgo.
  - `factors`: factores base (puntualidad, volumen, categorías).
  - `explained`: factores ordenados por contribución (peso * valor).
- Uso: se devuelve en `/api/credit/score` y se propaga a IA Interest Rate™ para pricing v2.

## Kids & Teens — Impacto en Score (lineamientos iniciales)
- No se otorga crédito directo en cuentas Kids; no impacta negativamente al tutor por defecto.
- Comportamiento positivo supervisado puede aportar un delta leve al tutor (+2 a +5) en versiones posteriores.
- Operaciones Kids no deben activar BNPL; los movimientos se limitan a saldo precargado y reglas del tutor.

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
