# Decisión: Microloans

- **Workflow**: solicitud (estado pending) → evaluación automática basada en CmLayerScore™ → generación de cronograma (`microloan_payments`) → desembolso vía ledger. Las cuotas se registran en la misma tabla para permitir cron jobs que ejecuten pagos automáticos.
- **Rangos**: RD$500–20,000 con intereses simples (12% anual en esta versión). El servicio `microloanService` expone endpoints para evaluar, desembolsar y pagar cuotas.
- **Automatización**: se prepararon hooks para cron jobs que consulten `microloan_payments` y ejecuten `transactionService.withdraw` automáticamente.
