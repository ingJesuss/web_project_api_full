# 🌐 Configuración de Dominios - Around EU Project

## 📋 Dominios Configurados

- **Frontend Principal**: `aroundeu.chickenkiller.com`
- **Frontend WWW**: `www.aroundeu.chickenkiller.com`
- **API Backend**: `api.aroundeu.chickenkiller.com`

## 🔧 Configuración de Nginx para Múltiples Dominios

### Configuración para el Backend API

Archivo: `/etc/nginx/sites-available/api-around`

```nginx
server {
    listen 80;
    server_name api.aroundeu.chickenkiller.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Configuración para el Frontend (si lo despliegas también)

Archivo: `/etc/nginx/sites-available/frontend-around`

```nginx
server {
    listen 80;
    server_name aroundeu.chickenkiller.com www.aroundeu.chickenkiller.com;

    # Si rediriges www a no-www
    if ($host = www.aroundeu.chickenkiller.com) {
        return 301 https://aroundeu.chickenkiller.com$request_uri;
    }

    root /var/www/frontend-around;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Configuración para archivos estáticos
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## 🚀 Comandos de Activación

```bash
# Activar configuraciones
sudo ln -s /etc/nginx/sites-available/api-around /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/frontend-around /etc/nginx/sites-enabled/

# Verificar configuración
sudo nginx -t

# Reiniciar Nginx
sudo systemctl reload nginx
```

## 🔒 SSL para Todos los Dominios

```bash
# Obtener certificados SSL
sudo certbot --nginx -d api.aroundeu.chickenkiller.com
sudo certbot --nginx -d aroundeu.chickenkiller.com -d www.aroundeu.chickenkiller.com
```

## 📝 Variables de Entorno Actualizadas (.env)

```bash
MONGODB_URI=mongodb://localhost:27017/aroundb
JWT_SECRET=tu-secreto-super-seguro-aqui-generar-uno-nuevo
PORT=3000
NODE_ENV=production
ALLOWED_ORIGINS=https://aroundeu.chickenkiller.com,https://www.aroundeu.chickenkiller.com,http://aroundeu.chickenkiller.com,http://www.aroundeu.chickenkiller.com
```

## 🧪 Verificación de Dominios

```bash
# Probar API
curl https://api.aroundeu.chickenkiller.com/api/users

# Verificar respuesta CORS
curl -H "Origin: https://aroundeu.chickenkiller.com" \
     -H "Access-Control-Request-Method: GET" \
     -H "Access-Control-Request-Headers: X-Requested-With" \
     -X OPTIONS https://api.aroundeu.chickenkiller.com/api/users

# Verificar SSL
curl -I https://api.aroundeu.chickenkiller.com
```

## 📍 Configuración DNS (Recordatorio)

En FreeDNS ya tienes configurado:

- `aroundeu.chickenkiller.com` → IP de tu servidor
- `www.aroundeu.chickenkiller.com` → IP de tu servidor
- `api.aroundeu.chickenkiller.com` → IP de tu servidor

¡Con esta configuración tendrás un setup profesional completo! 🎉
