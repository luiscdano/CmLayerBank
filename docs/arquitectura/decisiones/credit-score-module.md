# Decisión: CmLayerScore™

- **Factores ponderados**: ingresos, hábitos, puntualidad y metas se normalizan (0-1) y se combinan según pesos para generar un score 400-800. Se guardan en `credit_scores` y `credit_score_history` para auditoría.
- **Recalculado automático**: cualquier llamada al POST `/api/credit/score` actualiza la tabla y registra histórico, habilitando alertas y dashboards.
- **Consumo por otros módulos**: microloans lee el score al evaluar solicitudes, manteniendo consistencia en las decisiones de riesgo.
