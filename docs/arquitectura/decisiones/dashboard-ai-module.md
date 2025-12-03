# Decisión: Dashboard IA

- **Snapshots IA**: `ai_dashboards` almacena insights y predicciones generadas con heurísticas locales (ingresos vs egresos). Esto facilita reemplazar el motor por un modelo externo sin cambiar la API.
- **Endpoints**: `/api/dashboard-ai` permite recuperar el último snapshot o forzar una nueva generación, posibilitando dashboards reactivos.
- **Datos fuente**: se alimenta del ledger (`transactionRepository.listByUser`) para detectar hábitos y sugerir acciones.
