# Resumen del Proyecto Cerro Pangalillo

## Visión General

Plataforma web completa para promover el valor medioambiental, cultural, social, histórico y científico del Cerro Pangalillo mediante tecnología moderna, datos científicos y experiencia de usuario optimizada.

## Objetivos Principales

1. **Preservación del Conocimiento**: Documentar y compartir la biodiversidad, historia y cultura del cerro
2. **Seguridad**: Sistema de registro de visitas para emergencias
3. **Educación**: Contenido educativo accesible sobre medioambiente
4. **Ciencia Ciudadana**: Integración con iNaturalist para datos de biodiversidad
5. **Marketing Inteligente**: Analytics para entender y promover el turismo sostenible

## Módulos Implementados

### Módulo I: Núcleo Científico/Datos 🔬

#### A. Biodiversidad (iNaturalist)
- **Funcionalidad**: Sincronización automática diaria con iNaturalist API
- **Tecnología**: Cron job en NestJS, PostgreSQL + PostGIS
- **Endpoints**:
  - `GET /api/v1/biodiversidad` - Listar observaciones
  - `GET /api/v1/biodiversidad/stats` - Estadísticas
  - `GET /api/v1/biodiversidad/nearby` - Búsqueda geoespacial
  - `POST /api/v1/biodiversidad/sync` - Sincronización manual

#### B. Microclimas
- **Funcionalidad**: Ingesta manual/automática de datos medioambientales
- **Datos**: Temperatura, humedad, presión, viento, lluvia, etc.
- **Endpoints**:
  - `POST /api/v1/microclimas` - Crear registro
  - `POST /api/v1/microclimas/bulk` - Carga masiva
  - `GET /api/v1/microclimas/sensors` - Lista de sensores
  - `GET /api/v1/microclimas/stats` - Estadísticas
  - `GET /api/v1/microclimas/sensor/:id/timeseries` - Series temporales

### Módulo II: Experiencia Digital y Tracking 📈

#### A. CMS de Contenido
- **Tipos de Contenido**:
  - Historias del cerro
  - Cuentos y leyendas
  - Programas educativos
  - Artículos científicos
  - Noticias
- **Features**:
  - Sistema de publicación
  - Contenido destacado
  - Contador de vistas
  - Multimedial (imágenes, tags, categorías)
- **Endpoints**:
  - `GET /api/v1/contenido` - Listar contenido
  - `GET /api/v1/contenido/destacados` - Destacados
  - `GET /api/v1/contenido/slug/:slug` - Por slug
  - `POST /api/v1/contenido` - Crear (protegido)
  - `PATCH /api/v1/contenido/:id/publish` - Publicar

#### B. Analytics y Tracking
- **Implementado**: Estructura de datos anónimos en SGV
- **Próximamente**: Google Analytics, custom events

### Módulo III: Sistema de Gestión de Visitas (SGV) 🛂

El módulo más crítico del proyecto. Cumple dos funciones:

#### A. Seguridad y Emergencias
- **Datos Personales**: Nombre, teléfono, contacto de emergencia
- **Ubicación**: Punto de entrada/salida con PostGIS
- **Estados**: En curso, Finalizada, Emergencia
- **Dashboard**: Vista de visitantes activos en tiempo real

#### B. Inteligencia de Datos (Anónima)
- **Datos Demográficos**: Rango edad, género, ciudad/país origen
- **Métricas**: Duración promedio, flujo de visitantes, perfiles
- **Cumplimiento**: GDPR - eliminación automática después de 30 días

#### Endpoints Principales
1. `POST /api/v1/visitas/registro` - Registro de entrada
2. `POST /api/v1/visitas/:id/salida` - Registro de salida
3. `GET /api/v1/visitas/seguridad` - Dashboard de emergencia (protegido)
4. `GET /api/v1/visitas/estadisticas` - Analytics anónimos
5. `PATCH /api/v1/visitas/:id/emergencia` - Marcar emergencia

#### Seguridad y Legalidad
- ✅ Consentimiento explícito de datos
- ✅ Separación de datos personales vs. analytics
- ✅ Auto-eliminación GDPR (30 días)
- ✅ Cron job de anonimización automática
- ⚠️ Falta: Encriptación de datos sensibles en producción

### Módulo IV: Rutas y Georreferenciación 🗺️

#### A. Rutas
- **Características**:
  - Trazado con PostGIS LineString
  - Dificultad (fácil, moderada, difícil, muy difícil)
  - Distancia, duración, elevación
  - Puntos GPS del trazado
  - Información multimedia
- **Endpoints**:
  - `GET /api/v1/rutas` - Listar rutas
  - `GET /api/v1/rutas/:slug` - Detalle de ruta
  - `GET /api/v1/rutas/stats` - Estadísticas
  - `POST /api/v1/rutas` - Crear ruta (protegido)

#### B. Puntos de Interés (POI)
- **Tipos**: Mirador, flora, fauna, geológico, histórico, cultural, refugio, agua, peligro, información
- **Geolocalización**: PostGIS Point
- **Relación**: Asociados a rutas específicas
- **Endpoint**:
  - `GET /api/v1/rutas/poi/nearby` - POIs cercanos (búsqueda geoespacial)
  - `POST /api/v1/rutas/:id/poi` - Agregar POI a ruta

## Arquitectura Técnica

### Stack Completo

