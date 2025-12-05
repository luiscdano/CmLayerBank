# Política de IA Responsable – CmLayerBank

## 1. Objetivo
Asegurar que CmLayerScore™ e IA Interest Rate™ operen con transparencia, equidad y supervisión humana cuando corresponda.

## 2. Alcance
Modelos, reglas y servicios que calculen score, tasas dinámicas, recomendaciones y segmentación en backend, frontend y app móvil.

## 3. Principios
- Transparencia: explicar factores principales que afectan score y tasa.
- Equidad: monitorear sesgos y evitar discriminación injustificada.
- Supervisión humana: revisión y override en casos sensibles.
- Privacidad: usar datos mínimos y conforme a la Política de Privacidad.

## 4. Procedimientos
- CmLayerScore™: factores y pesos documentados; recalcular con datos actualizados; permitir revisión manual ante disputas.
- IA Interest Rate™: reglas claras y rangos publicados; registrar decisiones y factores.
- Auditoría de sesgos: pruebas periódicas sobre segmentos; ajustar pesos para mitigar sesgos.
- Datos: no usar atributos sensibles prohibidos; anonimizar en entrenamiento/pruebas.
- Explicabilidad: proveer resumen de factores que impactan score/tasa al usuario.

## 5. Responsabilidades
- Data/ML: mantener documentación de modelos, pipelines y resultados de auditoría.
- Ingeniería: exponer endpoints con metadatos y factores; logs de decisiones.
- Producto/Atención: canal para disputas y aclaraciones; escalar casos a revisión humana.

## 6. Reglas operativas
- Cambios de modelo: revisión de riesgo + test A/B controlado.
- Umbrales y límites: aprobados por riesgo/compliance; sin cambios ad-hoc en producción.
- Retención: logs de decisiones y factores con TTL definido; acceso restringido.
