import { DataSource } from 'typeorm';
import * as XLSX from 'xlsx';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

// Enums
enum CategoriaConservacion {
  EX = 'EX',
  EW = 'EW',
  CR = 'CR',
  EN = 'EN',
  VU = 'VU',
  NT = 'NT',
  LC = 'LC',
  DD = 'DD',
  NE = 'NE',
}

enum TipoOrigen {
  NATIVA = 'nativa',
  ENDEMICA = 'endemica',
  INTRODUCIDA = 'introducida',
  INVASORA = 'invasora',
  CRIPOTOGENICA = 'criptogenica',
}

async function main() {
  console.log('🚀 Iniciando importación de datos de conservación...\n');

  // Conectar a la base de datos
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    synchronize: false,
  });

  await dataSource.initialize();
  console.log('✓ Conectado a la base de datos\n');

  const excelPath = path.join(__dirname, '../../..', 'docs', 'NominaDeEspecies_SegunEstadoConservacion-Chile_actualizado_19noProcesoRCE_rev30junio2025.xlsx');

  try {
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets['Especies'];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[];

    let conservacionCreated = 0;
    let conservacionSkipped = 0;
    let origenCreated = 0;
    let origenSkipped = 0;

    // Procesar desde fila 1 (los datos)
    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      if (!row || row.length === 0) continue;

      const nombreCientifico = row[0]; // NOMBRE CIENTÍFICO
      const nombreComun = row[1]; // NOMBRE COMÚN
      const endemica = row[9]; // ENDÉMICA
      const categoriaRaw = row[32]; // CATEGORÍA VIGENTE

      if (!nombreCientifico || typeof nombreCientifico !== 'string') continue;

      // Procesar estado de conservación
      if (categoriaRaw && typeof categoriaRaw === 'string') {
        const categoria = mapCategoria(categoriaRaw.trim());

        if (categoria) {
          const existing = await dataSource.query(
            'SELECT id FROM estado_conservacion WHERE scientific_name = $1',
            [nombreCientifico]
          );

          if (existing.length === 0) {
            await dataSource.query(
              `INSERT INTO estado_conservacion (scientific_name, categoria, descripcion, fuente, created_at, updated_at)
               VALUES ($1, $2, $3, $4, NOW(), NOW())`,
              [nombreCientifico, categoria, nombreComun || null, 'MMA 2025 - RCE']
            );
            conservacionCreated++;
          } else {
            conservacionSkipped++;
          }
        }
      }

      // Procesar origen
      const tipoOrigen = mapOrigen(endemica);

      if (tipoOrigen) {
        const existingOrigen = await dataSource.query(
          'SELECT id FROM origen_especie WHERE scientific_name = $1',
          [nombreCientifico]
        );

        if (existingOrigen.length === 0) {
          await dataSource.query(
            `INSERT INTO origen_especie (scientific_name, tipo_origen, descripcion, created_at, updated_at)
             VALUES ($1, $2, $3, NOW(), NOW())`,
            [
              nombreCientifico,
              tipoOrigen,
              endemica === 'SI' ? 'Endémica de Chile' : 'Nativa de Chile'
            ]
          );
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
  } finally {
    await dataSource.destroy();
  }
}

function mapCategoria(cat: string): CategoriaConservacion | null {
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

function mapOrigen(endemica: any): TipoOrigen | null {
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

main()
  .then(() => {
    console.log('✓ Script finalizado exitosamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('✗ Error fatal:', error);
    process.exit(1);
  });
