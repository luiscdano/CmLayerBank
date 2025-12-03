# Decisión: LayerShield™

- **Ghost Mode**: `layershield_settings` guarda banderas de visibilidad. Al activar ghost mode, el backend puede ocultar saldos/operaciones en futuras respuestas. Eventos de seguridad se almacenan en `layershield_events`.
- **Reglas personalizadas**: `privacy_rules` y `dynamic_locks` permiten bloquear cuentas según comportamiento. El servicio registra cada cambio para auditoría.
- **Extensible**: la bandera `biometrics_placeholder` reserva campos para integrar soluciones biométricas reales sin rediseñar el esquema.
