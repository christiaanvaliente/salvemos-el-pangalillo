import { DataSource } from 'typeorm';
import { BiodiversidadEntity } from '../biodiversidad/entities/biodiversidad.entity';
import { EstadoConservacionEntity } from '../biodiversidad/entities/estado-conservacion.entity';
import { OrigenEspecieEntity } from '../biodiversidad/entities/origen-especie.entity';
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
    entities: [BiodiversidadEntity, EstadoConservacionEntity, OrigenEspecieEntity],
    synchronize: false,
  });

  await dataSource.initialize();
  console.log('✓ Conectado a la base de datos\n');

  const biodiversidadRepository = dataSource.getRepository(BiodiversidadEntity);

  // Simulate the getUniqueSpecies query with joins
  console.log('=== SIMULANDO ENDPOINT getUniqueSpecies() ===\n');

  const especies = await biodiversidadRepository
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
    .addOrderBy('bio.observed_on', 'DESC')
    .limit(10)
    .getMany();

  console.log(`Total de especies únicas retornadas: ${especies.length}\n`);

  especies.forEach((especie, index) => {
    console.log(`\n${index + 1}. ${especie.scientificName}`);
    console.log(`   Nombre común: ${especie.commonName || 'N/A'}`);
    console.log(`   Taxón icónico: ${especie.iconicTaxon}`);

    if (especie.estadoConservacion) {
      console.log(`   🔴 Estado de conservación: ${especie.estadoConservacion.categoria}`);
    } else {
      console.log(`   ⚪ Estado de conservación: No disponible`);
    }

    if (especie.origenEspecie) {
      console.log(`   🌍 Origen: ${especie.origenEspecie.tipoOrigen}`);
    } else {
      console.log(`   🌍 Origen: No disponible`);
    }
  });

  // Summary statistics
  const withConservacion = especies.filter(e => e.estadoConservacion).length;
  const withOrigen = especies.filter(e => e.origenEspecie).length;

  console.log('\n\n=== RESUMEN ===');
  console.log(`Total de especies: ${especies.length}`);
  console.log(`Con estado de conservación: ${withConservacion} (${(withConservacion/especies.length*100).toFixed(1)}%)`);
  console.log(`Con información de origen: ${withOrigen} (${(withOrigen/especies.length*100).toFixed(1)}%)`);

  await dataSource.destroy();
}

main()
  .then(() => {
    console.log('\n✓ Test completado exitosamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n✗ Error:', error);
    process.exit(1);
  });
