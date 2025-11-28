# Guía de Desarrollo - Cerro Pangalillo

## Estructura del Proyecto

```
cerro-pangalillo/
├── backend/                 # API NestJS
│   ├── src/
│   │   ├── biodiversidad/   # Módulo de biodiversidad e iNaturalist
│   │   ├── microclimas/     # Módulo de datos medioambientales
│   │   ├── visitas/         # Sistema de Gestión de Visitas (SGV)
│   │   ├── contenido/       # CMS para contenido educativo
│   │   ├── rutas/           # Sistema de rutas georreferenciadas
│   │   ├── common/          # Utilidades compartidas
│   │   ├── config/          # Configuración
│   │   ├── app.module.ts    # Módulo raíz
│   │   └── main.ts          # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
├── frontend/                # Aplicación React
│   ├── src/
│   │   ├── components/      # Componentes reutilizables
│   │   ├── pages/           # Páginas/vistas
│   │   ├── services/        # Servicios API
│   │   ├── hooks/           # Custom hooks
│   │   ├── types/           # TypeScript types
│   │   ├── utils/           # Utilidades
│   │   ├── App.tsx          # Componente principal
│   │   └── main.tsx         # Entry point
│   ├── package.json
│   ├── vite.config.ts
│   └── .env
├── database/                # Scripts SQL
│   ├── init.sql             # Inicialización
│   └── README.md
├── docs/                    # Documentación
│   ├── DEPLOYMENT.md
│   └── DEVELOPMENT.md
├── package.json             # Raíz del monorepo
└── README.md
```

## Stack Tecnológico

### Backend
- **Framework**: NestJS 10
- **Lenguaje**: TypeScript
- **Base de datos**: PostgreSQL 14+ con PostGIS
- **ORM**: TypeORM
- **Validación**: class-validator, class-transformer
- **Documentación**: Swagger/OpenAPI
- **Cron Jobs**: @nestjs/schedule
- **HTTP Client**: Axios (para iNaturalist API)

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Lenguaje**: TypeScript
- **Routing**: React Router 6
- **Estilos**: TailwindCSS
- **Mapas**: Leaflet, React Leaflet
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **HTTP Client**: Axios

### Herramientas de Desarrollo
- ESLint
- Prettier
- TypeScript
- Git

## Convenciones de Código

### Backend (NestJS)

#### Estructura de Módulos

Cada módulo debe tener:
```
nombre-modulo/
├── entities/           # Entidades TypeORM
├── dto/               # Data Transfer Objects
├── nombre-modulo.module.ts
├── nombre-modulo.controller.ts
├── nombre-modulo.service.ts
└── nombre-modulo.service.spec.ts (tests)
```

#### Naming Conventions

```typescript
// Entidades: PascalCase + Entity suffix
export class BiodiversidadEntity { }

// DTOs: PascalCase + Dto suffix
export class CreateMicroclimaDto { }

// Services: PascalCase + Service suffix
export class VisitasService { }

// Controllers: PascalCase + Controller suffix
export class ContenidoController { }

// Enums: PascalCase
export enum EstadoVisita { }
```

#### Decoradores de Swagger

Todos los endpoints deben documentarse:

```typescript
@ApiTags('biodiversidad')
@Controller('biodiversidad')
export class BiodiversidadController {
  @Get()
  @ApiOperation({ summary: 'Obtener todas las observaciones' })
  @ApiQuery({ name: 'limit', required: false })
  async findAll() { }
}
```

### Frontend (React)

#### Estructura de Componentes

```typescript
// Componente funcional con TypeScript
interface Props {
  title: string;
  data: any[];
}

export default function ComponentName({ title, data }: Props) {
  return (
    <div>
      {/* JSX */}
    </div>
  )
}
```

#### Naming Conventions

- Componentes: PascalCase
- Funciones: camelCase
- Constantes: UPPER_SNAKE_CASE
- Archivos de componentes: PascalCase.tsx
- Archivos de servicios: camelCase.ts

### Git Workflow

#### Branch Strategy

- `main` - Producción
- `develop` - Desarrollo
- `feature/nombre` - Features
- `fix/nombre` - Bug fixes
- `hotfix/nombre` - Hotfixes urgentes

#### Commit Messages

Formato: `tipo(scope): descripción`

Tipos:
- `feat`: Nueva funcionalidad
- `fix`: Bug fix
- `docs`: Documentación
- `style`: Formato, estilos
- `refactor`: Refactorización
- `test`: Tests
- `chore`: Mantenimiento

