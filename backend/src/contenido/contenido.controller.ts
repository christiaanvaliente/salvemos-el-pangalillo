import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiBody } from '@nestjs/swagger';
import { ContenidoService } from './contenido.service';
import { CreateContenidoDto } from './dto/create-contenido.dto';
import { TipoContenido, EstadoContenido } from './entities/contenido.entity';

@ApiTags('contenido')
@Controller('contenido')
export class ContenidoController {
  constructor(private readonly contenidoService: ContenidoService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo contenido' })
  @ApiBody({ type: CreateContenidoDto })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async create(@Body() createDto: CreateContenidoDto) {
    return this.contenidoService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todo el contenido' })
  @ApiQuery({ name: 'tipo', enum: TipoContenido, required: false })
  @ApiQuery({ name: 'estado', enum: EstadoContenido, required: false })
  @ApiQuery({ name: 'destacado', type: Boolean, required: false })
  async findAll(
    @Query('tipo') tipo?: TipoContenido,
    @Query('estado') estado?: EstadoContenido,
    @Query('destacado') destacado?: boolean,
  ) {
    return this.contenidoService.findAll({ tipo, estado, destacado });
  }

  @Get('destacados')
  @ApiOperation({ summary: 'Obtener contenido destacado' })
  async getDestacados() {
    return this.contenidoService.getDestacados();
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Obtener contenido por slug' })
  async findBySlug(@Param('slug') slug: string) {
    return this.contenidoService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener contenido por ID' })
  async findById(@Param('id') id: string) {
    return this.contenidoService.findById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar contenido' })
  @ApiBody({ type: CreateContenidoDto })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async update(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateContenidoDto>,
  ) {
    return this.contenidoService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar contenido' })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async delete(@Param('id') id: string) {
    await this.contenidoService.delete(id);
    return { message: 'Contenido eliminado exitosamente' };
  }

  @Patch(':id/publish')
  @ApiOperation({ summary: 'Publicar contenido' })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async publish(@Param('id') id: string) {
    return this.contenidoService.publish(id);
  }
}
