# Decisión: Simuladores

- **Herramientas financieras**: simuladores de préstamo (tablas francesa/alemana), ahorro e inversión se implementan en `simulatorService` y registran cada ejecución en `simulator_history` para analítica.
- **Export ready**: al guardar la entrada/salida en JSONB, se pueden generar PDF/Excel a futuro tomando el historial.
- **API simple**: `/api/simulators/*` expone los cálculos vía POST validados con Zod.
