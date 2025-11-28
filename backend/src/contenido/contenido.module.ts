import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContenidoController } from './contenido.controller';
import { ContenidoService } from './contenido.service';
import { ContenidoEntity } from './entities/contenido.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ContenidoEntity])],
  controllers: [ContenidoController],
  providers: [ContenidoService],
  exports: [ContenidoService],
})
export class ContenidoModule {}
