import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiQuery } from '@nestjs/swagger';
import { VisitasService } from './visitas.service';
import { CreateVisitaDto } from './dto/create-visita.dto';
import { FinalizarVisitaDto } from './dto/finalizar-visita.dto';

@ApiTags('visitas')
@Controller('visitas')
export class VisitasController {
  constructor(private readonly visitasService: VisitasService) {}

  // ========== ENDPOINT 1: Registro de Entrada ==========
  @Post('registro')
  @ApiOperation({
    summary: 'Registrar entrada de visitante',
    description:
      'Endpoint para registrar la llegada de un visitante. Retorna un ID único para el registro de salida.',
  })
  @ApiBody({ type: CreateVisitaDto })
  async registrarEntrada(@Body() createDto: CreateVisitaDto) {
    return this.visitasService.registrarEntrada(createDto);
  }

  // ========== ENDPOINT 2: Registro de Salida ==========
  @Post(':id/salida')
  @ApiOperation({
    summary: 'Registrar salida de visitante',
    description: 'Endpoint para registrar cuando un visitante sale del cerro.',
  })
  @ApiBody({ type: FinalizarVisitaDto, required: false })
  async registrarSalida(
    @Param('id') id: string,
    @Body() finalizarDto?: FinalizarVisitaDto,
  ) {
    return this.visitasService.registrarSalida(id, finalizarDto);
  }

  // ========== ENDPOINT 3: Dashboard de Emergencia/Seguridad ==========
  @Get('seguridad')
  @ApiOperation({
    summary: 'Dashboard de seguridad - Visitantes activos',
    description:
      'Endpoint PROTEGIDO que muestra todos los visitantes actualmente en el cerro para casos de emergencia.',
  })
  // @UseGuards(AuthGuard, RolesGuard) // TODO: Implementar autenticación
  async getDashboardSeguridad() {
    const visitasActivas = await this.visitasService.getVisitasActivas();

    return {
      total: visitasActivas.length,
      visitantes: visitasActivas.map((v) => ({
        id: v.id,
        nombreCompleto: v.nombreCompleto,
        telefonoEmergencia: v.telefonoEmergencia,
        contactoEmergencia: v.contactoEmergencia,
        fechaEntrada: v.fechaEntrada,
        numeroVisitantes: v.numeroVisitantes,
        puntoEntrada: v.puntoEntrada,
      })),
    };
  }

  // ========== EMERGENCIA ==========
  @Patch(':id/emergencia')
  @ApiOperation({ summary: 'Marcar visita como emergencia' })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async marcarEmergencia(@Param('id') id: string) {
    return this.visitasService.marcarEmergencia(id);
  }

  // ========== ESTADÍSTICAS (DATOS ANÓNIMOS) ==========
  @Get('estadisticas')
  @ApiOperation({
    summary: 'Obtener estadísticas de visitas (datos anónimos)',
    description:
      'Retorna datos agregados sin información personal para análisis de marketing.',
  })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async getEstadisticas(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.visitasService.getEstadisticasVisitas(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  // ========== OBTENER VISITA POR ID ==========
  @Get(':id')
  @ApiOperation({ summary: 'Obtener información de una visita' })
  async getVisita(@Param('id') id: string) {
    return this.visitasService.getVisitaPorId(id);
  }

  // ========== DATOS ANÓNIMOS PARA ANALYTICS ==========
  @Get('analytics/datos-anonimos')
  @ApiOperation({
    summary: 'Obtener datos anónimos para analytics',
    description:
      'Endpoint público que retorna solo datos agregados sin información personal.',
  })
  async getDatosAnonimos() {
    return this.visitasService.getDatosAnonimos();
  }
}
