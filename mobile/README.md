# CmLayerBank Mobile (skeleton)

Stack sugerido: React Native (Expo), misma API que el backend (`https://api.cmlayerbank.com`).

Módulos iniciales (MVP):
- Auth/login con JWT + refresh (deviceId/fingerprint).
- Dashboard: saldos, score, IA rate, BNPL pendientes.
- BNPL/QR: escaneo con cámara nativa, creación de órdenes y pagos.
- LayerShield: MFA step-up, confiar dispositivo, ghost mode.

Estructura recomendada:
```
mobile/
  app/
    screens/
    components/
    services/api.ts
    store/
```

Próximos pasos:
- Inicializar proyecto Expo: `npx create-expo-app mobile-app`.
- Reutilizar contratos de front web (API_BASE, headers x-device-id/x-device-fingerprint).
- Añadir permisos de cámara para QR y push para notifs futuras.
