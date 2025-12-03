# Decisión: SplitPay

- **Objetivo**: dividir gastos entre amigos con asignación inteligente. `splitpay_groups` + `splitpay_members` definen grupos y pesos (ajustables por IA). Cada gasto crea `splitpay_expenses` y `splitpay_assignments` con integración al ledger opcional.
- **IA Dinámica**: el servicio normaliza pesos y aplica `aiAdjustment` para reconocer hábitos (quien paga más aporta menos). Esto simplifica Liquidaciones y permite que el owner active `autoSettle` para enviar el saldo pendiente a una cuenta vinculada.
- **API**: `/api/splitpay` expone CRUD de grupos, miembros y gastos, asegurando que solo miembros acceden al detalle.
