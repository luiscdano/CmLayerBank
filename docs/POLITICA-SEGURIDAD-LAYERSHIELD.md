# Política de Seguridad LayerShield™ – CmLayerBank

## 1. Objetivo
Definir controles de autenticación, dispositivos y sesiones para proteger a los clientes mediante LayerShield™.

## 2. Alcance
Backend/API, frontend, apps móviles y operaciones que involucren autenticación, autorización, tarjetas y BNPL.

## 3. Principios
- Defense-in-depth: MFA + device binding + límites operativos.
- Sesiones seguras: expiración adecuada, refresh controlado, revocación.
- Prevención de fraude: detección de anomalías y bloqueo proactivo.

## 4. Procedimientos
- MFA obligatorio en operaciones sensibles (BNPL, emisión de tarjetas, cambios de límites).
- Device Binding: registrar dispositivos confiables; revocar en pérdida/robo.
- Controles de sesión: TTL corto para access token, refresh con rotación; logout remoto disponible.
- Límites: topes por transacción y diarios configurables por usuario; bloqueos temporales ante intentos sospechosos.
- Auditoría: eventos de seguridad registrados (login, cambio de dispositivo, bloqueo).

## 5. Prevención de fraude
- Detección de patrones atípicos (monto, frecuencia, ubicación).
- Verificación adicional (OTP/MFA) ante riesgo elevado.
- Blacklist/allowlist de dispositivos y ubicaciones cuando aplique.

## 6. Seguridad operativa
- Secrets solo en stores seguros; rotación periódica.
- No almacenar tokens en logs; redacción de PII.
- Hardening de CI/CD y dependencias; scripts de instalación deshabilitados por defecto.

## 7. Responsabilidades
- Ingeniería: implementar controles y monitoreo.
- Seguridad/Fraude: ajustar umbrales, investigar alertas y coordinar bloqueos.
- Soporte: canal para reporte de dispositivos perdidos o accesos sospechosos (`security@cmlayer.com`).
