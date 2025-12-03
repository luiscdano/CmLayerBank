# Decisión: Virtual Boxes

- **Cajas compartidas**: `virtual_boxes` permite fraccionar balance para fines específicos. Cada caja tiene reglas y flag `multi_sig`; `virtual_box_members` define roles y cantidad de aprobaciones requeridas.
- **Multi-firma**: transacciones (`virtual_box_transactions`) registran depósitos/retiros internos y almacenan aprobaciones. El servicio utiliza ledger para mover fondos reales una vez alcanzadas las aprobaciones.
- **Compatibilidad**: se integra con shared-goals u otros módulos al compartir miembros y usar el mismo `transactionService`.
