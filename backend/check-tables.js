const { Client } = require('pg');

async function checkTables() {
  const client = new Client({
    host: 'aws-0-us-west-2.pooler.supabase.com',
    port: 6543,
    user: 'postgres.rktsbfgqtxmnyhoydyvk',
    password: 'vZT8mn4dK7mR3cR4',
    database: 'postgres',
    ssl: {
      rejectUnauthorized: false,
    },
  });

  try {
    await client.connect();
    console.log('✅ Conectado a Supabase\n');

    // Listar todas las tablas
    const tablesResult = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);

    console.log('📊 TABLAS EN LA BASE DE DATOS:');
    console.log('================================');
    tablesResult.rows.forEach((row, index) => {
      console.log(`${index + 1}. ${row.table_name}`);
    });

    console.log('\n📈 CONTEO DE REGISTROS POR TABLA:');
    console.log('================================');

    for (const row of tablesResult.rows) {
      const tableName = row.table_name;
      try {
        const countResult = await client.query(`SELECT COUNT(*) FROM ${tableName}`);
        console.log(`${tableName}: ${countResult.rows[0].count} registros`);
      } catch (err) {
        console.log(`${tableName}: Error al contar - ${err.message}`);
      }
    }

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await client.end();
  }
}

checkTables();
