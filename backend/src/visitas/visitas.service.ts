import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { VisitaEntity, EstadoVisita } from './entities/visita.entity';
import { CreateVisitaDto } from './dto/create-visita.dto';
import { FinalizarVisitaDto } from './dto/finalizar-visita.dto';

@Injectable()
export class VisitasService {
  private readonly logger = new Logger(VisitasService.name);

  constructor(
    @InjectRepository(VisitaEntity)
    private visitaRepository: Repository<VisitaEntity>,
  ) {}

  async registrarEntrada(createDto: CreateVisitaDto): Promise<{ id: string; qrCode: string }> {
    // Crear el registro sin el campo puntoEntrada (se calcula mediante query raw)
    const visita = this.visitaRepository.create({
      ...createDto,
      estado: EstadoVisita.EN_CURSO,
      // Auto-eliminar datos personales después de 30 días (GDPR)
      eliminarDespues: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    const saved = await this.visitaRepository.save(visita);

    // Actualizar el campo punto_entrada mediante query raw con PostGIS
    if (createDto.latitudEntrada && createDto.longitudEntrada) {
      await this.visitaRepository.query(
        `UPDATE registro_visitas SET punto_entrada = ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography WHERE id = $3`,
        [createDto.longitudEntrada, createDto.latitudEntrada, saved.id],
      );
    }

    this.logger.log(`Nueva visita registrada: ${saved.id}`);

    return {
      id: saved.id,
      qrCode: saved.id, // En producción, generar QR real
    };
  }

  async registrarSalida(
    visitaId: string,
    finalizarDto?: FinalizarVisitaDto,
  ): Promise<VisitaEntity> {
    const visita = await this.visitaRepository.findOne({
      where: { id: visitaId },
    });

    if (!visita) {
      throw new NotFoundException('Visita no encontrada');
    }

    const fechaSalida = new Date();
    const duracionMinutos = Math.floor(
      (fechaSalida.getTime() - visita.fechaEntrada.getTime()) / 1000 / 60,
    );

    visita.fechaSalida = fechaSalida;
    visita.duracionMinutos = duracionMinutos;
    visita.estado = EstadoVisita.FINALIZADA;

    const updated = await this.visitaRepository.save(visita);

    // Actualizar el campo punto_salida mediante query raw con PostGIS
    if (finalizarDto?.latitudSalida && finalizarDto?.longitudSalida) {
      await this.visitaRepository.query(
        `UPDATE registro_visitas SET punto_salida = ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography WHERE id = $3`,
        [finalizarDto.longitudSalida, finalizarDto.latitudSalida, visitaId],
      );
    }

    this.logger.log(
      `Visita finalizada: ${visitaId} - Duración: ${duracionMinutos} minutos`,
    );

    return updated;
  }

  async getVisitasActivas(): Promise<VisitaEntity[]> {
    return this.visitaRepository.find({
      where: { estado: EstadoVisita.EN_CURSO },
      order: { fechaEntrada: 'DESC' },
    });
  }

  async marcarEmergencia(visitaId: string): Promise<VisitaEntity> {
    const visita = await this.visitaRepository.findOne({
      where: { id: visitaId },
    });

    if (!visita) {
      throw new NotFoundException('Visita no encontrada');
    }

    visita.estado = EstadoVisita.EMERGENCIA;
    const updated = await this.visitaRepository.save(visita);

    this.logger.warn(`EMERGENCIA declarada para visita: ${visitaId}`);

    return updated;
  }

  async getEstadisticasVisitas(startDate?: Date, endDate?: Date) {
    const query = this.visitaRepository.createQueryBuilder('v');

    if (startDate && endDate) {
      query.where('v.fecha_entrada BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    const totalVisitas = await query.getCount();

    // Estadísticas demográficas (datos anónimos)
    const porEdad = await this.visitaRepository
      .createQueryBuilder('v')
      .select('v.rango_edad', 'rangoEdad')
      .addSelect('COUNT(*)', 'count')
      .groupBy('v.rango_edad')
      .getRawMany();

    const porGenero = await this.visitaRepository
      .createQueryBuilder('v')
      .select('v.genero', 'genero')
      .addSelect('COUNT(*)', 'count')
      .groupBy('v.genero')
      .getRawMany();

    const porCiudad = await this.visitaRepository
      .createQueryBuilder('v')
      .select('v.ciudad_origen', 'ciudad')
      .addSelect('COUNT(*)', 'count')
      .where('v.ciudad_origen IS NOT NULL')
      .groupBy('v.ciudad_origen')
      .orderBy('count', 'DESC')
      .limit(10)
      .getRawMany();

    const duracionPromedio = await this.visitaRepository
      .createQueryBuilder('v')
      .select('AVG(v.duracion_minutos)', 'promedio')
      .where('v.duracion_minutos IS NOT NULL')
      .getRawOne();

    return {
      totalVisitas,
      duracionPromedioMinutos: parseFloat(duracionPromedio.promedio || 0).toFixed(
        2,
      ),
      distribucionEdad: porEdad,
      distribucionGenero: porGenero,
      topCiudades: porCiudad,
    };
  }

  async getDatosAnonimos() {
    // Retorna solo datos agregados sin información personal
    return this.getEstadisticasVisitas();
  }

  // GDPR: Cron job para eliminar datos personales expirados
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async eliminarDatosExpirados() {
    this.logger.log('Ejecutando limpieza GDPR de datos expirados...');

    const now = new Date();
    const visitasExpiradas = await this.visitaRepository.find({
      where: {
        eliminarDespues: LessThan(now),
      },
    });

    for (const visita of visitasExpiradas) {
      // Anonimizar datos personales pero mantener datos demográficos para analytics
      visita.nombreCompleto = 'ANONIMIZADO';
      visita.email = null;
      visita.telefonoEmergencia = 'ELIMINADO';
      visita.contactoEmergencia = null;

      await this.visitaRepository.save(visita);
    }

    this.logger.log(
      `GDPR: ${visitasExpiradas.length} registros anonimizados`,
    );
  }

  async getVisitaPorId(id: string): Promise<VisitaEntity> {
    const visita = await this.visitaRepository.findOne({ where: { id } });

    if (!visita) {
      throw new NotFoundException('Visita no encontrada');
    }

    return visita;
  }
}
