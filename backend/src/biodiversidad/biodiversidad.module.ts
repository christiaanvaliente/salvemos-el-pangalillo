import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BiodiversidadController } from './biodiversidad.controller';
import { BiodiversidadService } from './biodiversidad.service';
import { INaturalistService } from './inaturalist.service';
import { BiodiversidadEntity } from './entities/biodiversidad.entity';
import { EstadoConservacionEntity } from './entities/estado-conservacion.entity';
import { OrigenEspecieEntity } from './entities/origen-especie.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BiodiversidadEntity,
      EstadoConservacionEntity,
      OrigenEspecieEntity,
    ]),
  ],
  controllers: [BiodiversidadController],
  providers: [BiodiversidadService, INaturalistService],
  exports: [BiodiversidadService],
})
export class BiodiversidadModule {}
