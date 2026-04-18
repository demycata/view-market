# 🚀 Guía de Integración y Despliegue

## Tabla de Contenidos

1. [Configuración Inicial](#configuración-inicial)
2. [Desarrollo Local](#desarrollo-local)
3. [Testing](#testing)
4. [Despliegue en Producción](#despliegue-en-producción)
5. [Monitoreo y Mantenimiento](#monitoreo-y-mantenimiento)

## Configuración Inicial

### 1. Requisitos del Sistema

```bash
# Verificar versiones de Node.js y npm
node --version  # >= 18.0.0
npm --version   # >= 9.0.0
git --version   # >= 2.30.0
```

### 2. Estructura de Directorios

```bash
# Crear estructura del proyecto
mkdir financial-dashboard
cd financial-dashboard

# Crear directorios principales
mkdir -p backend/src/{routes,services,utils,types}
mkdir -p frontend/src/{components,hooks,utils,types}

# Inicializar Git
git init
echo "node_modules/
dist/
.env
.DS_Store" > .gitignore
```

### 3. Configuración del Backend

```bash
# Navegar a backend
cd backend

# Inicializar npm
npm init -y

# Instalar dependencias
npm install express cors axios node-cache dotenv

# Instalar devDependencies
npm install --save-dev typescript @types/express @types/cors @types/node ts-node-dev

# Crear tsconfig.json
npx tsc --init

# Crear archivo .env
cat > .env << EOF
PORT=3001
NODE_ENV=development
CACHE_TTL=30
ALLOWED_ORIGINS=http://localhost:5173
EOF
```

### 4. Configuración del Frontend

```bash
# Navegar a frontend
cd ../frontend

# Crear proyecto con Vite
npm create vite@latest . -- --template react-ts

# Instalar dependencias adicionales
npm install recharts lucide-react axios

# Configurar Tailwind (opcional)
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

## Desarrollo Local

### Terminal 1: Backend

```bash
cd backend

# Modo desarrollo con hot-reload
npm run dev

# Output esperado:
# ╔════════════════════════════════════════════╗
# ║   🇦🇷 Financial Dashboard API Server      ║
# ║   ────────────────────────────────────     ║
# ║   Port: 3001                               ║
# ║   Environment: development                 ║
# ╚════════════════════════════════════════════╝
```

### Terminal 2: Frontend

```bash
cd frontend

# Iniciar servidor de desarrollo
npm run dev

# Output esperado:
# VITE v5.0.0  ready in 500 ms
# ➜  Local:   http://localhost:5173/
# ➜  Network: http://192.168.1.10:5173/
```

### Verificación Rápida

```bash
# Verificar que el backend responde
curl http://localhost:3001/api/health

# Expected output:
# {
#   "status": "OK",
#   "timestamp": "2024-04-17T10:30:00.000Z",
#   "cache": {
#     "keys": 0,
#     "stats": {...}
#   }
# }
```

## Testing

### Backend Tests

```bash
cd backend

# Instalar Jest y supertest
npm install --save-dev jest @types/jest ts-jest supertest @types/supertest

# Crear configuración de Jest
cat > jest.config.js << EOF
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
};
EOF

# Crear test de ejemplo
mkdir -p src/__tests__
cat > src/__tests__/api.test.ts << EOF
import request from 'supertest';
import app from '../server';

describe('API Endpoints', () => {
  it('GET /api/health should return 200', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
  });

  it('GET /api/bonds should return array', async () => {
    const response = await request(app).get('/api/bonds');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});
EOF

# Ejecutar tests
npm test
```

### Frontend Tests

```bash
cd frontend

# Instalar testing library
npm install --save-dev @testing-library/react @testing-library/jest-dom vitest

# Crear test de ejemplo
mkdir -p src/__tests__
cat > src/__tests__/App.test.tsx << EOF
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from '../App';

describe('App', () => {
  it('renders dashboard title', () => {
    render(<App />);
    expect(screen.getByText(/Mercado ARG/i)).toBeInTheDocument();
  });
});
EOF

# Ejecutar tests
npm run test
```

## Despliegue en Producción

### Opción 1: Despliegue Manual (VPS)

#### 1. Preparar el Servidor

```bash
# En tu VPS (Ubuntu/Debian)
ssh user@your-server.com

# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Instalar PM2 (process manager)
sudo npm install -g pm2

# Instalar Nginx
sudo apt install -y nginx
```

#### 2. Configurar Backend

```bash
# En tu servidor
cd /var/www
sudo mkdir financial-dashboard
sudo chown $USER:$USER financial-dashboard
cd financial-dashboard

# Clonar repositorio
git clone https://github.com/tu-usuario/financial-dashboard.git .

# Configurar backend
cd backend
npm install
npm run build

# Crear archivo .env de producción
cat > .env << EOF
PORT=3001
NODE_ENV=production
CACHE_TTL=30
ALLOWED_ORIGINS=https://tu-dominio.com
EOF

# Iniciar con PM2
pm2 start dist/server.js --name financial-api
pm2 save
pm2 startup
```

#### 3. Configurar Frontend

```bash
cd ../frontend
npm install
npm run build

# El build estará en frontend/dist/
```

#### 4. Configurar Nginx

```bash
sudo nano /etc/nginx/sites-available/financial-dashboard

# Pegar esta configuración:
server {
    listen 80;
    server_name tu-dominio.com;

    # Frontend
    location / {
        root /var/www/financial-dashboard/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Activar sitio
sudo ln -s /etc/nginx/sites-available/financial-dashboard /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 5. Configurar SSL (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d tu-dominio.com
```

### Opción 2: Despliegue con Docker

#### 1. Crear Dockerfile para Backend

```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .
RUN npm run build

EXPOSE 3001

CMD ["node", "dist/server.js"]
```

#### 2. Crear Dockerfile para Frontend

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### 3. Crear docker-compose.yml

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - PORT=3001
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped

  redis:
    image: redis:alpine
    ports:
      - "6379:6379"
    restart: unless-stopped
```

#### 4. Desplegar

```bash
# Construir y levantar contenedores
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener
docker-compose down
```

### Opción 3: Despliegue en Plataformas Cloud

#### Vercel (Frontend)

```bash
# Instalar Vercel CLI
npm install -g vercel

# En la carpeta frontend
cd frontend
vercel

# Seguir las instrucciones
```

#### Railway/Render (Backend)

```bash
# 1. Crear cuenta en Railway.app o Render.com
# 2. Conectar repositorio de GitHub
# 3. Configurar variables de entorno
# 4. Deploy automático en cada push
```

#### Netlify (Frontend alternativo)

```bash
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## Monitoreo y Mantenimiento

### 1. Logging

```typescript
// backend/src/utils/logger.ts
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

export default logger;
```

### 2. Health Checks

```bash
# Script de monitoreo simple
#!/bin/bash
# monitor.sh

URL="https://tu-dominio.com/api/health"
EXPECTED="OK"

response=$(curl -s $URL | jq -r '.status')

if [ "$response" != "$EXPECTED" ]; then
  echo "❌ Health check failed!"
  # Enviar alerta (email, Slack, etc.)
  curl -X POST https://hooks.slack.com/services/YOUR/WEBHOOK/URL \
    -H 'Content-Type: application/json' \
    -d '{"text":"🚨 API Health Check Failed!"}'
else
  echo "✅ Health check passed"
fi
```

### 3. Cron Jobs

```bash
# Agregar a crontab
crontab -e

# Ejecutar health check cada 5 minutos
*/5 * * * * /path/to/monitor.sh

# Limpiar logs antiguos cada día
0 0 * * * find /var/log/financial-dashboard -mtime +7 -delete
```

### 4. Backup

```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/financial-dashboard"

# Crear directorio de backup
mkdir -p $BACKUP_DIR

# Backup del código
tar -czf $BACKUP_DIR/code_$DATE.tar.gz /var/www/financial-dashboard

# Backup de configuración
cp /etc/nginx/sites-available/financial-dashboard $BACKUP_DIR/nginx_$DATE.conf

# Backup de PM2
pm2 save
cp ~/.pm2/dump.pm2 $BACKUP_DIR/pm2_$DATE.dump

echo "Backup completed: $BACKUP_DIR"
```

### 5. Métricas con Prometheus

```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'financial-dashboard'
    static_configs:
      - targets: ['localhost:3001']
```

### 6. Alertas

```yaml
# alertmanager.yml
route:
  receiver: 'slack'

receivers:
  - name: 'slack'
    slack_configs:
      - api_url: 'YOUR_SLACK_WEBHOOK'
        channel: '#alerts'
        title: 'Financial Dashboard Alert'
```

## Troubleshooting

### Problema: Backend no inicia

```bash
# Verificar puerto ocupado
sudo lsof -i :3001

# Verificar logs
pm2 logs financial-api

# Reiniciar servicio
pm2 restart financial-api
```

### Problema: CORS errors

```typescript
// Verificar configuración de CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(','),
  credentials: true
}));
```

### Problema: Cache no funciona

```bash
# Verificar Redis (si se usa)
redis-cli ping

# Limpiar cache
redis-cli FLUSHALL
```

## Checklist de Despliegue

- [ ] Variables de entorno configuradas
- [ ] SSL/HTTPS habilitado
- [ ] Firewall configurado (solo puertos necesarios)
- [ ] PM2 configurado para auto-restart
- [ ] Nginx configurado correctamente
- [ ] Logs rotación configurada
- [ ] Backups automatizados
- [ ] Monitoreo activo
- [ ] Alertas configuradas
- [ ] Documentación actualizada

## Recursos Adicionales

- [PM2 Documentation](https://pm2.keymetrics.io/docs/)
- [Nginx Configuration](https://nginx.org/en/docs/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Let's Encrypt](https://letsencrypt.org/getting-started/)

---

**Última actualización**: 2024-04-17
