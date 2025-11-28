import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BiodiversidadEntity } from './entities/biodiversidad.entity';
import { EstadoConservacionEntity } from './entities/estado-conservacion.entity';
import { OrigenEspecieEntity } from './entities/origen-especie.entity';
import { INaturalistService } from './inaturalist.service';

@Injectable()
export class BiodiversidadService {
  private readonly logger = new Logger(BiodiversidadService.name);

  constructor(
    @InjectRepository(BiodiversidadEntity)
    private biodiversidadRepository: Repository<BiodiversidadEntity>,
    @InjectRepository(EstadoConservacionEntity)
    private estadoConservacionRepository: Repository<EstadoConservacionEntity>,
    @InjectRepository(OrigenEspecieEntity)
    private origenEspecieRepository: Repository<OrigenEspecieEntity>,
    private inaturalistService: INaturalistService,
  ) {}

  async cleanFakeData() {
    this.logger.log('Limpiando TODOS los datos de biodiversidad...');

    // Delete ALL records to start fresh with real iNaturalist data
    const result = await this.biodiversidadRepository
      .createQueryBuilder()
      .delete()
      .execute();

    this.logger.log(`${result.affected || 0} registros eliminados`);
    return result.affected || 0;
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async syncBiodiversityData() {
    this.logger.log('Iniciando sincronización de datos de biodiversidad...');

    try {
      // Clean fake seed data on first sync
      const totalRecords = await this.biodiversidadRepository.count();
      if (totalRecords < 50) {
        // If we have very few records, likely seed data
        await this.cleanFakeData();
      }

      // Get the date of the last sync
      let updatedSince: string | undefined;
      try {
        const lastSync = await this.biodiversidadRepository
          .createQueryBuilder('bio')
          .orderBy('bio.updated_at', 'DESC')
          .limit(1)
          .getOne();

        updatedSince = lastSync ? lastSync.updatedAt.toISOString() : undefined;
      } catch (error) {
        // If no records exist, start fresh
        this.logger.log('No hay registros previos, sincronizando todo...');
        updatedSince = undefined;
      }

      // Fetch observations from iNaturalist
      const observations = await this.inaturalistService.fetchObservations({
        updatedSince,
      });

      this.logger.log(`Encontradas ${observations.length} observaciones de iNaturalist`);

      // Save or update observations
      let newCount = 0;
      let updatedCount = 0;

      for (const obs of observations) {
        const existing = await this.biodiversidadRepository.findOne({
          where: { inaturalistId: obs.inaturalistId },
        });

        if (existing) {
          await this.biodiversidadRepository.update(existing.id, obs);

          // Actualizar el campo location mediante query raw con PostGIS
          if (obs.latitude && obs.longitude) {
            await this.biodiversidadRepository.query(
              `UPDATE biodiversidad SET location = ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography WHERE id = $3`,
              [obs.longitude, obs.latitude, existing.id],
            );
          }

          updatedCount++;
        } else {
          const saved = await this.biodiversidadRepository.save(obs);

          // Actualizar el campo location mediante query raw con PostGIS
          if (obs.latitude && obs.longitude) {
            await this.biodiversidadRepository.query(
              `UPDATE biodiversidad SET location = ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography WHERE id = $3`,
              [obs.longitude, obs.latitude, saved.id],
            );
          }

          newCount++;
        }
      }

      this.logger.log(
        `Sincronización completa: ${newCount} nuevas, ${updatedCount} actualizadas`,
      );
    } catch (error) {
      this.logger.error(`Error en sincronización: ${error.message}`);
      this.logger.error(error.stack);
    }
  }

  async findAll(filters?: {
    iconicTaxon?: string;
    qualityGrade?: string;
    limit?: number;
    scientificName?: string;
    commonName?: string;
    estadoConservacion?: string;
    tipoOrigen?: string;
  }) {
    const query = this.biodiversidadRepository
      .createQueryBuilder('bio')
      .leftJoinAndSelect('bio.estadoConservacion', 'ec')
      .leftJoinAndSelect('bio.origenEspecie', 'oe');

    if (filters?.iconicTaxon) {
      query.andWhere('bio.iconic_taxon = :iconicTaxon', {
        iconicTaxon: filters.iconicTaxon,
      });
    }

    if (filters?.qualityGrade) {
      query.andWhere('bio.quality_grade = :qualityGrade', {
        qualityGrade: filters.qualityGrade,
      });
    }

    if (filters?.scientificName) {
      query.andWhere('LOWER(bio.scientific_name) LIKE LOWER(:scientificName)', {
        scientificName: `%${filters.scientificName}%`,
      });
    }

    if (filters?.commonName) {
      query.andWhere('LOWER(bio.common_name) LIKE LOWER(:commonName)', {
        commonName: `%${filters.commonName}%`,
      });
    }

    if (filters?.estadoConservacion) {
      query.andWhere('ec.categoria = :categoria', {
        categoria: filters.estadoConservacion,
      });
    }

    if (filters?.tipoOrigen) {
      query.andWhere('oe.tipo_origen = :tipoOrigen', {
        tipoOrigen: filters.tipoOrigen,
      });
    }

    query.orderBy('bio.observed_on', 'DESC');

    if (filters?.limit) {
      query.limit(filters.limit);
    }

    return query.getMany();
  }

  async getUniqueSpecies(filters?: {
    iconicTaxon?: string;
    scientificName?: string;
    commonName?: string;
    estadoConservacion?: string;
    tipoOrigen?: string;
  }) {
    const query = this.biodiversidadRepository
      .createQueryBuilder('bio')
      .leftJoinAndSelect('bio.estadoConservacion', 'ec')
      .leftJoinAndSelect('bio.origenEspecie', 'oe')
      .select([
        'bio.id',
        'bio.scientificName',
        'bio.commonName',
        'bio.iconicTaxon',
        'bio.qualityGrade',
        'bio.observedOn',
        'bio.imageUrl',
        'ec.id',
        'ec.categoria',
        'ec.descripcion',
        'oe.id',
        'oe.tipoOrigen',
      ])
      .distinctOn(['bio.scientific_name'])
      .orderBy('bio.scientific_name', 'ASC')
      .addOrderBy('bio.observed_on', 'DESC');

    if (filters?.iconicTaxon) {
      query.andWhere('bio.iconic_taxon = :iconicTaxon', {
        iconicTaxon: filters.iconicTaxon,
      });
    }

    if (filters?.scientificName) {
      query.andWhere('LOWER(bio.scientific_name) LIKE LOWER(:scientificName)', {
        scientificName: `%${filters.scientificName}%`,
      });
    }

    if (filters?.commonName) {
      query.andWhere('LOWER(bio.common_name) LIKE LOWER(:commonName)', {
        commonName: `%${filters.commonName}%`,
      });
    }

    if (filters?.estadoConservacion) {
      query.andWhere('ec.categoria = :categoria', {
        categoria: filters.estadoConservacion,
      });
    }

    if (filters?.tipoOrigen) {
      query.andWhere('oe.tipo_origen = :tipoOrigen', {
        tipoOrigen: filters.tipoOrigen,
      });
    }

    return query.getMany();
  }

  // Mapeo de iconic_taxon a reino real
  private mapToReino(iconicTaxon: string): string {
    const mapping: Record<string, string> = {
      'Plantae': 'Plantae',
      'Fungi': 'Fungi',
      'Mammalia': 'Animalia',
      'Aves': 'Animalia',
      'Reptilia': 'Animalia',
      'Amphibia': 'Animalia',
      'Actinopterygii': 'Animalia',
      'Insecta': 'Animalia',
      'Arachnida': 'Animalia',
      'Mollusca': 'Animalia',
      'Animalia': 'Animalia',
      'Protozoa': 'Protista',
      'Chromista': 'Chromista',
    };
    return mapping[iconicTaxon] || 'Otros';
  }

  async getHierarchy() {
    // Obtener todos los iconic_taxon y mapearlos a reinos
    const iconicTaxons = await this.biodiversidadRepository
      .createQueryBuilder('bio')
      .select('bio.iconic_taxon', 'iconicTaxon')
      .addSelect('COUNT(DISTINCT bio.taxon_id)', 'uniqueSpecies')
      .addSelect('COUNT(*)', 'observations')
      .groupBy('bio.iconic_taxon')
      .getRawMany();

    // Agrupar por reino real
    const reinoMap = new Map<string, { uniqueSpecies: number; observations: number }>();

    iconicTaxons.forEach((item) => {
      const reino = this.mapToReino(item.iconicTaxon);
      const existing = reinoMap.get(reino) || { uniqueSpecies: 0, observations: 0 };

      reinoMap.set(reino, {
        uniqueSpecies: existing.uniqueSpecies + parseInt(item.uniqueSpecies),
        observations: existing.observations + parseInt(item.observations),
      });
    });

    // Convertir a array
    const reinos = Array.from(reinoMap.entries()).map(([reino, data]) => ({
      reino,
      uniqueSpecies: data.uniqueSpecies.toString(),
      observations: data.observations.toString(),
    }));

    return reinos;
  }

  async getClasesByReino(reino: string) {
    // Para Plantae y Fungi, agrupar por género (primera palabra del nombre científico)
    if (reino === 'Plantae' || reino === 'Fungi' || reino === 'Protista') {
      // Usar query raw para extraer géneros
      const result = await this.biodiversidadRepository.query(
        `
        SELECT
          SPLIT_PART(scientific_name, ' ', 1) as clase,
          COUNT(DISTINCT taxon_id)::text as "uniqueSpecies",
          COUNT(*)::text as observations
        FROM biodiversidad
        WHERE iconic_taxon = $1
        GROUP BY SPLIT_PART(scientific_name, ' ', 1)
        ORDER BY COUNT(DISTINCT taxon_id) DESC
        LIMIT 15
        `,
        [reino],
      );

      return result;
    }

    // Para otros reinos (Animalia, etc.), obtener las clases (iconic_taxon)
    const allClases = await this.biodiversidadRepository
      .createQueryBuilder('bio')
      .select('bio.iconic_taxon', 'clase')
      .addSelect('COUNT(DISTINCT bio.taxon_id)', 'uniqueSpecies')
      .addSelect('COUNT(*)', 'observations')
      .groupBy('bio.iconic_taxon')
      .getRawMany();

    // Filtrar solo las clases que pertenecen al reino seleccionado
    const clasesFiltradas = allClases
      .filter((item) => this.mapToReino(item.clase) === reino)
      .map((item) => ({
        clase: item.clase,
        uniqueSpecies: item.uniqueSpecies,
        observations: item.observations,
      }));

    return clasesFiltradas;
  }

  async getStats() {
    const totalObservations = await this.biodiversidadRepository.count();

    const speciesCount = await this.biodiversidadRepository
      .createQueryBuilder('bio')
      .select('COUNT(DISTINCT bio.taxon_id)', 'count')
      .getRawOne();

    const byTaxon = await this.biodiversidadRepository
      .createQueryBuilder('bio')
      .select('bio.iconic_taxon', 'taxon')
      .addSelect('COUNT(*)', 'count')
      .groupBy('bio.iconic_taxon')
      .getRawMany();

    return {
      totalObservations,
      uniqueSpecies: parseInt(speciesCount.count),
      byTaxon,
    };
  }

  async findById(id: string) {
    return this.biodiversidadRepository.findOne({ where: { id } });
  }

  async findNearby(lat: number, lng: number, radiusKm: number = 1) {
    // PostGIS query to find observations within radius
    const query = `
      SELECT *
      FROM biodiversidad
      WHERE ST_DWithin(
        location::geography,
        ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
        $3
      )
      ORDER BY ST_Distance(
        location::geography,
        ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
      )
      LIMIT 50
    `;

    return this.biodiversidadRepository.query(query, [
      lng,
      lat,
      radiusKm * 1000,
    ]);
  }
}
