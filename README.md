# 🌳 Proyecto Cerro Pangalillo

Plataforma web completa para promover el valor medioambiental, cultural, social, histórico y científico del Cerro Pangalillo mediante tecnología moderna y datos científicos.

## 📋 Descripción

Plataforma web integral (React/NestJS) que combina ciencia ciudadana, gestión de visitantes, contenido educativo y georreferenciación para crear una experiencia digital completa del Cerro Pangalillo.

### Características Principales

- 🔬 **Biodiversidad**: Sincronización automática con iNaturalist para documentar flora y fauna
- 🌡️ **Microclimas**: Sistema de ingesta y visualización de datos medioambientales
- 🛂 **Gestión de Visitas (SGV)**: Registro de visitantes con seguridad y cumplimiento GDPR
- 📚 **CMS Educativo**: Contenido sobre historia, cultura y programas educativos
- 🗺️ **Rutas Georreferenciadas**: Sistema de senderos con PostGIS y puntos de interés
- 📈 **Analytics**: Inteligencia de datos para marketing y toma de decisiones

## 🏗️ Arquitectura Técnica

### Stack Tecnológico

**Backend**
- NestJS 10 (TypeScript)
- TypeORM
- PostgreSQL 14+ con PostGIS
- Swagger/OpenAPI
- Cron Jobs para automatización

**Frontend**
- React 18 (TypeScript)
- Vite
- TailwindCSS
- React Router 6
- TanStack Query
- Leaflet para mapas

**Base de Datos**
- PostgreSQL con extensión PostGIS
- Supabase (recomendado)
- 6 tablas principales
- Consultas geoespaciales avanzadas

**Integraciones**
- iNaturalist API
- Google Analytics (opcional)

### Estructura del Proyecto

```
cerro-pangalillo/
├── backend/                 # API NestJS
│   ├── src/
│   │   ├── biodiversidad/   # Módulo iNaturalist
│   │   ├── microclimas/     # Datos medioambientales
│   │   ├── visitas/         # Sistema SGV
│   │   ├── contenido/       # CMS
│   │   └── rutas/           # Rutas georreferenciadas
│   ├── package.json
│   └── .env.example
├── frontend/                # React App
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── .env.example
├── database/                # Scripts SQL
│   ├── init.sql
│   └── README.md
├── docs/                    # Documentación
│   ├── PROJECT_SUMMARY.md   # Resumen completo
│   ├── DEVELOPMENT.md       # Guía de desarrollo
│   └── DEPLOYMENT.md        # Guía de despliegue
├── package.json             # Monorepo raíz
└── README.md
```

## 📦 Módulos del Sistema

### Módulo I: Núcleo Científico/Datos 🔬

**Biodiversidad (iNaturalist)**
- Sincronización automática diaria
- Consultas geoespaciales (búsqueda por proximidad)
- Estadísticas de especies y observaciones
- API: `GET /api/v1/biodiversidad/*`

**Microclimas**
- Ingesta manual y automática de datos
- Series temporales de sensores
- Métricas: temperatura, humedad, presión, viento, lluvia, etc.
- API: `POST /api/v1/microclimas/*`

### Módulo II: Experiencia Digital 📈

**CMS de Contenido**
- Historias, cuentos, programas educativos, artículos
- Sistema de publicación y destacados
- Contador de vistas
- API: `GET /api/v1/contenido/*`

**Analytics**
- Datos anónimos para marketing
- Métricas de visitantes (edad, género, origen)
- Duración de visitas y flujos

### Módulo III: Gestión de Visitas (SGV) 🛂

**El módulo más crítico del proyecto**

Funcionalidades:
1. **Seguridad**: Registro de entrada/salida con datos de emergencia
2. **Dashboard**: Vista en tiempo real de visitantes en el cerro
3. **Analytics**: Datos demográficos anónimos
4. **GDPR**: Auto-eliminación de datos personales (30 días)

Endpoints clave:
- `POST /api/v1/visitas/registro` - Registrar entrada
- `POST /api/v1/visitas/:id/salida` - Registrar salida
- `GET /api/v1/visitas/seguridad` - Dashboard de emergencia
- `GET /api/v1/visitas/estadisticas` - Analytics anónimos

### Módulo IV: Rutas y Georreferenciación 🗺️

**Rutas**
- Trazados con PostGIS LineString
- Información: dificultad, distancia, duración, elevación
- Puntos GPS del recorrido
- API: `GET /api/v1/rutas/*`

**Puntos de Interés (POI)**
- 10 tipos: mirador, flora, fauna, geológico, histórico, etc.
- Geolocalización precisa con PostGIS
- Búsqueda por proximidad
- API: `GET /api/v1/rutas/poi/nearby`

## 🚀 Inicio Rápido

### Prerrequisitos

```bash
- Node.js >= 18
- PostgreSQL >= 14 con PostGIS
- Cuenta en Supabase (recomendado)
- API de iNaturalist (opcional)
```

### Instalación en 5 Pasos

#### 1. Clonar repositorio

```bash
git clone <tu-repositorio>
cd cerro-pangalillo
```

#### 2. Configurar Base de Datos

```bash
# Opción A: Supabase (recomendado)
# 1. Crear proyecto en supabase.com
# 2. Habilitar PostGIS en SQL Editor:
#    CREATE EXTENSION postgis;
# 3. Ejecutar database/init.sql

# Opción B: PostgreSQL local
createdb cerro_pangalillo
psql cerro_pangalillo < database/init.sql
```

#### 3. Configurar Backend

```bash
cd backend
npm install
cp .env.example .env
# Editar .env con tus credenciales
npm run start:dev
```

