# Base de Datos Cerro Pangalillo

## Configuración con Supabase

### 1. Crear Proyecto en Supabase

1. Ir a [supabase.com](https://supabase.com)
2. Crear nuevo proyecto
3. Guardar las credenciales de conexión

### 2. Habilitar PostGIS

En el SQL Editor de Supabase, ejecutar:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;
```

### 3. Ejecutar Script de Inicialización

Copiar el contenido de `init.sql` y ejecutarlo en el SQL Editor de Supabase.

## Estructura de Tablas

### biodiversidad
- Almacena observaciones de iNaturalist
- Incluye datos geoespaciales (PostGIS Point)
- Sincronización automática diaria

### microclimas
- Datos medioambientales de sensores
- Ingesta manual y automática
- Soporte para series temporales

### registro_visitas
- Sistema de Gestión de Visitas (SGV)
- Cumplimiento GDPR con auto-eliminación
- Datos personales separados de analytics

### contenido
- CMS para historias, cuentos y programas educativos
- Sistema de publicación y versiones
- Soporte multimedial

### rutas
- Rutas georreferenciadas con PostGIS LineString
- Información de dificultad y duración
- Relación con puntos de interés

### puntos_interes
- Puntos de interés en las rutas
- Diferentes tipos (miradores, flora, fauna, etc.)
- Geolocalización con PostGIS

## Índices Espaciales

Todas las tablas con datos geográficos tienen índices GIST para consultas espaciales eficientes:

```sql
-- Búsqueda de puntos cercanos
SELECT * FROM biodiversidad
WHERE ST_DWithin(
  location::geography,
  ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography,
  1000  -- metros
);
```

## Backup y Mantenimiento

### Backup Automático
Supabase realiza backups automáticos diarios.

### Limpieza GDPR
El sistema ejecuta un cron job diario que anonimiza datos personales vencidos.

## Variables de Entorno

```env
DB_HOST=db.your-project.supabase.co
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your-password
DB_NAME=postgres
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key
```
