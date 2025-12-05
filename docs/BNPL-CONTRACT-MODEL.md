# Modelo BNPL (Pay in 3/4) – Preparación

## Entidades conceptuales
- **BNPLContract** (bnpl_orders): `id`, `user_id`, `merchant_id?`, `amount`, `installments`, `description`, `status` (pending/active/overdue/paid/cancelled), `metadata`, `created_at`.
- **BNPLSchedule** (bnpl_installments): `id`, `order_id`, `number`, `due_date`, `amount`, `status` (pending/paid/late), `paid_at`.
- **BNPLPayment** (futuro): `id`, `installment_id`, `amount`, `status`, `created_at`.

## Campos clave
- `amount`, `fees` (futuro), `total`, `installments`, `dueDates`, `relatedAccountId`, `relatedMerchantId`, `createdAt`.
- `metadata`: origen (QR/manual), merchantName, riesgo.

## Estados
- Contrato: pending → active → paid / overdue / cancelled.
- Cuotas: pending → paid → late.

## Relación con Score/IA Rate
- Score (CmLayerScore™) influye límites y aprobación.
- IA Interest Rate™ puede ajustarse para productos de ahorro/inversión; BNPL usa su propio schedule pero considera riesgo/score para límites.

## Notas de implementación futura
- Persistencia ya creada (bnpl_orders, bnpl_installments).
- Endpoints finales aún no expuestos a usuario (solo base técnica).
- Requiere colas/cron para reminders y marcaje de late/overdue.
