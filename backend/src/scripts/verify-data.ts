import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

async function main() {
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

  // Check conservation data
  console.log('=== ESTADO DE CONSERVACIÓN ===');
  const conservacion = await dataSource.query(
    'SELECT scientific_name, categoria, fuente FROM estado_conservacion LIMIT 5'
  );
  console.table(conservacion);

  // Check origin data
  console.log('\n=== ORIGEN DE ESPECIES ===');
  const origen = await dataSource.query(
    'SELECT scientific_name, tipo_origen, descripcion FROM origen_especie LIMIT 5'
  );
  console.table(origen);

  // Check if there's a link between biodiversidad and conservation
  console.log('\n=== ESPECIES EN BIODIVERSIDAD CON DATOS DE CONSERVACIÓN ===');
  const linked = await dataSource.query(`
    SELECT
      b.scientific_name,
      b.common_name,
      ec.categoria as conservacion,
      oe.tipo_origen as origen
    FROM biodiversidad b
    LEFT JOIN estado_conservacion ec ON b.scientific_name = ec.scientific_name
    LEFT JOIN origen_especie oe ON b.scientific_name = oe.scientific_name
    WHERE ec.categoria IS NOT NULL OR oe.tipo_origen IS NOT NULL
    LIMIT 10
  `);
  console.table(linked);

  // Count statistics
  console.log('\n=== ESTADÍSTICAS ===');
  const stats = await dataSource.query(`
    SELECT
      COUNT(*) as total_biodiversidad,
      COUNT(DISTINCT b.scientific_name) as especies_unicas,
      SUM(CASE WHEN ec.id IS NOT NULL THEN 1 ELSE 0 END) as con_conservacion,
      SUM(CASE WHEN oe.id IS NOT NULL THEN 1 ELSE 0 END) as con_origen
    FROM biodiversidad b
    LEFT JOIN estado_conservacion ec ON b.scientific_name = ec.scientific_name
    LEFT JOIN origen_especie oe ON b.scientific_name = oe.scientific_name
  `);
  console.table(stats);

  await dataSource.destroy();
}

main()
  .then(() => {
    console.log('\n✓ Verificación completada');
    process.exit(0);
  })
  .catch((error) => {
    console.error('✗ Error:', error);
    process.exit(1);
  });
