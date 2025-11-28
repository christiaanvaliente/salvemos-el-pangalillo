import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { RutasService } from './rutas.service';
import { DificultadRuta } from './entities/ruta.entity';

@ApiTags('rutas')
@Controller('rutas')
export class RutasController {
  constructor(private readonly rutasService: RutasService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las rutas' })
  @ApiQuery({ name: 'dificultad', enum: DificultadRuta, required: false })
  @ApiQuery({ name: 'habilitada', type: Boolean, required: false })
  async findAll(
    @Query('dificultad') dificultad?: DificultadRuta,
    @Query('habilitada') habilitada?: boolean,
  ) {
    return this.rutasService.findAll({ dificultad, habilitada });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Obtener estadísticas de rutas' })
  async getStats() {
    return this.rutasService.getStats();
  }

  @Get('poi/nearby')
  @ApiOperation({ summary: 'Buscar puntos de interés cercanos' })
  @ApiQuery({ name: 'lat', required: true, type: Number })
  @ApiQuery({ name: 'lng', required: true, type: Number })
  @ApiQuery({ name: 'radius', required: false, type: Number })
  async getPOINearby(
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('radius') radius?: number,
  ) {
    return this.rutasService.getPuntosInteresNearby(
      Number(lat),
      Number(lng),
      radius ? Number(radius) : 0.5,
    );
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Obtener ruta por slug' })
  async findBySlug(@Param('slug') slug: string) {
    return this.rutasService.findBySlug(slug);
  }

  @Post()
  @ApiOperation({ summary: 'Crear nueva ruta' })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async create(@Body() data: any) {
    return this.rutasService.createRuta(data);
  }

  @Post(':id/poi')
  @ApiOperation({ summary: 'Agregar punto de interés a una ruta' })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async addPOI(@Param('id') id: string, @Body() data: any) {
    return this.rutasService.addPuntoInteres(id, data);
  }
}
