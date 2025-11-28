import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

interface INaturalistObservation {
  id: number;
  taxon: {
    id: number;
    name: string;
    preferred_common_name?: string;
    iconic_taxon_name: string;
  };
  quality_grade: string;
  location: string;
  geojson: {
    coordinates: [number, number];
  };
  observed_on: string;
  photos: Array<{
    url: string;
  }>;
  user: {
    login: string;
  };
}

@Injectable()
export class INaturalistService {
  private readonly logger = new Logger(INaturalistService.name);
  private readonly apiUrl: string;
  private readonly nelat: string;
  private readonly nelng: string;
  private readonly swlat: string;
  private readonly swlng: string;

  constructor(private configService: ConfigService) {
    this.apiUrl =
      this.configService.get<string>('INATURALIST_API_URL') ||
      'https://api.inaturalist.org/v1';
    // Bounding box del Cerro Pangalillo
    this.nelat = this.configService.get<string>('INATURALIST_NELAT');
    this.nelng = this.configService.get<string>('INATURALIST_NELNG');
    this.swlat = this.configService.get<string>('INATURALIST_SWLAT');
    this.swlng = this.configService.get<string>('INATURALIST_SWLNG');
  }

  async fetchObservations(params?: {
    perPage?: number;
    page?: number;
    updatedSince?: string;
  }): Promise<any[]> {
    try {
      const response = await axios.get(`${this.apiUrl}/observations`, {
        params: {
          nelat: this.nelat,
          nelng: this.nelng,
          swlat: this.swlat,
          swlng: this.swlng,
          per_page: params?.perPage || 200,
          page: params?.page || 1,
          quality_grade: 'research,needs_id',
          updated_since: params?.updatedSince,
          order: 'desc',
          order_by: 'updated_at',
        },
      });

      this.logger.log(
        `Fetched ${response.data.results.length} observations from iNaturalist`,
      );

      return response.data.results.map((obs: INaturalistObservation) => ({
        inaturalistId: obs.id,
        taxonId: obs.taxon?.id,
        scientificName: obs.taxon?.name,
        commonName: obs.taxon?.preferred_common_name,
        iconicTaxon: obs.taxon?.iconic_taxon_name,
        qualityGrade: obs.quality_grade,
        latitude: obs.geojson?.coordinates[1],
        longitude: obs.geojson?.coordinates[0],
        location: obs.geojson
          ? `SRID=4326;POINT(${obs.geojson.coordinates[0]} ${obs.geojson.coordinates[1]})`
          : null,
        observedOn: obs.observed_on,
        imageUrl: obs.photos?.[0]?.url,
        observerName: obs.user?.login,
        metadata: {
          qualityGrade: obs.quality_grade,
          numPhotos: obs.photos?.length || 0,
        },
      }));
    } catch (error) {
      this.logger.error(`Error fetching from iNaturalist: ${error.message}`);
      throw error;
    }
  }

  async fetchSpeciesStats(): Promise<any> {
    try {
      const response = await axios.get(`${this.apiUrl}/observations/species_counts`, {
        params: {
          nelat: this.nelat,
          nelng: this.nelng,
          swlat: this.swlat,
          swlng: this.swlng,
          quality_grade: 'research',
        },
      });

      return response.data.results;
    } catch (error) {
      this.logger.error(`Error fetching species stats: ${error.message}`);
      throw error;
    }
  }
}
