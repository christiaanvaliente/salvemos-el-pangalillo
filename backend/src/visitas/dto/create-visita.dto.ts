import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsNumber,
  IsBoolean,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RangoEdad, Genero } from '../entities/visita.entity';

export class CreateVisitaDto {
  @ApiProperty({ description: 'Nombre completo del visitante' })
  @IsString()
  nombreCompleto: string;

  @ApiPropertyOptional({ description: 'Email del visitante' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: 'Teléfono de emergencia' })
  @IsString()
  telefonoEmergencia: string;

  @ApiPropertyOptional({ description: 'Contacto de emergencia' })
  @IsOptional()
  @IsString()
  contactoEmergencia?: string;

  @ApiPropertyOptional({ enum: RangoEdad })
  @IsOptional()
  @IsEnum(RangoEdad)
  rangoEdad?: RangoEdad;

  @ApiPropertyOptional({ enum: Genero })
  @IsOptional()
  @IsEnum(Genero)
  genero?: Genero;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ciudadOrigen?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paisOrigen?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  numeroVisitantes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  motivoVisita?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitudEntrada?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitudEntrada?: number;

  @ApiProperty({ default: true })
  @IsBoolean()
  consienteDatos: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  consienteMarketing?: boolean;

  @ApiProperty({ default: true })
  @IsBoolean()
  aceptaTerminos: boolean;
}
