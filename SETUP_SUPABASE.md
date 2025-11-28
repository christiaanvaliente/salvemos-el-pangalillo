# Configuración de Supabase - Guía Rápida

## ✅ Credenciales Configuradas

Tu archivo `.env` ya está configurado con las credenciales de tu base de datos Supabase.

### Conexión de Base de Datos
- **Host**: aws-0-us-west-2.pooler.supabase.com
- **Port**: 6543 (Pooler)
- **User**: postgres.rktsbfgqtxmnyhoydyvk
- **Password**: vZT8mn4dK7mR3cR4
- **Database**: postgres

## 🔑 Falta Configurar las API Keys de Supabase

Para completar la configuración, necesitas obtener las API keys de Supabase:

### 1. Ir a tu Dashboard de Supabase
Visita: https://supabase.com/dashboard/project/rktsbfgqtxmnyhoydyvk/settings/api

### 2. Copiar las siguientes claves:

#### a) `anon` / `public` key
Esta es tu clave pública (puedes usarla en el frontend)
```
Ejemplo: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### b) `service_role` key (SECRET)
Esta es tu clave secreta (SOLO para backend, NUNCA exponerla)
```
Ejemplo: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Actualizar el archivo `.env`

Edita el archivo `backend/.env` y reemplaza:

```env
SUPABASE_KEY=tu_anon_key_aqui
SUPABASE_SERVICE_KEY=tu_service_role_key_aqui
```

## 📋 Pasos para Inicializar la Base de Datos

### 1. Habilitar PostGIS en Supabase

Ve al **SQL Editor** en tu dashboard de Supabase:
https://supabase.com/dashboard/project/rktsbfgqtxmnyhoydyvk/sql

Ejecuta:
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;
```

### 2. Ejecutar el Script de Inicialización

En el mismo SQL Editor, copia y pega TODO el contenido del archivo:
```
database/init.sql
```

Y haz clic en "Run" o presiona `Ctrl + Enter`

Esto creará:
- ✅ 6 tablas principales (biodiversidad, microclimas, registro_visitas, contenido, rutas, puntos_interes)
- ✅ Todos los índices espaciales (PostGIS)
- ✅ Triggers automáticos para updated_at
- ✅ Tipos ENUM necesarios

## 🚀 Verificar la Instalación

### 1. Verificar tablas creadas

En Supabase, ve a: **Table Editor**
https://supabase.com/dashboard/project/rktsbfgqtxmnyhoydyvk/editor

Deberías ver las siguientes tablas:
- biodiversidad
- microclimas
- registro_visitas
- contenido
- rutas
- puntos_interes

### 2. Verificar PostGIS

En SQL Editor, ejecuta:
```sql
SELECT PostGIS_version();
```

Deberías ver algo como: `3.3 USE_GEOS=1 USE_PROJ=1...`

## 🧪 Probar la Conexión

### Opción 1: Desde tu aplicación

```bash
cd backend
npm install
npm run start:dev
```

Si ves en la consola:
```
Aplicación corriendo en: http://localhost:3000
Documentación Swagger en: http://localhost:3000/api/docs
```

¡La conexión funciona! 🎉

### Opción 2: Probar con psql

```bash
psql "postgresql://postgres.rktsbfgqtxmnyhoydyvk:vZT8mn4dK7mR3cR4@aws-0-us-west-2.pooler.supabase.com:6543/postgres"
```

## 🔍 Encontrar las API Keys

Si no encuentras las claves, sigue estos pasos:

1. Ve a: https://supabase.com/dashboard
2. Selecciona tu proyecto: **rktsbfgqtxmnyhoydyvk**
3. En el menú lateral, ve a: **Settings** (Configuración)
4. Haz clic en: **API**
5. Verás dos secciones:
   - **Project API keys** → Aquí están las claves
   - **anon public** → Esta es SUPABASE_KEY
   - **service_role** → Esta es SUPABASE_SERVICE_KEY (tiene un candado 🔒)

## ⚠️ Notas Importantes

### Seguridad

1. **NUNCA** compartas la `service_role` key
2. **NUNCA** expongas la `service_role` key en el frontend
3. El archivo `.env` está en `.gitignore` - no se subirá a Git
4. La `anon` key es segura para usar en el frontend

### Connection Pooler vs Direct Connection

Estás usando el **Pooler** (puerto 6543), que es perfecto para:
- ✅ Múltiples conexiones simultáneas
- ✅ Mejor rendimiento en producción
- ✅ Compatible con IPv4

Si necesitas conexión directa (no recomendado):
- Puerto: 5432
- Host: db.rktsbfgqtxmnyhoydyvk.supabase.co

### Límites del Free Tier

- 500 MB de base de datos
- 1 GB de ancho de banda
- 2 GB de almacenamiento de archivos

Para más, consulta: https://supabase.com/pricing

## 🐛 Solución de Problemas

### Error: "Connection timed out"
- Verifica que estés usando el puerto correcto: **6543**
- Verifica que tu firewall permita conexiones salientes

### Error: "password authentication failed"
- Verifica que la contraseña sea: `vZT8mn4dK7mR3cR4`
- Verifica que no haya espacios extra en el `.env`

### Error: "SSL connection required"
- Ya está configurado en `app.module.ts` con `ssl: { rejectUnauthorized: false }`
- No requiere acción adicional

### Error: "PostGIS not found"
- Asegúrate de haber ejecutado: `CREATE EXTENSION postgis;`
- Ve a Supabase Dashboard → Database → Extensions
- Busca "postgis" y actívalo si no está activado

## ✅ Checklist de Configuración

- [x] Credenciales de BD configuradas en `backend/.env`
- [ ] API keys de Supabase configuradas en `backend/.env`
- [ ] PostGIS habilitado en Supabase
- [ ] Script `database/init.sql` ejecutado
- [ ] Tablas verificadas en Table Editor
- [ ] Dependencias instaladas: `cd backend && npm install`
- [ ] Aplicación iniciada: `npm run start:dev`
- [ ] Swagger docs accesible: http://localhost:3000/api/docs

## 📞 Soporte

Si tienes problemas:
1. Revisa los logs de la aplicación
2. Revisa los logs de Supabase: https://supabase.com/dashboard/project/rktsbfgqtxmnyhoydyvk/logs/explorer
3. Consulta la documentación de Supabase: https://supabase.com/docs

---

**Una vez completados estos pasos, tu proyecto estará 100% conectado a Supabase y listo para usar!** 🚀
