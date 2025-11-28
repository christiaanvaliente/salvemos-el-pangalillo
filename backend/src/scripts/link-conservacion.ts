import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🔗 Iniciando vinculación de datos de conservación y origen...\\n');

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

  try {
    // Link conservation status
    console.log('Vinculando estado de conservación...');
    const conservacionResult = await dataSource.query(`
      UPDATE biodiversidad b
      SET estado_conservacion_id = ec.id
      FROM estado_conservacion ec
      WHERE b.scientific_name = ec.scientific_name
      AND b.estado_conservacion_id IS NULL
    `);
    console.log(`✓ ${conservacionResult[1]} registros vinculados con estado de conservación\n`);

    // Link species origin
    console.log('Vinculando origen de especies...');
    const origenResult = await dataSource.query(`
      UPDATE biodiversidad b
      SET origen_especie_id = oe.id
      FROM origen_especie oe
      WHERE b.scientific_name = oe.scientific_name
      AND b.origen_especie_id IS NULL
    `);
    console.log(`✓ ${origenResult[1]} registros vinculados con origen de especies\n`);

    // Show statistics
    console.log('=== ESTADÍSTICAS FINALES ===');
    const stats = await dataSource.query(`
      SELECT
        COUNT(*) as total_biodiversidad,
        COUNT(DISTINCT scientific_name) as especies_unicas,
        SUM(CASE WHEN estado_conservacion_id IS NOT NULL THEN 1 ELSE 0 END) as con_conservacion,
        SUM(CASE WHEN origen_especie_id IS NOT NULL THEN 1 ELSE 0 END) as con_origen,
        SUM(CASE WHEN estado_conservacion_id IS NOT NULL AND origen_especie_id IS NOT NULL THEN 1 ELSE 0 END) as con_ambos
      FROM biodiversidad
    `);
    console.table(stats);

    // Show some examples
    console.log('\n=== EJEMPLOS DE ESPECIES VINCULADAS ===');
    const examples = await dataSource.query(`
      SELECT
        b.scientific_name,
        b.common_name,
        ec.categoria as conservacion,
        oe.tipo_origen as origen
      FROM biodiversidad b
      LEFT JOIN estado_conservacion ec ON b.estado_conservacion_id = ec.id
      LEFT JOIN origen_especie oe ON b.origen_especie_id = oe.id
      WHERE ec.id IS NOT NULL OR oe.id IS NOT NULL
      LIMIT 10
    `);
    console.table(examples);

  } catch (error) {
    console.error('❌ Error durante la vinculación:', error);
    throw error;
  } finally {
    await dataSource.destroy();
  }
}

main()
  .then(() => {
    console.log('\n✓ Vinculación completada exitosamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n✗ Error fatal:', error);
    process.exit(1);
  });
