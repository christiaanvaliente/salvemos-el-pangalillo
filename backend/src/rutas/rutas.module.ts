import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RutasController } from './rutas.controller';
import { RutasService } from './rutas.service';
import { RutaEntity } from './entities/ruta.entity';
import { PuntoInteresEntity } from './entities/punto-interes.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RutaEntity, PuntoInteresEntity])],
  controllers: [RutasController],
  providers: [RutasService],
  exports: [RutasService],
})
export class RutasModule {}
