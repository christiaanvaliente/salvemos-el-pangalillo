import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MicroclimasController } from './microclimas.controller';
import { MicroclimasService } from './microclimas.service';
import { MicroclimaEntity } from './entities/microclima.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MicroclimaEntity])],
  controllers: [MicroclimasController],
  providers: [MicroclimasService],
  exports: [MicroclimasService],
})
export class MiroclimasModule {}
