import { IsOptional, IsNumber } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FinalizarVisitaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitudSalida?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitudSalida?: number;
}
