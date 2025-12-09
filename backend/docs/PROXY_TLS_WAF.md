# Proxy TLS / WAF (CmLayerBank)

## Nginx (ejemplo)
Archivo listo en `backend/docker/nginx.conf` (TLS + HSTS + CSP + rate limit). Ajusta dominios/cert paths.
Antes de habilitarlo, elimina/confirma que no existan otros server blocks con los mismos `server_name` para evitar `conflicting server name`:
- `sudo rm /etc/nginx/sites-enabled/default` (si aplica)
- `sudo rm /etc/nginx/sites-enabled/cmlayerbank` (o renómbralo)
- Luego symlink único: `sudo ln -s /etc/nginx/sites-available/cmlayerbank.conf /etc/nginx/sites-enabled/cmlayerbank.conf`

### Subdominio API dedicado (recomendado)
- DNS: `api.cmlayerbank.com` → IP del servidor.
- Usa `backend/docker/nginx.api.conf` como plantilla (`server_name api.cmlayerbank.com`, proxy a `127.0.0.1:4000`).
- Habilita: `sudo ln -sf /etc/nginx/sites-available/api.cmlayerbank.conf /etc/nginx/sites-enabled/api.cmlayerbank.conf`
- Certificado: `sudo certbot --nginx -d api.cmlayerbank.com`

### API bajo `/api` en dominio principal (alternativa)
- Añade `location /api/ { proxy_pass http://127.0.0.1:4000; ... }` en el server block del dominio.

```
server {
  listen 443 ssl http2;
  server_name cmlayerbank.com www.cmlayerbank.com;

  ssl_certificate /etc/letsencrypt/live/cmlayerbank.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/cmlayerbank.com/privkey.pem;
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header X-Frame-Options DENY;
  add_header X-Content-Type-Options nosniff;
  add_header Referrer-Policy strict-origin-when-cross-origin;
  add_header Content-Security-Policy "default-src 'self'; connect-src 'self' https://cmlayerbank.com; img-src 'self' data:; script-src 'self'; style-src 'self' 'unsafe-inline'";

  # Rate limit básico
  limit_req_zone $binary_remote_addr zone=auth:10m rate=10r/m;
  location /api/auth {
    limit_req zone=auth burst=5 nodelay;
    proxy_pass http://api:4000;
  }

  location /api/ {
    proxy_pass http://api:4000;
  }

  location /metrics {
    allow 127.0.0.1;
    deny all;
    proxy_pass http://api:4000;
  }
}
```

## Traefik (ingress K8s)
- Habilitar TLS con ACME.
- Middlewares: rateLimit, headers (HSTS, CSP), ipWhiteList para `/metrics`.
- Servicios: api (4000), worker metrics (9091).

## WAF
- Reglas OWASP CRS (si usas nginx modsecurity o Traefik + plugin).
- Endurecer paths sensibles: `/api/auth/*`, `/api/bnpl/*`, `/api/qr/*`.

## CORS
- `CORS_ORIGINS` en backend con dominios exactos; proxy no debe permitir wildcard.

## Logs/monitoring proxy
- Activa access logs JSON y exporta a Loki/ELK.
- Chequea certificados y renovación automática (Let’s Encrypt).