**Backend disponible en**: `http://localhost:3000`
**Swagger docs en**: `http://localhost:3000/api/docs`

#### 4. Configurar Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Editar VITE_API_URL si es necesario
npm run dev
```

**Frontend disponible en**: `http://localhost:5173`

#### 5. Configurar iNaturalist (Opcional)

1. Ir a [iNaturalist](https://www.inaturalist.org/)
2. Crear proyecto para el Cerro Pangalillo
3. Obtener `place_id` del área geográfica
4. Agregar al `.env` del backend

### Comandos Útiles

```bash
# Desarrollo completo (desde raíz)
npm run dev

# Solo backend
cd backend && npm run start:dev

# Solo frontend
cd frontend && npm run dev

# Build para producción
npm run build

# Tests
cd backend && npm run test
```

## 📚 Documentación Completa

| Documento | Descripción |
|-----------|-------------|
| [PROJECT_SUMMARY.md](docs/PROJECT_SUMMARY.md) | Resumen completo del proyecto, objetivos y estado |
| [DEVELOPMENT.md](docs/DEVELOPMENT.md) | Guía de desarrollo, convenciones y mejores prácticas |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | Guía de despliegue en producción |
| [database/README.md](database/README.md) | Documentación de la base de datos |

## 🗺️ Endpoints API Principales

### Biodiversidad
- `GET /api/v1/biodiversidad` - Listar observaciones
- `GET /api/v1/biodiversidad/stats` - Estadísticas
- `GET /api/v1/biodiversidad/nearby?lat=X&lng=Y` - Buscar cercanos
- `POST /api/v1/biodiversidad/sync` - Sincronizar con iNaturalist

### Visitas (SGV)
- `POST /api/v1/visitas/registro` - Registrar entrada
- `POST /api/v1/visitas/:id/salida` - Registrar salida
- `GET /api/v1/visitas/seguridad` - Dashboard de emergencia
- `GET /api/v1/visitas/estadisticas` - Analytics

### Contenido
- `GET /api/v1/contenido` - Listar contenido
- `GET /api/v1/contenido/destacados` - Destacados
- `GET /api/v1/contenido/slug/:slug` - Por slug

### Rutas
- `GET /api/v1/rutas` - Listar rutas
- `GET /api/v1/rutas/:slug` - Detalle de ruta
- `GET /api/v1/rutas/poi/nearby?lat=X&lng=Y` - POIs cercanos

Ver documentación completa en: `http://localhost:3000/api/docs`

## 💾 Base de Datos

### Tablas Principales

1. **biodiversidad** - Observaciones de iNaturalist
2. **microclimas** - Datos medioambientales de sensores
3. **registro_visitas** - Sistema de gestión de visitas (SGV)
4. **contenido** - CMS para contenido educativo
5. **rutas** - Rutas georreferenciadas
6. **puntos_interes** - Puntos de interés en rutas

### Características PostGIS

- Índices GIST para búsquedas geoespaciales
- Consultas ST_DWithin para búsquedas por proximidad
- LineString para trazados de rutas
- Point para ubicaciones precisas

## 🔐 Seguridad y Privacidad

- ✅ Validación de inputs con class-validator
- ✅ CORS configurado
- ✅ Variables de entorno para secretos
- ✅ GDPR: Auto-eliminación de datos personales (30 días)
- ✅ Separación de datos personales vs. analytics
- ⚠️ Pendiente: Autenticación JWT
- ⚠️ Pendiente: Encriptación de datos sensibles

## 📊 Estado del Proyecto

### ✅ Completado (MVP Funcional)

- [x] Backend completo con 5 módulos
- [x] Frontend con navegación y páginas base
- [x] Base de datos con PostGIS
- [x] Sistema de visitas con GDPR
- [x] Integración con iNaturalist
- [x] API REST documentada (Swagger)
- [x] Cron jobs automáticos
- [x] Documentación completa

### 🚧 En Desarrollo

- [ ] Autenticación y autorización
- [ ] Componentes de UI completos (mapas, gráficos)
- [ ] Tests automatizados
- [ ] Despliegue en producción

### 🎯 Roadmap Futuro

- [ ] PWA (Progressive Web App)
- [ ] App móvil (React Native)
- [ ] Gamificación y juegos educativos
- [ ] Sistema de QR codes
- [ ] Realidad Aumentada (AR)
- [ ] Multilingual (i18n)

## 💰 Costos Estimados

### Desarrollo Local
**Gratis** - Todo puede ejecutarse localmente

### Producción Básica (~5 USD/mes)
- Supabase Free Tier: 0 USD
- Vercel Free Tier: 0 USD
- Railway Hobby: 5 USD

### Producción Escalable (~50 USD/mes)
- Supabase Pro: 25 USD
- Vercel Pro: 20 USD
- Railway: 10 USD

## 🤝 Contribución

### Reportar Issues
Usar GitHub Issues para reportar bugs o sugerir features

### Pull Requests
1. Fork del repositorio
2. Crear branch: `git checkout -b feature/nueva-funcionalidad`
3. Commit: `git commit -m 'feat: agregar nueva funcionalidad'`
4. Push: `git push origin feature/nueva-funcionalidad`
5. Crear Pull Request

### Convenciones de Código
Ver [DEVELOPMENT.md](docs/DEVELOPMENT.md) para guías completas

## 📞 Soporte

Para preguntas o soporte:
- 📧 Email: [configurar]
- 📖 Docs: Ver carpeta `/docs`
- 🐛 Issues: GitHub Issues

## 📄 Licencia

Pendiente de definir

---

**Desarrollado con ❤️ para promover la conservación del Cerro Pangalillo**
