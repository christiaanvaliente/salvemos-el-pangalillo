import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { BiodiversidadModule } from './biodiversidad/biodiversidad.module';
import { MiroclimasModule } from './microclimas/microclimas.module';
import { VisitasModule } from './visitas/visitas.module';
import { ContenidoModule } from './contenido/contenido.module';
import { RutasModule } from './rutas/rutas.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV === 'development',
      ssl: {
        rejectUnauthorized: false, // Necesario para Supabase
      },
      extra: {
        max: 10, // Pool size máximo
        idleTimeoutMillis: 30000,
      },
    }),

    // Scheduling for cron jobs
    ScheduleModule.forRoot(),

    // Feature modules
    BiodiversidadModule,
    MiroclimasModule,
    VisitasModule,
    ContenidoModule,
    RutasModule,
  ],
})
export class AppModule {}
