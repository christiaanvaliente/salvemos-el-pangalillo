import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VisitasController } from './visitas.controller';
import { VisitasService } from './visitas.service';
import { VisitaEntity } from './entities/visita.entity';

@Module({
  imports: [TypeOrmModule.forFeature([VisitaEntity])],
  controllers: [VisitasController],
  providers: [VisitasService],
  exports: [VisitasService],
})
export class VisitasModule {}
