# Arquitectura de CmLayerBank

CmLayerBank se organiza en tres capas complementarias:

1. **Frontend**: clientes web y móviles, construidos inicialmente con HTML/CSS/JS y evolucionables a React/Tailwind y React Native.
2. **Backend**: API Node.js + Express con dominio desacoplado, autenticación LayerShield™ y almacenamiento en PostgreSQL + Redis.
3. **Infraestructura**: Docker, CI/CD en GitHub Actions y observabilidad para auditorías financieras.

Cada carpeta dentro de `backend/src` corresponde a una capa lógica (app, domain, infrastructure) que facilita la separación de responsabilidades y las pruebas automatizadas.
