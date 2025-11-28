/**
 * Script de Prueba de Conexión a Supabase
 *
 * Ejecutar: node test-connection.js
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

async function testConnection() {
  console.log('🔍 Probando conexión a Supabase...\n');
  console.log('Configuración:');
  console.log(`  Host: ${process.env.DB_HOST}`);
  console.log(`  Port: ${process.env.DB_PORT}`);
  console.log(`  User: ${process.env.DB_USER}`);
  console.log(`  Database: ${process.env.DB_NAME}`);
  console.log(`  Password: ${process.env.DB_PASSWORD ? '***' + process.env.DB_PASSWORD.slice(-4) : 'NO CONFIGURADA'}\n`);

  try {
    // Conectar
    console.log('📡 Conectando...');
    await client.connect();
    console.log('✅ Conexión exitosa!\n');

    // Verificar PostGIS
    console.log('🗺️  Verificando PostGIS...');
    const postgisVersion = await client.query('SELECT PostGIS_version();');
    console.log(`✅ PostGIS instalado: ${postgisVersion.rows[0].postgis_version}\n`);

    // Verificar tablas
    console.log('📋 Verificando tablas...');
    const tables = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);

    if (tables.rows.length === 0) {
      console.log('⚠️  No hay tablas creadas. Debes ejecutar database/init.sql\n');
    } else {
      console.log(`✅ ${tables.rows.length} tablas encontradas:`);
      tables.rows.forEach(row => {
        const emoji =
          row.table_name === 'biodiversidad' ? '🌿' :
          row.table_name === 'microclimas' ? '🌡️' :
          row.table_name === 'registro_visitas' ? '🛂' :
          row.table_name === 'contenido' ? '📚' :
          row.table_name === 'rutas' ? '🗺️' :
          row.table_name === 'puntos_interes' ? '📍' : '📄';
        console.log(`  ${emoji} ${row.table_name}`);
      });
      console.log();
    }

    // Contar registros
    console.log('📊 Contando registros...');
    if (tables.rows.length > 0) {
      for (const table of tables.rows) {
        try {
          const count = await client.query(`SELECT COUNT(*) FROM ${table.table_name}`);
          console.log(`  ${table.table_name}: ${count.rows[0].count} registros`);
        } catch (err) {
          console.log(`  ${table.table_name}: Error al contar`);
        }
      }
      console.log();
    }

    // Verificar extensiones
    console.log('🔌 Verificando extensiones...');
    const extensions = await client.query(`
      SELECT extname, extversion
      FROM pg_extension
      WHERE extname IN ('postgis', 'postgis_topology')
      ORDER BY extname;
    `);

    if (extensions.rows.length === 0) {
      console.log('⚠️  PostGIS no está habilitado. Ejecuta:');
      console.log('     CREATE EXTENSION postgis;\n');
    } else {
      extensions.rows.forEach(ext => {
        console.log(`  ✅ ${ext.extname} v${ext.extversion}`);
      });
      console.log();
    }

    console.log('═══════════════════════════════════════');
    console.log('✨ PRUEBA COMPLETADA EXITOSAMENTE ✨');
    console.log('═══════════════════════════════════════\n');
    console.log('Siguiente paso: npm run start:dev\n');

  } catch (error) {
    console.error('\n❌ Error de conexión:\n');
    console.error(`Mensaje: ${error.message}`);
    console.error(`Código: ${error.code || 'N/A'}`);

    console.log('\n💡 Posibles soluciones:\n');

    if (error.code === 'ENOTFOUND') {
      console.log('  1. Verifica que DB_HOST sea correcto en .env');
      console.log('  2. Verifica tu conexión a internet');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('  1. Verifica que DB_PORT sea correcto (6543 para pooler)');
      console.log('  2. Verifica que el servidor esté activo');
    } else if (error.message.includes('password')) {
      console.log('  1. Verifica que DB_PASSWORD sea correcta en .env');
      console.log('  2. Verifica que DB_USER sea correcto en .env');
    } else if (error.message.includes('SSL')) {
      console.log('  1. SSL está configurado incorrectamente');
      console.log('  2. Verifica app.module.ts tenga ssl: { rejectUnauthorized: false }');
    } else {
      console.log('  1. Revisa todas las variables en .env');
      console.log('  2. Consulta SETUP_SUPABASE.md para más ayuda');
    }

    console.log();
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Ejecutar
testConnection();
