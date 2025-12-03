# Decisión: Módulo de Metas /goals

- **Metas inteligentes**: `saving_goals` almacena metas vinculadas opcionalmente a una cuenta. Cada meta guarda score IA, recomendación personalizada y configuración de Power Save Mode (redondeo automático de compras).
- **Power Save Mode**: tabla `power_save_events` registra cada redondeo o aporte manual, permitiendo trazar cómo se alimentan las metas. `goalService` calcula el redondeo según `round_up_to` y actualiza saldos dentro de una transacción SQL.
- **IA interna**: el servicio aplica reglas heurísticas para estimar progreso (`ai_score`) y generar recomendaciones accionables (activar power save, aumentar aportes, etc.). Esto prepara el terreno para reemplazar las heurísticas con un modelo ML posterior sin cambiar la API.
- **API REST**: `/api/goals` expone operaciones para crear/listar metas, realizar aportes, activar/desactivar Power Save y simular redondeos. Las respuestas incluyen el estado IA y los últimos eventos para que el dashboard muestre insights en tiempo real.
