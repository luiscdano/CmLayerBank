# Modelo de Datos (Conceptual) – CmLayerBank

## Objetivo
Definir el esquema conceptual que guiará migraciones y persistencia para las capacidades clave: cuentas, Score, IA Rate, BNPL/QR, tarjetas, marketplace, Kids/Teens, LayerShield, notificaciones/rewards.

## Entidades principales
- **User**: PK `id`; campos: name, email (unique), password_hash, kyc_status, created_at.
- **Account**: PK `id`; FK `user_id`; campos: name, type, currency, balance, created_at.
- **Subaccount**: PK `id`; FK `account_id`; campos: name, goal_amount, balance, created_at.
- **AccountTransaction**: PK `id`; FK `account_id`, `subaccount_id?`; campos: type, amount, description, balance_after, status, reference, reversal_of, metadata, created_at.
- **CreditScore (CmLayerScore)**: PK `id`; FK `user_id`; campos: score, factors (json), updated_at. Historial en CreditScoreHistory.
- **IAInterestRate**: PK `id`; FK `account_id`; campos: rate, amount, factors (json), applied_at (historial).
- **BNPL_Contract (Order)**: PK `id`; FK `user_id`, `merchant_id?`; campos: amount, installments, status (approved/pending/overdue/paid), description, metadata, created_at.
- **BNPL_Schedule (Installment)**: PK `id`; FK `order_id`; campos: number, due_date, amount, status (pending/paid/late), paid_at.
- **QR_Transaction**: PK `id`; FK `user_id`, `merchant_id`; campos: payload (json), amount, currency, status (`validated|bnpl_created`), type (`scan|bnpl`), metadata (checksumPreview, orderId opcional), created_at.
- **Card**: PK `id`; FK `user_id`, `account_id`; campos: type (debit/credit/virtual_protect), brand, last4, status, credit_limit, metadata, created_at, updated_at.
- **Merchant**: PK `id`; campos: name, category, qr_payload (json), created_at.
- **Product** (futuro): PK `id`; FK `merchant_id`; campos: name, price, currency, metadata.
- **Kids (MVP supervisado)**:
  - ChildAccount: PK `id`; FK `guardian_id` (users.id); campos: child_name, nickname, balance, currency, spending_rules (json), created_at.
  - Guardian: PK `id`; FK `user_id` (users.id); relación tutor/menor y datos de contacto.
  - ChildRule: PK `id`; FK `child_account_id`; campos: max_amount, allowed_categories[], blocked_categories[], schedule (json).
  - ChildGoal: PK `id`; FK `child_account_id`; campos: title, target_amount, progress, reward, status, created_at.
- **LayerShieldSettings**: PK `user_id`; campos: ghost_mode, hidden_accounts, privacy_rules, dynamic_locks/securityProfile, biometrics_placeholder, updated_at.
- **LayerShieldEvent**: PK `id`; FK `user_id`; campos: type, metadata, created_at.
- **Device** (futuro): PK `id`; FK `user_id`; campos: device_fingerprint, name, trust_level, last_seen.
- **Notification** (futuro): PK `id`; FK `user_id`; campos: channel, template, payload, status, sent_at.
- **Reward** (futuro): PK `id`; FK `user_id`; campos: type, points, status, issued_at.
- **Goal/SharedGoal** (ya presente): metas individuales/compartidas con autosave y power save.
- **BNPL_Payments**: PK `id`; FK `order_id`, `installment_id`; campos: amount, status, paid_at, method, metadata.
- **Kids**: Guardian (FK user_id), ChildAccount (FK guardian_id), ChildRule (FK child_account_id), ChildGoal (FK child_account_id).
- **Seguridad**: mfa_codes (code_hash, expires_at, consumed), devices/trusted_devices, risk_events (type, level, context).

## Relaciones (resumen)
- User 1:N Account; Account 1:N Subaccount; Account 1:N Transaction.
- User 1:1 CreditScore; User 1:N CreditScoreHistory.
- Account 1:N IAInterestRate (historial).
- User 1:N BNPL_Contract; Contract 1:N BNPL_Schedule; Merchant 1:N BNPL_Contract.
- User 1:N Card; Card N:1 Account.
- Merchant 1:N Product (futuro).
- User (tutor) 1:N KidsTeensProfile; Profile 1:1 User menor.
- User 1:1 LayerShieldSettings; User 1:N LayerShieldEvent; User 1:N Device (futuro).
- User 1:N Notification; User 1:N Reward (futuro).

## Claves y estados críticos
- PKs: UUID en todas las tablas.
- FKs: ON DELETE CASCADE para datos ligados a usuario; SET NULL donde aplique (históricos).
- Índices: email único en User; merchant_id; status+due_date en BNPL_Schedule; tokens; device_fingerprint (futuro).
- Estados: kyc_status (pending/verified/rejected); BNPL status (approved/pending/overdue/paid/cancelled); cuotas (pending/paid/late); tarjetas (active/blocked/cancelled); LayerShield settings/device trust.

## Migraciones (sugerencia)
- Ubicar migraciones en `backend/infrastructure/database/migrations` con numeración incremental.
- Inicial: users, accounts, subaccounts, account_transactions, credit_scores/history, ai_interest_history, cards, merchants, bnpl_orders, bnpl_installments, layershield_settings/events.
- Futuras: products, qr_transactions, kids_profiles, devices, notifications, rewards.

## Notas
- QR-Pay Later: reutiliza merchants y BNPL contracts; payload QR firma merchantId, amount, description.
- Kids/Teens: requiere control de rol/guardian en API y límites de gasto/metas.
- Rewards/Notifications: se integrarán con eventos (pagos puntuales, usos de tarjeta, score improvements).
- BNPL/QR: Payment futuro para registrar abonos/recargos; QRTransactions deben almacenar `exp`, `nonce`, `signature` y estados `pending/confirmed/expired/rejected`.
