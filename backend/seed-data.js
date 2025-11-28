/**
 * Script para cargar datos de prueba en la base de datos
 * Ejecutar: node seed-data.js
 */

require('dotenv').config();
const { Client } = require('pg');

const client = new Client({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Datos de prueba de biodiversidad (especies típicas de Chile)
const biodiversidadData = [
  {
    inaturalistId: 1001,
    taxonId: 47604,
    scientificName: 'Puma concolor',
    commonName: 'Puma',
    iconicTaxon: 'Mammalia',
    qualityGrade: 'research',
    latitude: -33.4489,
    longitude: -70.6693,
    observedOn: '2024-01-15',
    imageUrl: 'https://inaturalist-open-data.s3.amazonaws.com/photos/1234/medium.jpg',
    observerName: 'test_user_1',
  },
  {
    inaturalistId: 1002,
    taxonId: 51825,
    scientificName: 'Nothofagus obliqua',
    commonName: 'Roble',
    iconicTaxon: 'Plantae',
    qualityGrade: 'research',
    latitude: -33.4500,
    longitude: -70.6700,
    observedOn: '2024-01-16',
    imageUrl: null,
    observerName: 'test_user_2',
  },
  {
    inaturalistId: 1003,
    taxonId: 3704,
    scientificName: 'Columba livia',
    commonName: 'Paloma doméstica',
    iconicTaxon: 'Aves',
    qualityGrade: 'needs_id',
    latitude: -33.4480,
    longitude: -70.6680,
    observedOn: '2024-01-17',
    imageUrl: null,
    observerName: 'test_user_1',
  },
  {
    inaturalistId: 1004,
    taxonId: 52991,
    scientificName: 'Liolaemus tenuis',
    commonName: 'Lagartija esbelta',
    iconicTaxon: 'Reptilia',
    qualityGrade: 'research',
    latitude: -33.4470,
    longitude: -70.6710,
    observedOn: '2024-01-18',
    imageUrl: null,
    observerName: 'test_user_3',
  },
  {
    inaturalistId: 1005,
    taxonId: 61156,
    scientificName: 'Austrocedrus chilensis',
    commonName: 'Ciprés de la cordillera',
    iconicTaxon: 'Plantae',
    qualityGrade: 'research',
    latitude: -33.4495,
    longitude: -70.6705,
    observedOn: '2024-01-19',
    imageUrl: null,
    observerName: 'test_user_2',
  },
];

// Datos de prueba de contenido
const contenidoData = [
  {
    tipo: 'historia',
    slug: 'historia-del-cerro',
    titulo: 'Historia del Cerro Pangalillo',
    resumen: 'Descubre la fascinante historia de este emblemático cerro',
    contenido: `
      El Cerro Pangalillo es un lugar con una rica historia que se remonta a tiempos ancestrales.
      Los pueblos originarios consideraban este lugar como sagrado...

      A lo largo de los años, ha sido testigo de importantes eventos históricos y culturales.
    `,
    imagenPortada: null,
    autor: 'Equipo Cerro Pangalillo',
    estado: 'publicado',
    fechaPublicacion: new Date().toISOString(),
    tags: ['historia', 'patrimonio', 'cultura'],
    destacado: true,
    orden: 1,
  },
  {
    tipo: 'programa_educativo',
    slug: 'conservacion-biodiversidad',
    titulo: 'Programa de Conservación de Biodiversidad',
    resumen: 'Aprende sobre la importancia de conservar nuestra flora y fauna local',
    contenido: `
      Este programa educativo busca concientizar sobre la importancia de proteger
      las especies nativas del Cerro Pangalillo.

      Incluye actividades prácticas, observación de especies y talleres interactivos.
    `,
    imagenPortada: null,
    autor: 'Equipo Educativo',
    estado: 'publicado',
    fechaPublicacion: new Date().toISOString(),
    tags: ['educación', 'biodiversidad', 'conservación'],
    destacado: true,
    orden: 2,
  },
];

async function seedDatabase() {
  try {
    console.log('🌱 Iniciando carga de datos de prueba...\n');

    await client.connect();

    // Limpiar datos existentes (opcional)
    console.log('🧹 Limpiando datos anteriores...');
    await client.query('DELETE FROM biodiversidad WHERE inaturalist_id < 2000');
    await client.query('DELETE FROM contenido WHERE slug IN ($1, $2)', [
      'historia-del-cerro',
      'conservacion-biodiversidad',
    ]);

    // Insertar biodiversidad
    console.log('\n🌿 Insertando datos de biodiversidad...');
    for (const obs of biodiversidadData) {
      const location = `SRID=4326;POINT(${obs.longitude} ${obs.latitude})`;
      const metadata = JSON.stringify({
        qualityGrade: obs.qualityGrade,
        numPhotos: obs.imageUrl ? 1 : 0,
      });

      await client.query(
        `INSERT INTO biodiversidad (
          inaturalist_id, taxon_id, scientific_name, common_name, iconic_taxon,
          quality_grade, latitude, longitude, location, observed_on, image_url,
          observer_name, metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        ON CONFLICT (inaturalist_id) DO NOTHING`,
        [
          obs.inaturalistId,
          obs.taxonId,
          obs.scientificName,
          obs.commonName,
          obs.iconicTaxon,
          obs.qualityGrade,
          obs.latitude,
          obs.longitude,
          location,
          obs.observedOn,
          obs.imageUrl,
          obs.observerName,
          metadata,
        ]
      );
      console.log(`  ✓ ${obs.scientificName} (${obs.commonName})`);
    }

    // Insertar contenido
    console.log('\n📚 Insertando contenido educativo...');
    for (const content of contenidoData) {
      await client.query(
        `INSERT INTO contenido (
          tipo, slug, titulo, resumen, contenido, imagen_portada, autor,
          estado, fecha_publicacion, tags, destacado, orden
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::estado_contenido, $9, $10, $11, $12)
        ON CONFLICT (slug) DO UPDATE SET
          titulo = EXCLUDED.titulo,
          resumen = EXCLUDED.resumen,
          contenido = EXCLUDED.contenido`,
        [
          content.tipo,
          content.slug,
          content.titulo,
          content.resumen,
          content.contenido,
          content.imagenPortada,
          content.autor,
          content.estado,
          content.fechaPublicacion,
          content.tags,
          content.destacado,
          content.orden,
        ]
      );
      console.log(`  ✓ ${content.titulo}`);
    }

    console.log('\n═══════════════════════════════════════');
    console.log('✅ DATOS DE PRUEBA CARGADOS EXITOSAMENTE');
    console.log('═══════════════════════════════════════\n');

    console.log('📊 Resumen:');
    console.log(`  • ${biodiversidadData.length} observaciones de biodiversidad`);
    console.log(`  • ${contenidoData.length} artículos de contenido\n`);

    console.log('🚀 Ahora puedes:');
    console.log('  1. Iniciar el backend: npm run start:dev');
    console.log('  2. Iniciar el frontend: npm run dev');
    console.log('  3. Ver los datos en: http://localhost:5173/biodiversidad\n');

  } catch (error) {
    console.error('\n❌ Error al cargar datos:\n');
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Ejecutar
seedDatabase();
