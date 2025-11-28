import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  IsBoolean,
  IsInt,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TipoContenido, EstadoContenido } from '../entities/contenido.entity';

export class CreateContenidoDto {
  @ApiProperty({ enum: TipoContenido })
  @IsEnum(TipoContenido)
  tipo: TipoContenido;

  @ApiProperty()
  @IsString()
  slug: string;

  @ApiProperty()
  @IsString()
  titulo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resumen?: string;

  @ApiProperty()
  @IsString()
  contenido: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imagenPortada?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  imagenes?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  autor?: string;

  @ApiPropertyOptional({ enum: EstadoContenido })
  @IsOptional()
  @IsEnum(EstadoContenido)
  estado?: EstadoContenido;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  tags?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  categorias?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  orden?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  destacado?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  metadata?: any;
}
