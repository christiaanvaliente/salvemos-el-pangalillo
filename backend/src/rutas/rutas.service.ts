import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RutaEntity, DificultadRuta } from './entities/ruta.entity';
import { PuntoInteresEntity, TipoPuntoInteres } from './entities/punto-interes.entity';

@Injectable()
export class RutasService {
  constructor(
    @InjectRepository(RutaEntity)
    private rutaRepository: Repository<RutaEntity>,
    @InjectRepository(PuntoInteresEntity)
    private poiRepository: Repository<PuntoInteresEntity>,
  ) {}

  async createRuta(data: Partial<RutaEntity>): Promise<RutaEntity> {
    // Generar trazado PostGIS si hay puntos
    if (data.puntos && data.puntos.length > 0) {
      const lineString = this.generateLineString(data.puntos);
      data.trazado = lineString;
    }

    const ruta = this.rutaRepository.create(data);
    return this.rutaRepository.save(ruta);
  }

  async findAll(filters?: { dificultad?: DificultadRuta; habilitada?: boolean }) {
    const query = this.rutaRepository
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.puntosInteres', 'poi');

    if (filters?.dificultad) {
      query.where('r.dificultad = :dificultad', { dificultad: filters.dificultad });
    }

    if (filters?.habilitada !== undefined) {
      query.andWhere('r.habilitada = :habilitada', { habilitada: filters.habilitada });
    }

    query.andWhere('r.publico = :publico', { publico: true });

    return query.getMany();
  }

  async findBySlug(slug: string): Promise<RutaEntity> {
    const ruta = await this.rutaRepository.findOne({
      where: { slug },
      relations: ['puntosInteres'],
    });

    if (!ruta) {
      throw new NotFoundException('Ruta no encontrada');
    }

    return ruta;
  }

  async addPuntoInteres(rutaId: string, data: Partial<PuntoInteresEntity>) {
    const ruta = await this.rutaRepository.findOne({ where: { id: rutaId } });

    if (!ruta) {
      throw new NotFoundException('Ruta no encontrada');
    }

    const poi = this.poiRepository.create({
      ...data,
      rutaId,
      ubicacion: `SRID=4326;POINT(${data.longitud} ${data.latitud})`,
    });

    return this.poiRepository.save(poi);
  }

  async getPuntosInteresNearby(lat: number, lng: number, radiusKm: number = 0.5) {
    const query = `
      SELECT *
      FROM puntos_interes
      WHERE ST_DWithin(
        ubicacion::geography,
        ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
        $3
      )
      ORDER BY ST_Distance(
        ubicacion::geography,
        ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
      )
      LIMIT 20
    `;

    return this.poiRepository.query(query, [lng, lat, radiusKm * 1000]);
  }

  private generateLineString(
    puntos: Array<{ lat: number; lng: number; elevation?: number }>,
  ): string {
    const coords = puntos.map((p) => `${p.lng} ${p.lat}`).join(', ');
    return `SRID=4326;LINESTRING(${coords})`;
  }

  async getStats() {
    const totalRutas = await this.rutaRepository.count();
    const totalPOIs = await this.poiRepository.count();

    const porDificultad = await this.rutaRepository
      .createQueryBuilder('r')
      .select('r.dificultad', 'dificultad')
      .addSelect('COUNT(*)', 'count')
      .groupBy('r.dificultad')
      .getRawMany();

    return {
      totalRutas,
      totalPuntosInteres: totalPOIs,
      distribucionDificultad: porDificultad,
    };
  }
}
