import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMicroclimaDto {
  @ApiProperty()
  @IsString()
  sensorId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sensorName?: string;

  @ApiProperty()
  @IsNumber()
  latitude: number;

  @ApiProperty()
  @IsNumber()
  longitude: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  elevation?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  humidity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  pressure?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  windSpeed?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  windDirection?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  rainfall?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  soilMoisture?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  soilTemperature?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  lightIntensity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  uvIndex?: number;

  @ApiProperty()
  @IsDateString()
  recordedAt: Date;

  @ApiPropertyOptional()
  @IsOptional()
  metadata?: any;
}