Ejemplos:
```bash
feat(biodiversidad): agregar filtro por calidad
fix(visitas): corregir validación de teléfono
docs(readme): actualizar guía de instalación
```

## Agregar Nuevo Módulo Backend

### 1. Generar módulo con NestJS CLI

```bash
cd backend
nest generate module nombre-modulo
nest generate controller nombre-modulo
nest generate service nombre-modulo
```

### 2. Crear entidad

```typescript
// src/nombre-modulo/entities/nombre.entity.ts
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('nombre_tabla')
export class NombreEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  campo: string;
}
```

### 3. Crear DTOs

```typescript
// src/nombre-modulo/dto/create-nombre.dto.ts
import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateNombreDto {
  @ApiProperty()
  @IsString()
  campo: string;
}
```

### 4. Implementar servicio

```typescript
// src/nombre-modulo/nombre-modulo.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class NombreModuloService {
  constructor(
    @InjectRepository(NombreEntity)
    private repository: Repository<NombreEntity>,
  ) {}

  async findAll() {
    return this.repository.find();
  }
}
```

### 5. Implementar controlador

```typescript
// src/nombre-modulo/nombre-modulo.controller.ts
import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('nombre-modulo')
@Controller('nombre-modulo')
export class NombreModuloController {
  constructor(private service: NombreModuloService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }
}
```

### 6. Registrar en App Module

```typescript
// src/app.module.ts
@Module({
  imports: [
    // ...
    NombreModuloModule,
  ],
})
export class AppModule {}
```

## Trabajar con PostGIS

### Crear Campo Geográfico

```typescript
@Column({
  type: 'geography',
  spatialFeatureType: 'Point',
  srid: 4326,
  nullable: true,
})
location: string;
```

### Insertar Datos Geográficos

```typescript
const entity = repository.create({
  latitude: -33.4489,
  longitude: -70.6693,
  location: `SRID=4326;POINT(-70.6693 -33.4489)`,
});
```

### Consultas Espaciales

```typescript
// Buscar puntos dentro de un radio
const query = `
  SELECT *
  FROM tabla
  WHERE ST_DWithin(
    location::geography,
    ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
    $3
  )
`;

await repository.query(query, [lng, lat, radiusMeters]);
```

## Testing

### Backend - Unit Tests

```typescript
// nombre-modulo.service.spec.ts
describe('NombreModuloService', () => {
  let service: NombreModuloService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [NombreModuloService],
    }).compile();

    service = module.get<NombreModuloService>(NombreModuloService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

### Ejecutar Tests

```bash
# Backend
cd backend
npm run test
npm run test:watch
npm run test:cov

# Frontend
cd frontend
npm run test
```

## Debugging

### Backend - VS Code

```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug NestJS",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "start:debug"],
      "console": "integratedTerminal",
      "restart": true,
      "port": 9229,
      "cwd": "${workspaceFolder}/backend"
    }
  ]
}
```

### Frontend - Browser DevTools

```typescript
// Agregar breakpoints en el código
debugger;

// Console logs
console.log('Debug:', data);
```

## Variables de Entorno

### Backend (.env)

Nunca commitear el archivo `.env`. Usar `.env.example` como plantilla.

```env
# Desarrollo
NODE_ENV=development

# Producción
NODE_ENV=production
```

### Frontend (.env)

```env
# Desarrollo
VITE_API_URL=http://localhost:3000/api/v1

# Producción
VITE_API_URL=https://api.cerropangalillo.cl/api/v1
```

## Mejores Prácticas

### Seguridad

1. Nunca exponer credenciales en el código
2. Usar variables de entorno
3. Validar TODOS los inputs
4. Implementar rate limiting
5. Usar HTTPS en producción
6. Sanitizar datos antes de guardar
7. Implementar CORS correctamente

### Performance

1. Usar índices en BD para campos frecuentemente consultados
2. Implementar paginación en endpoints con muchos datos
3. Usar lazy loading en frontend
4. Optimizar imágenes
5. Implementar caching cuando sea apropiado

### Code Quality

1. Escribir tests
2. Documentar código complejo
3. Usar TypeScript estrictamente
4. Seguir principios SOLID
5. Code review antes de merge
6. Usar linters y formatters

## Recursos Útiles

- [NestJS Docs](https://docs.nestjs.com/)
- [React Docs](https://react.dev/)
- [TypeORM Docs](https://typeorm.io/)
- [PostGIS Docs](https://postgis.net/documentation/)
- [iNaturalist API](https://api.inaturalist.org/v1/docs/)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
