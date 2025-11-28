# Guía de Despliegue - Cerro Pangalillo

## Requisitos Previos

- Node.js >= 18
- PostgreSQL >= 14 con PostGIS
- Cuenta de Supabase (recomendado)
- Cuenta de iNaturalist (opcional, para API)

## 1. Configuración de la Base de Datos

### Opción A: Supabase (Recomendado)

1. Crear cuenta en [supabase.com](https://supabase.com)
2. Crear nuevo proyecto
3. En SQL Editor, ejecutar:
   ```sql
   CREATE EXTENSION IF NOT EXISTS postgis;
   CREATE EXTENSION IF NOT EXISTS postgis_topology;
   ```
4. Ejecutar el script `database/init.sql`
5. Guardar credenciales de conexión

### Opción B: PostgreSQL Local

```bash
# Instalar PostgreSQL y PostGIS
sudo apt-get install postgresql-14 postgresql-14-postgis-3

# Crear base de datos
createdb cerro_pangalillo

# Habilitar PostGIS
psql cerro_pangalillo -c "CREATE EXTENSION postgis;"

# Ejecutar script de inicialización
psql cerro_pangalillo < database/init.sql
```

## 2. Configuración del Backend

```bash
cd backend

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp .env.example .env

# Editar .env con tus credenciales
nano .env
```

### Variables de Entorno del Backend

```env
PORT=3000
NODE_ENV=development

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

# Database
DB_HOST=db.your-project.supabase.co
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your-password
DB_NAME=postgres

# iNaturalist
INATURALIST_API_URL=https://api.inaturalist.org/v1
INATURALIST_PLACE_ID=your-place-id
INATURALIST_PROJECT_ID=your-project-id

# CRON
CRON_BIODIVERSITY_SCHEDULE=0 0 * * *

# Security
JWT_SECRET=your-secret-key-here
BCRYPT_ROUNDS=10

# CORS
CORS_ORIGIN=http://localhost:5173
```

### Iniciar Backend

```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

El backend estará disponible en `http://localhost:3000`
Swagger docs en `http://localhost:3000/api/docs`

## 3. Configuración del Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp .env.example .env

# Editar .env
nano .env
```

### Variables de Entorno del Frontend

```env
VITE_API_URL=http://localhost:3000/api/v1
```

### Iniciar Frontend

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview de producción
npm run preview
```

El frontend estará disponible en `http://localhost:5173`

## 4. Configuración de iNaturalist

1. Ir a [iNaturalist](https://www.inaturalist.org/)
2. Crear proyecto para el Cerro Pangalillo
3. Definir área geográfica (place_id)
4. Copiar `place_id` y `project_id` al `.env` del backend

## 5. Despliegue en Producción

### Backend - Opciones

#### Opción A: Heroku

```bash
# Instalar Heroku CLI
npm install -g heroku

# Login
heroku login

# Crear app
heroku create cerro-pangalillo-api

# Configurar variables de entorno
heroku config:set NODE_ENV=production
heroku config:set SUPABASE_URL=...
# ... (configurar todas las variables)

# Deploy
git subtree push --prefix backend heroku main
```

#### Opción B: Railway

1. Conectar repositorio en [railway.app](https://railway.app)
2. Configurar variables de entorno
3. Deploy automático desde GitHub

#### Opción C: VPS (DigitalOcean, AWS, etc.)

```bash
# En el servidor
git clone <tu-repositorio>
cd cerro-pangalillo/backend

# Instalar dependencias
npm install

# Build
npm run build

# Usar PM2 para proceso
npm install -g pm2
pm2 start dist/main.js --name cerro-pangalillo-api

# Configurar Nginx como reverse proxy
```

### Frontend - Opciones

#### Opción A: Vercel (Recomendado)

```bash
# Instalar Vercel CLI
npm install -g vercel

cd frontend

# Deploy
vercel

# Configurar variables de entorno en dashboard
```

#### Opción B: Netlify

```bash
# Build
npm run build

# Drag & drop carpeta dist/ en netlify.com
# O configurar deploy automático desde GitHub
```

#### Opción C: Hosting Estático

```bash
# Build
npm run build

# Subir contenido de dist/ a:
# - AWS S3 + CloudFront
# - GitHub Pages
# - Firebase Hosting
```

## 6. Configuración de HTTPS

### Con Nginx (VPS)

```nginx
server {
    listen 80;
    server_name api.cerropangalillo.cl;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Instalar Certbot para SSL
sudo apt-get install certbot python3-certbot-nginx

# Obtener certificado
sudo certbot --nginx -d api.cerropangalillo.cl
```

## 7. Monitoreo y Logs

### PM2 (Backend)

```bash
# Ver logs
pm2 logs cerro-pangalillo-api

# Monitoreo
pm2 monit

# Reiniciar
pm2 restart cerro-pangalillo-api
```

### Sentry (Opcional)

Agregar Sentry para monitoreo de errores:

```bash
npm install @sentry/node
```

## 8. Backup y Mantenimiento

### Backup de Base de Datos

```bash
# Supabase hace backups automáticos
# Para backup manual:
pg_dump -h db.your-project.supabase.co -U postgres -d postgres > backup.sql
```

### Cron Jobs

El sistema ejecuta automáticamente:
- Sincronización de biodiversidad (diaria, medianoche)
- Limpieza GDPR de datos expirados (diaria, medianoche)

## 9. Troubleshooting

### Backend no inicia

```bash
# Verificar variables de entorno
cat .env

# Verificar conexión a BD
psql -h <DB_HOST> -U <DB_USER> -d <DB_NAME>

# Ver logs
npm run start:dev
```

### Frontend no conecta con API

```bash
# Verificar CORS en backend
# Verificar VITE_API_URL en frontend/.env
# Abrir DevTools > Network para ver errores
```

### PostGIS no funciona

```sql
-- Verificar extensión
SELECT PostGIS_version();

-- Si no existe, crear:
CREATE EXTENSION postgis;
```

## 10. Mejoras Futuras

- [ ] Implementar autenticación JWT
- [ ] Agregar rate limiting
- [ ] Implementar cache con Redis
- [ ] Agregar tests automatizados
- [ ] CI/CD con GitHub Actions
- [ ] Monitoreo con Grafana
- [ ] CDN para imágenes
