# 🚀 Inicio Rápido - Cerro Pangalillo

## ✅ Configuración Completada

Tu proyecto ya está configurado con las credenciales de Supabase:

```
✓ Base de datos: PostgreSQL + PostGIS (Supabase)
✓ Backend: NestJS
✓ Frontend: React + Vite
✓ Archivos .env creados
```

## 📋 Pasos para Iniciar (5 minutos)

### 1️⃣ Completar Configuración de Supabase

**IMPORTANTE**: Necesitas las API keys de Supabase

1. Abre: `SETUP_SUPABASE.md` (tiene instrucciones detalladas)
2. Ve a: https://supabase.com/dashboard/project/rktsbfgqtxmnyhoydyvk/settings/api
3. Copia las claves `anon public` y `service_role`
4. Actualiza `backend/.env`:
   ```env
   SUPABASE_KEY=tu_anon_key
   SUPABASE_SERVICE_KEY=tu_service_role_key
   ```

### 2️⃣ Inicializar Base de Datos

1. Ve al SQL Editor de Supabase:
   https://supabase.com/dashboard/project/rktsbfgqtxmnyhoydyvk/sql

2. Ejecuta estos comandos uno por uno:

   ```sql
   CREATE EXTENSION IF NOT EXISTS postgis;
   CREATE EXTENSION IF NOT EXISTS postgis_topology;
   ```

3. Copia TODO el contenido de `database/init.sql` y ejecútalo

### 3️⃣ Instalar Dependencias

```bash
# Backend
cd backend
npm install

# Frontend (en otra terminal)
cd frontend
npm install
```

### 4️⃣ Probar Conexión a Base de Datos

```bash
cd backend
npm run test:db
```

Deberías ver:
```
✅ Conexión exitosa!
✅ PostGIS instalado
✅ 6 tablas encontradas
```

Si hay errores, consulta `SETUP_SUPABASE.md`

### 5️⃣ Iniciar el Proyecto

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```

Espera a ver:
```
Aplicación corriendo en: http://localhost:3000
Documentación Swagger en: http://localhost:3000/api/docs
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Espera a ver:
```
VITE ready in X ms
Local: http://localhost:5173
```

## 🎉 ¡Listo!

Ahora puedes acceder a:

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api/v1
- **Documentación Swagger**: http://localhost:3000/api/docs

## 🧪 Probar la API

### Opción 1: Swagger UI
Ve a http://localhost:3000/api/docs y prueba los endpoints

### Opción 2: cURL

```bash
# Obtener estadísticas de biodiversidad
curl http://localhost:3000/api/v1/biodiversidad/stats

# Obtener contenido
curl http://localhost:3000/api/v1/contenido

# Obtener rutas
curl http://localhost:3000/api/v1/rutas
```

## 📚 Próximos Pasos

1. **Configurar iNaturalist** (opcional):
   - Obtén un `place_id` de tu área
   - Actualiza `backend/.env`
   - Ver: `docs/DEVELOPMENT.md`

2. **Agregar contenido de prueba**:
   - Usa Swagger o Postman
   - POST a `/api/v1/contenido`

3. **Explorar el código**:
   - Backend: `backend/src/`
   - Frontend: `frontend/src/`
   - Documentación: `docs/`

## 🐛 Solución de Problemas

### Backend no inicia

```bash
# Verificar que las dependencias estén instaladas
cd backend
npm install

# Verificar el .env
cat .env

# Ver logs de error
npm run start:dev
```

### Frontend no conecta con Backend

```bash
# Verificar que el backend esté corriendo
curl http://localhost:3000/api/v1/biodiversidad/stats

# Verificar el .env del frontend
cd frontend
cat .env
# Debe contener: VITE_API_URL=http://localhost:3000/api/v1
```

### Error de conexión a base de datos

```bash
# Ejecutar prueba de conexión
cd backend
npm run test:db

# Si falla, revisar SETUP_SUPABASE.md
```

## 📖 Documentación

| Archivo | Descripción |
|---------|-------------|
| `SETUP_SUPABASE.md` | Guía detallada de configuración de Supabase |
| `docs/PROJECT_SUMMARY.md` | Resumen completo del proyecto |
| `docs/DEVELOPMENT.md` | Guía de desarrollo |
| `docs/DEPLOYMENT.md` | Guía de despliegue |
| `README.md` | Documentación principal |

## 🆘 ¿Necesitas Ayuda?

1. Revisa `SETUP_SUPABASE.md` - tiene soluciones a problemas comunes
2. Revisa los logs del backend - te dirán exactamente qué falla
3. Revisa la consola del navegador (F12) - muestra errores del frontend

## ✅ Checklist

- [ ] API keys configuradas en `backend/.env`
- [ ] PostGIS habilitado en Supabase
- [ ] Script `database/init.sql` ejecutado
- [ ] Dependencias instaladas (backend y frontend)
- [ ] Test de conexión exitoso (`npm run test:db`)
- [ ] Backend corriendo en puerto 3000
- [ ] Frontend corriendo en puerto 5173
- [ ] Swagger docs accesible

---

**¡Feliz desarrollo!** 🌳
