import {
  Controller,
  Get,
  Query,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { BiodiversidadService } from './biodiversidad.service';

@ApiTags('biodiversidad')
@Controller('biodiversidad')
export class BiodiversidadController {
  constructor(private readonly biodiversidadService: BiodiversidadService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las observaciones de biodiversidad' })
  @ApiQuery({ name: 'iconicTaxon', required: false })
  @ApiQuery({ name: 'qualityGrade', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'scientificName', required: false })
  @ApiQuery({ name: 'commonName', required: false })
  @ApiQuery({ name: 'estadoConservacion', required: false })
  @ApiQuery({ name: 'tipoOrigen', required: false })
  async findAll(
    @Query('iconicTaxon') iconicTaxon?: string,
    @Query('qualityGrade') qualityGrade?: string,
    @Query('limit') limit?: number,
    @Query('scientificName') scientificName?: string,
    @Query('commonName') commonName?: string,
    @Query('estadoConservacion') estadoConservacion?: string,
    @Query('tipoOrigen') tipoOrigen?: string,
  ) {
    return this.biodiversidadService.findAll({
      iconicTaxon,
      qualityGrade,
      limit,
      scientificName,
      commonName,
      estadoConservacion,
      tipoOrigen,
    });
  }

  @Get('unique-species')
  @ApiOperation({ summary: 'Obtener especies únicas (una por especie)' })
  @ApiQuery({ name: 'iconicTaxon', required: false })
  @ApiQuery({ name: 'scientificName', required: false })
  @ApiQuery({ name: 'commonName', required: false })
  @ApiQuery({ name: 'estadoConservacion', required: false })
  @ApiQuery({ name: 'tipoOrigen', required: false })
  async getUniqueSpecies(
    @Query('iconicTaxon') iconicTaxon?: string,
    @Query('scientificName') scientificName?: string,
    @Query('commonName') commonName?: string,
    @Query('estadoConservacion') estadoConservacion?: string,
    @Query('tipoOrigen') tipoOrigen?: string,
  ) {
    return this.biodiversidadService.getUniqueSpecies({
      iconicTaxon,
      scientificName,
      commonName,
      estadoConservacion,
      tipoOrigen,
    });
  }

  @Get('hierarchy')
  @ApiOperation({ summary: 'Obtener jerarquía de biodiversidad (Reinos)' })
  async getHierarchy() {
    return this.biodiversidadService.getHierarchy();
  }

  @Get('hierarchy/:reino')
  @ApiOperation({ summary: 'Obtener especies de un reino específico' })
  async getClasesByReino(@Param('reino') reino: string) {
    return this.biodiversidadService.getClasesByReino(reino);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Obtener estadísticas de biodiversidad' })
  async getStats() {
    return this.biodiversidadService.getStats();
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Buscar observaciones cercanas a una ubicación' })
  @ApiQuery({ name: 'lat', required: true, type: Number })
  @ApiQuery({ name: 'lng', required: true, type: Number })
  @ApiQuery({ name: 'radius', required: false, type: Number })
  async findNearby(
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('radius') radius?: number,
  ) {
    return this.biodiversidadService.findNearby(
      Number(lat),
      Number(lng),
      radius ? Number(radius) : 1,
    );
  }

  @Post('sync')
  @ApiOperation({ summary: 'Forzar sincronización manual con iNaturalist' })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async syncNow() {
    await this.biodiversidadService.syncBiodiversityData();
    return { message: 'Sincronización iniciada' };
  }

  @Post('clean-fake-data')
  @ApiOperation({ summary: 'Limpiar datos falsos de seed' })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async cleanFakeData() {
    const deleted = await this.biodiversidadService.cleanFakeData();
    return { message: `${deleted} registros falsos eliminados` };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una observación por ID' })
  async findOne(@Param('id') id: string) {
    return this.biodiversidadService.findById(id);
  }
}
