import { Command, CommandRunner } from 'nest-commander';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EstadoConservacionEntity, CategoriaConservacion } from '../entities/estado-conservacion.entity';
import { OrigenEspecieEntity, TipoOrigen } from '../entities/origen-especie.entity';
import * as XLSX from 'xlsx';
import * as path from 'path';

@Command({ name: 'import-conservacion', description: 'Importar datos de conservación desde Excel' })
export class ImportConservacionCommand extends CommandRunner {
  constructor(
    @InjectRepository(EstadoConservacionEntity)
    private estadoConservacionRepository: Repository<EstadoConservacionEntity>,
    @InjectRepository(OrigenEspecieEntity)
    private origenEspecieRepository: Repository<OrigenEspecieEntity>,
  ) {
    super();
  }

  async run(): Promise<void> {
    console.log('🚀 Iniciando importación de datos de conservación...\n');

    const excelPath = path.join(process.cwd(), 'docs', 'NominaDeEspecies_SegunEstadoConservacion-Chile_actualizado_19noProcesoRCE_rev30junio2025.xlsx');

    try {
      const workbook = XLSX.readFile(excelPath);
      const worksheet = workbook.Sheets['Especies'];
      const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[];

      // Encabezados en fila 0
      const headers = data[0];
      const nombreCientificoIdx = 0;
      const nombreComunIdx = 1;
      const endemicaIdx = 9;
      const categoriaIdx = 32;

      let conservacionCreated = 0;
      let conservacionSkipped = 0;
      let origenCreated = 0;
      let origenSkipped = 0;

      // Procesar desde fila 1 (los datos)
      for (let i = 1; i < data.length; i++) {
        const row = data[i];

        if (!row || row.length === 0) continue;

        const nombreCientifico = row[nombreCientificoIdx];
        const nombreComun = row[nombreComunIdx];
        const endemica = row[endemicaIdx];
        const categoriaRaw = row[categoriaIdx];

        if (!nombreCientifico || typeof nombreCientifico !== 'string') continue;

        // Procesar estado de conservación
        if (categoriaRaw && typeof categoriaRaw === 'string') {
          const categoria = this.mapCategoria(categoriaRaw.trim());

          if (categoria) {
            const existing = await this.estadoConservacionRepository.findOne({
              where: { scientificName: nombreCientifico },
            });

            if (!existing) {
              await this.estadoConservacionRepository.save({
                scientificName: nombreCientifico,
                categoria,
                descripcion: nombreComun || null,
                fuente: 'MMA 2025 - RCE',
              });
              conservacionCreated++;
            } else {
              conservacionSkipped++;
            }
          }
        }

        // Procesar origen
        const tipoOrigen = this.mapOrigen(endemica);

        if (tipoOrigen) {
          const existingOrigen = await this.origenEspecieRepository.findOne({
            where: { scientificName: nombreCientifico },
          });

          if (!existingOrigen) {
            await this.origenEspecieRepository.save({
              scientificName: nombreCientifico,
              tipoOrigen,
              descripcion: endemica === 'SI' ? 'Endémica de Chile' : 'Nativa de Chile',
            });
            origenCreated++;
          } else {
            origenSkipped++;
          }
        }

        // Progress cada 100 especies
        if (i % 100 === 0) {
          console.log(`✓ Procesadas ${i} especies...`);
        }
      }

      console.log('\n✅ Importación completada!');
      console.log(`📊 Estado de Conservación: ${conservacionCreated} creadas, ${conservacionSkipped} ya existían`);
      console.log(`📊 Origen: ${origenCreated} creadas, ${origenSkipped} ya existían`);
      console.log(`📊 Total procesadas: ${data.length - 1} especies\n`);

    } catch (error) {
      console.error('❌ Error durante la importación:', error);
      throw error;
    }
  }

  private mapCategoria(cat: string): CategoriaConservacion | null {
    const mapping: Record<string, CategoriaConservacion> = {
      'CR': CategoriaConservacion.CR,
      'EN': CategoriaConservacion.EN,
      'VU': CategoriaConservacion.VU,
      'NT': CategoriaConservacion.NT,
      'LC': CategoriaConservacion.LC,
      'DD': CategoriaConservacion.DD,
      'EX': CategoriaConservacion.EX,
      'EW': CategoriaConservacion.EW,
    };

    return mapping[cat.toUpperCase()] || null;
  }

  private mapOrigen(endemica: any): TipoOrigen | null {
    if (!endemica) return TipoOrigen.NATIVA;

    const value = endemica.toString().trim().toUpperCase();

    if (value === 'SI' || value === 'SÍ') {
      return TipoOrigen.ENDEMICA;
    }

    if (value === '--') {
      return TipoOrigen.INTRODUCIDA;
    }

    // Por defecto, si está en el listado chileno, es nativa
    return TipoOrigen.NATIVA;
  }
}
