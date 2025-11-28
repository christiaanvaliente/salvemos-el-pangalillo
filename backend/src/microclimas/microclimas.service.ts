import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { MicroclimaEntity } from './entities/microclima.entity';
import { CreateMicroclimaDto } from './dto/create-microclima.dto';

@Injectable()
export class MicroclimasService {
  private readonly logger = new Logger(MicroclimasService.name);

  constructor(
    @InjectRepository(MicroclimaEntity)
    private microclimaRepository: Repository<MicroclimaEntity>,
  ) {}

  async create(createDto: CreateMicroclimaDto): Promise<MicroclimaEntity> {
    // Crear el registro sin el campo location (se calcula mediante trigger)
    const microclima = this.microclimaRepository.create({
      ...createDto,
      dataSource: 'manual',
    });

    const saved = await this.microclimaRepository.save(microclima);

    // Actualizar el campo location mediante query raw
    await this.microclimaRepository.query(
      `UPDATE microclimas SET location = ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography WHERE id = $3`,
      [createDto.longitude, createDto.latitude, saved.id],
    );

    return saved;
  }

  async createBulk(data: CreateMicroclimaDto[]): Promise<MicroclimaEntity[]> {
    this.logger.log(`Creando ${data.length} registros de microclima`);

    const microclimas = data.map((item) =>
      this.microclimaRepository.create({
        ...item,
        dataSource: 'bulk',
      }),
    );

    const saved = await this.microclimaRepository.save(microclimas);

    // Actualizar locations mediante query raw para cada registro
    for (const item of saved) {
      const original = data.find((d) => d.sensorId === item.sensorId);
      if (original) {
        await this.microclimaRepository.query(
          `UPDATE microclimas SET location = ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography WHERE id = $3`,
          [original.longitude, original.latitude, item.id],
        );
      }
    }

    return saved;
  }

  async findAll(filters?: {
    sensorId?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }) {
    const query = this.microclimaRepository.createQueryBuilder('mc');

    if (filters?.sensorId) {
      query.where('mc.sensor_id = :sensorId', { sensorId: filters.sensorId });
    }

    if (filters?.startDate && filters?.endDate) {
      query.andWhere('mc.recorded_at BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    query.orderBy('mc.recorded_at', 'DESC');

    if (filters?.limit) {
      query.limit(filters.limit);
    }

    return query.getMany();
  }

  async getLatestBySensor(sensorId: string) {
    return this.microclimaRepository.findOne({
      where: { sensorId },
      order: { recordedAt: 'DESC' },
    });
  }

  async getStats(sensorId?: string) {
    const query = this.microclimaRepository.createQueryBuilder('mc');

    if (sensorId) {
      query.where('mc.sensor_id = :sensorId', { sensorId });
    }

    const stats = await query
      .select('AVG(mc.temperature)', 'avgTemperature')
      .addSelect('MIN(mc.temperature)', 'minTemperature')
      .addSelect('MAX(mc.temperature)', 'maxTemperature')
      .addSelect('AVG(mc.humidity)', 'avgHumidity')
      .addSelect('AVG(mc.rainfall)', 'avgRainfall')
      .addSelect('COUNT(*)', 'totalRecords')
      .getRawOne();

    return {
      avgTemperature: parseFloat(stats.avgTemperature || 0).toFixed(2),
      minTemperature: parseFloat(stats.minTemperature || 0).toFixed(2),
      maxTemperature: parseFloat(stats.maxTemperature || 0).toFixed(2),
      avgHumidity: parseFloat(stats.avgHumidity || 0).toFixed(2),
      avgRainfall: parseFloat(stats.avgRainfall || 0).toFixed(2),
      totalRecords: parseInt(stats.totalRecords),
    };
  }

  async getSensors() {
    const sensors = await this.microclimaRepository
      .createQueryBuilder('mc')
      .select('mc.sensor_id', 'sensorId')
      .addSelect('mc.sensor_name', 'sensorName')
      .addSelect('COUNT(*)', 'recordCount')
      .addSelect('MAX(mc.recorded_at)', 'lastRecord')
      .groupBy('mc.sensor_id')
      .addGroupBy('mc.sensor_name')
      .getRawMany();

    return sensors;
  }

  async getTimeSeries(sensorId: string, hours: number = 24) {
    const startDate = new Date();
    startDate.setHours(startDate.getHours() - hours);

    return this.microclimaRepository
      .createQueryBuilder('mc')
      .where('mc.sensor_id = :sensorId', { sensorId })
      .andWhere('mc.recorded_at >= :startDate', { startDate })
      .orderBy('mc.recorded_at', 'ASC')
      .getMany();
  }
}
