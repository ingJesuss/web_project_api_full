# 🚀 Guía de Despliegue en Google Cloud - Proyecto Around API

## 📋 Pre-requisitos

- Cuenta de Google Cloud Platform activa
- Proyecto creado en GCP con facturación habilitada
- `gcloud CLI` instalado en tu máquina local

## 🛠️ Configuración del Servidor

### 1️⃣ Crear Instancia de Compute Engine

```bash
# Crear instancia
gcloud compute instances create around-server \
  --zone=us-central1-a \
  --machine-type=e2-micro \
  --image-family=ubuntu-2004-lts \
  --image-project=ubuntu-os-cloud \
  --boot-disk-size=20GB \
  --tags=http-server,https-server

# Permitir tráfico HTTP y HTTPS
gcloud compute firewall-rules create allow-http --allow tcp:80 --source-ranges 0.0.0.0/0 --target-tags http-server
gcloud compute firewall-rules create allow-https --allow tcp:443 --source-ranges 0.0.0.0/0 --target-tags https-server
```

### 2️⃣ Conectar al Servidor

```bash
gcloud compute ssh around-server --zone=us-central1-a
```

### 3️⃣ Instalación de Dependencias

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Iniciar MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Instalar PM2 globalmente
sudo npm install -g pm2

# Instalar Nginx
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 4️⃣ Configurar Aplicación

```bash
# Crear directorio para la aplicación
sudo mkdir -p /var/www/around-api
sudo chown $USER:$USER /var/www/around-api

# Clonar o subir código (usar tu método preferido)
cd /var/www/around-api

# Si usas Git:
# git clone https://github.com/tu-usuario/tu-repositorio.git .

# Instalar dependencias
npm install --production

# Crear archivo de variables de entorno
cp .env.example .env

# Editar variables de entorno para producción (usar tus dominios específicos)
nano .env
```

### 5️⃣ Configurar Variables de Entorno (.env)

```bash
# Valores para producción
MONGODB_URI=mongodb://localhost:27017/aroundb
JWT_SECRET=tu-secreto-super-seguro-aqui-generar-uno-nuevo
PORT=3000
NODE_ENV=production
ALLOWED_ORIGINS=https://aroundeu.chickenkiller.com,https://www.aroundeu.chickenkiller.com,http://aroundeu.chickenkiller.com,http://www.aroundeu.chickenkiller.com
```

### 6️⃣ Configurar Nginx como Proxy Reverso

```bash
sudo nano /etc/nginx/sites-available/around-api
```

Contenido del archivo de configuración de Nginx:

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

Activar la configuración:

```bash
sudo ln -s /etc/nginx/sites-available/around-api /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

### 7️⃣ Iniciar Aplicación con PM2

```bash
# Crear directorio para logs
mkdir -p /var/www/around-api/logs

# Iniciar con PM2
npm run pm2:start

# Verificar estado
pm2 status
pm2 logs

# Configurar PM2 para reinicio automático
pm2 startup
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u $USER --hp $HOME
pm2 save
```

### 8️⃣ Configurar SSL (Opcional pero Recomendado)

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtener certificado SSL para tu API
sudo certbot --nginx -d api.aroundeu.chickenkiller.com
```

## 🧪 Verificación de Funcionamiento

### Comprobar servicios:

```bash
# Estado de MongoDB
sudo systemctl status mongod

# Estado de Nginx
sudo systemctl status nginx

# Estado de PM2
pm2 status

# Logs de la aplicación
pm2 logs around-api
```

### Probar endpoints:

```bash
# Obtener IP externa de la instancia
curl -H "Metadata-Flavor: Google" http://metadata.google.internal/computeMetadata/v1/instance/network-interfaces/0/access-configs/0/external-ip

# Probar API (cambiar IP por la obtenida)
curl http://TU-IP-EXTERNA/api/users
```

## 🔧 Comandos Útiles de Mantenimiento

```bash
# Ver logs en tiempo real
pm2 logs --lines 50

# Reiniciar aplicación
pm2 restart around-api

# Actualizar código
cd /var/www/around-api
git pull
npm install --production
pm2 restart around-api

# Monitoreo del sistema
htop
df -h
free -h
```

## 🚨 Troubleshooting Común

### MongoDB no inicia:

```bash
sudo systemctl status mongod
sudo journalctl -u mongod
sudo systemctl restart mongod
```

### Nginx no funciona:

```bash
sudo nginx -t
sudo systemctl status nginx
sudo journalctl -u nginx
```

### PM2 issues:

```bash
pm2 kill
pm2 start ecosystem.config.js --env production
```

## 🔒 Seguridad Adicional (Recomendado)

```bash
# Configurar firewall
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'

# Deshabilitar acceso root SSH
sudo nano /etc/ssh/sshd_config
# Cambiar: PermitRootLogin no
sudo systemctl restart ssh
```

¡Con esta guía tu proyecto debería estar funcionando en Google Cloud! 🎉