**Backend**: NestJS + TypeScript + TypeORM
**Frontend**: React + TypeScript + Vite + TailwindCSS
**Base de Datos**: PostgreSQL 14+ con PostGIS
**Hosting**: Supabase (BD), Vercel (Frontend), Railway/Heroku (Backend)

### Características Técnicas Destacadas

1. **PostGIS**: Consultas geoespaciales avanzadas
   - Búsqueda de puntos cercanos (ST_DWithin)
   - Rutas georreferenciadas (LineString)
   - Índices GIST para performance

2. **Cron Jobs Automáticos**:
   - Sincronización iNaturalist (diaria, medianoche)
   - Limpieza GDPR (diaria, medianoche)

3. **API RESTful Documentada**:
   - Swagger/OpenAPI en `/api/docs`
   - Validación automática con class-validator
   - DTOs para type safety

4. **Frontend Moderno**:
   - React Query para state management
   - React Router para navegación
   - Leaflet para mapas
   - TailwindCSS para estilos

## Base de Datos

### Tablas Principales

1. **biodiversidad**: 14 columnas + índices geoespaciales
2. **microclimas**: 23 columnas con series temporales
3. **registro_visitas**: 24 columnas con GDPR compliance
4. **contenido**: 17 columnas con CMS features
5. **rutas**: 16 columnas + PostGIS LineString
6. **puntos_interes**: 13 columnas con relación a rutas

### Triggers Automáticos
- `updated_at` en todas las tablas

### Índices
- Índices GIST para todas las columnas geográficas
- Índices B-tree para búsquedas frecuentes
- Índices únicos para slugs y IDs externos

## Estado Actual

### ✅ Completado

- [x] Estructura completa del proyecto (monorepo)
- [x] Backend NestJS con 5 módulos funcionales
- [x] Base de datos PostgreSQL + PostGIS
- [x] Scripts SQL de inicialización
- [x] Frontend React con Vite
- [x] Sistema de rutas y navegación
- [x] Servicios API para comunicación frontend-backend
- [x] Documentación de desarrollo
- [x] Documentación de despliegue
- [x] Configuración de entornos (.env)
- [x] Cumplimiento GDPR básico

### ⚠️ Pendiente para MVP

- [ ] Autenticación y autorización (JWT)
- [ ] Encriptación de datos sensibles
- [ ] Componentes de UI completos (mapas, gráficos)
- [ ] Integración real con iNaturalist (place_id)
- [ ] Tests automatizados
- [ ] CI/CD pipeline
- [ ] Despliegue en producción

### 🚀 Mejoras Futuras

- [ ] PWA (Progressive Web App)
- [ ] Aplicación móvil (React Native)
- [ ] Gamificación (badges, logros)
- [ ] Juegos educativos interactivos
- [ ] Sistema de QR codes para POIs
- [ ] Realidad Aumentada (AR)
- [ ] Integración con redes sociales
- [ ] Sistema de reportes avanzados
- [ ] Dashboard de admin completo
- [ ] Multilingual (i18n)

## Métricas de Código

### Backend
- **Archivos TypeScript**: ~30
- **Módulos**: 5
- **Endpoints**: ~40
- **Entidades**: 6
- **Líneas de código**: ~3,000

### Frontend
- **Componentes**: 6
- **Páginas**: 4
- **Servicios**: 1
- **Líneas de código**: ~1,000

### Base de Datos
- **Tablas**: 6
- **Tipos ENUM**: 6
- **Índices**: ~15
- **Triggers**: 6

## Costos Estimados (Producción)

### Supabase (Base de Datos)
- **Free Tier**: 0 USD/mes
  - 500 MB database
  - 1 GB bandwidth
  - 2 GB file storage

### Vercel (Frontend)
- **Free Tier**: 0 USD/mes
  - 100 GB bandwidth
  - Serverless functions

### Railway (Backend)
- **Hobby Plan**: 5 USD/mes
  - 512 MB RAM
  - 1 GB disk

### Total Inicial: ~5 USD/mes
### Escalable a: ~50 USD/mes (con tráfico medio)

## Próximos Pasos Recomendados

1. **Configurar Supabase**
   - Crear proyecto
   - Ejecutar init.sql
   - Copiar credenciales

2. **Obtener iNaturalist place_id**
   - Definir área geográfica del cerro
   - Crear proyecto en iNaturalist

3. **Instalar Dependencias**
   ```bash
   cd backend && npm install
   cd frontend && npm install
   ```

4. **Configurar .env**
   - Backend: Copiar .env.example y completar
   - Frontend: Copiar .env.example y completar

5. **Desarrollo Local**
   ```bash
   # Terminal 1
   cd backend && npm run start:dev

   # Terminal 2
   cd frontend && npm run dev
   ```

6. **Implementar Autenticación**
   - Instalar @nestjs/passport
   - Crear módulo de auth
   - Proteger endpoints sensibles

7. **Completar UI**
   - Mapas interactivos con Leaflet
   - Gráficos con Recharts
   - Formularios con validación

8. **Testing**
   - Unit tests backend
   - Integration tests
   - E2E tests frontend

9. **Deploy**
   - Backend a Railway
   - Frontend a Vercel
   - Configurar dominio

10. **Monitoreo**
    - Sentry para errores
    - Google Analytics
    - Logs en producción

## Contacto y Soporte

Para preguntas sobre el proyecto:
- Email: [configurar]
- GitHub: [configurar]
- Documentación: Ver carpeta `/docs`
