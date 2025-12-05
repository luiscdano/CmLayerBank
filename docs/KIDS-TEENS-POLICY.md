# Kids & Teens Policy (MVP supervisado)

## Objetivo
Proveer cuentas supervisadas para menores, enfocadas en educación financiera, control de gastos y seguridad. Sin crédito directo; toda operación requiere tutor.

## Entidades clave
- **ChildAccount**: cuenta hija ligada a un tutor (guardian). No permite BNPL ni crédito directo.
- **Guardian**: usuario adulto responsable; configura límites y autoriza movimientos.
- **ChildRule/SpendingRule**: reglas de monto máximo, categorías permitidas/restringidas, horarios.
- **ChildGoal**: metas gamificadas y recompensas simples para fomentar buenos hábitos.

## Restricciones (MVP)
- Sin BNPL ni productos de crédito en cuentas Kids.
- Límites diarios/semanales configurables; categorías bloqueadas (ej.: gambling, alcohol, etc.).
- Montos máximos por operación y por día; horario configurable.
- Tutor debe aprobar cambios de límites y movimientos fuera de política.

## Relación tutor ↔ menor
- Un tutor puede tener varias ChildAccounts; cada ChildAccount pertenece a un tutor.
- Operaciones Kids sólo con autenticación del tutor; el menor opera dentro de límites preaprobados.
- Notificaciones al tutor ante movimientos o solicitudes de ampliación.

## Alineación con valores CmLayerBank
- **Inclusión**: acceso guiado y seguro para jóvenes y estudiantes.
- **Educación**: metas y misiones que enseñan manejo responsable del dinero.
- **Seguridad**: LayerShield puede exigir MFA para cambios de límites o aprobación de pagos.

## Alcance inicial (v1)
- Movimientos básicos (pequeñas compras, misiones, recompensas) sobre saldo precargado.
- Configuración de reglas en JSON simple (luego se migrará a tablas/migraciones formales).
- Auditoría de operaciones ligadas al tutor.

## Futuro
- App móvil ligera para Kids con vista simplificada.
- Panel del tutor con aprobaciones en tiempo real y reportes.
- Integración con educación financiera (badges, misiones) y recompensas.
