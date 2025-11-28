export default function Contenido() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Contenido Educativo</h1>
        <p className="text-xl text-gray-600">
          Historias, cuentos y programas educativos sobre el Cerro Pangalillo
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-2">Historias</h3>
          <p className="text-gray-600">
            Descubre la historia del cerro y su importancia cultural
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-2">Cuentos</h3>
          <p className="text-gray-600">
            Relatos y leyendas relacionadas con el Cerro Pangalillo
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-2">Programas Educativos</h3>
          <p className="text-gray-600">
            Recursos educativos para aprender sobre medioambiente
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-2">Artículos</h3>
          <p className="text-gray-600">
            Artículos científicos y divulgativos
          </p>
        </div>
      </div>
    </div>
  )
}
