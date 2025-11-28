import * as XLSX from 'xlsx';
import * as path from 'path';

const excelPath = path.join(__dirname, '../../..', 'docs', 'NominaDeEspecies_SegunEstadoConservacion-Chile_actualizado_19noProcesoRCE_rev30junio2025.xlsx');

console.log('Leyendo archivo Excel:', excelPath);

const workbook = XLSX.readFile(excelPath);
console.log('Hojas disponibles:', workbook.SheetNames);

// Leer la hoja "Especies"
const worksheet = workbook.Sheets['Especies'];

// Convertir a JSON
const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

console.log('\n=== PRIMERAS 10 FILAS ===');
data.slice(0, 10).forEach((row: any, idx: number) => {
  console.log(`Fila ${idx}:`, row);
});

console.log('\n=== ESTRUCTURA DE COLUMNAS (fila con encabezados) ===');
// Buscar la fila de encabezados (probablemente tiene "Nombre científico" o similar)
const headerRowIndex = data.findIndex((row: any) =>
  row && row.some((cell: any) =>
    typeof cell === 'string' && (
      cell.toLowerCase().includes('científico') ||
      cell.toLowerCase().includes('especie') ||
      cell.toLowerCase().includes('nombre')
    )
  )
);

console.log('Índice de fila de encabezados:', headerRowIndex);
if (headerRowIndex >= 0) {
  console.log('Encabezados:', data[headerRowIndex]);

  console.log('\n=== PRIMEROS 5 REGISTROS DE DATOS ===');
  data.slice(headerRowIndex + 1, headerRowIndex + 6).forEach((row: any, idx: number) => {
    console.log(`\nRegistro ${idx + 1}:`);
    const headers = data[headerRowIndex] as any[];
    headers.forEach((header: any, colIdx: number) => {
      if (header) {
        console.log(`  ${header}: ${row[colIdx]}`);
      }
    });
  });
}

console.log('\n=== TOTAL DE FILAS ===');
console.log(`Total: ${data.length} filas en la hoja`);
