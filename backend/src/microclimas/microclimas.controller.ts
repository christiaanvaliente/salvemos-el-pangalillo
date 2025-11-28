import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiBody } from '@nestjs/swagger';
import { MicroclimasService } from './microclimas.service';
import { CreateMicroclimaDto } from './dto/create-microclima.dto';

@ApiTags('microclimas')
@Controller('microclimas')
export class MicroclimasController {
  constructor(private readonly microclimasService: MicroclimasService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo registro de microclima' })
  @ApiBody({ type: CreateMicroclimaDto })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async create(@Body() createDto: CreateMicroclimaDto) {
    return this.microclimasService.create(createDto);
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Crear múltiples registros de microclima' })
  @ApiBody({ type: [CreateMicroclimaDto] })
  // @UseGuards(AuthGuard) // TODO: Add authentication
  async createBulk(@Body() data: CreateMicroclimaDto[]) {
    return this.microclimasService.createBulk(data);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los registros de microclima' })
  @ApiQuery({ name: 'sensorId', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('sensorId') sensorId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('limit') limit?: number,
  ) {
    return this.microclimasService.findAll({
      sensorId,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      limit,
    });
  }

  @Get('sensors')
  @ApiOperation({ summary: 'Obtener lista de sensores' })
  async getSensors() {
    return this.microclimasService.getSensors();
  }

  @Get('stats')
  @ApiOperation({ summary: 'Obtener estadísticas de microclima' })
  @ApiQuery({ name: 'sensorId', required: false })
  async getStats(@Query('sensorId') sensorId?: string) {
    return this.microclimasService.getStats(sensorId);
  }

  @Get('sensor/:sensorId/latest')
  @ApiOperation({ summary: 'Obtener último registro de un sensor' })
  async getLatest(@Param('sensorId') sensorId: string) {
    return this.microclimasService.getLatestBySensor(sensorId);
  }

  @Get('sensor/:sensorId/timeseries')
  @ApiOperation({ summary: 'Obtener serie temporal de un sensor' })
  @ApiQuery({ name: 'hours', required: false, type: Number })
  async getTimeSeries(
    @Param('sensorId') sensorId: string,
    @Query('hours') hours?: number,
  ) {
    return this.microclimasService.getTimeSeries(
      sensorId,
      hours ? Number(hours) : 24,
    );
  }
}
