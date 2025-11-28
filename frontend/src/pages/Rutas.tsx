import { useQuery } from '@tanstack/react-query'
import { rutasAPI } from '../services/api'
import Map from '../components/Map'

export default function Rutas() {
  const { data: rutas, isLoading } = useQuery({
    queryKey: ['rutas'],
    queryFn: () => rutasAPI.getAll(),
  })

  const { data: stats } = useQuery({
    queryKey: ['rutas-stats'],
    queryFn: () => rutasAPI.getStats(),
  })

  // Para el mapa, mostrar todos los POIs de todas las rutas
  const allPOIs = rutas?.data?.flatMap((ruta: any) =>
    ruta.puntosInteres?.map((poi: any) => ({
      id: poi.id,
      position: [poi.latitud, poi.longitud] as [number, number],
      popup: `
        <div class="p-2">
          <h3 class="font-semibold">${poi.nombre}</h3>
          <p class="text-sm text-gray-600">${poi.descripcion || ''}</p>
          <span class="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded mt-2 inline-block">
            ${poi.tipo}
          </span>
        </div>
      `,
    })) || []
  ) || []

  const getDificultadColor = (dificultad: string) => {
    switch (dificultad) {
      case 'facil':
        return 'bg-green-100 text-green-800'
      case 'moderada':
        return 'bg-yellow-100 text-yellow-800'
      case 'dificil':
        return 'bg-orange-100 text-orange-800'
      case 'muy_dificil':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getDificultadText = (dificultad: string) => {
    switch (dificultad) {
      case 'facil':
        return 'Fácil'
      case 'moderada':
        return 'Moderada'
      case 'dificil':
        return 'Difícil'
      case 'muy_dificil':
        return 'Muy Difícil'
      default:
        return dificultad
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Rutas</h1>
        <p className="text-xl text-gray-600">
          Descubre los senderos y rutas del Cerro Pangalillo
        </p>
      </div>

      {/* Estadísticas */}
      {stats?.data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {stats.data.totalRutas || 0}
            </div>
            <div className="text-gray-600">Rutas Disponibles</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {stats.data.totalPuntosInteres || 0}
            </div>
            <div className="text-gray-600">Puntos de Interés</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {stats.data.distribucionDificultad?.length || 0}
            </div>
            <div className="text-gray-600">Niveles de Dificultad</div>
          </div>
        </div>
      )}

      {/* Mapa de Rutas y Puntos de Interés */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-4">
          {allPOIs.length > 0 ? 'Mapa de Puntos de Interés' : 'Mapa del Cerro Pangalillo'}
        </h2>
        <Map
          markers={allPOIs}
          height="500px"
          center={[-34.5352, -71.0146]}
          zoom={14}
        />
      </div>

      {/* Lista de Rutas */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-4">Rutas Disponibles</h2>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : rutas?.data?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {rutas.data.map((ruta: any) => (
              <div
                key={ruta.id}
                className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition"
              >
                {ruta.imagenPortada && (
                  <img
                    src={ruta.imagenPortada}
                    alt={ruta.nombre}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                )}
                <h3 className="text-xl font-semibold mb-2">{ruta.nombre}</h3>
                {ruta.descripcion && (
                  <p className="text-gray-600 mb-4 line-clamp-2">
                    {ruta.descripcion}
                  </p>
                )}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium mr-2">📏 Distancia:</span>
                    {ruta.distanciaKm} km
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium mr-2">⏱️ Duración:</span>
                    {Math.floor(ruta.duracionMinutos / 60)}h{' '}
                    {ruta.duracionMinutos % 60}min
                  </div>
                  {ruta.elevacionGanancia && (
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="font-medium mr-2">⛰️ Desnivel:</span>
                      {ruta.elevacionGanancia} m
                    </div>
                  )}
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium mr-2">🔄 Circular:</span>
                    {ruta.circular ? 'Sí' : 'No'}
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-4">
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-semibold ${getDificultadColor(
                      ruta.dificultad,
                    )}`}
                  >
                    {getDificultadText(ruta.dificultad)}
                  </span>
                  {ruta.puntosInteres?.length > 0 && (
                    <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-semibold">
                      {ruta.puntosInteres.length} POIs
                    </span>
                  )}
                </div>
                <button className="w-full bg-primary-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-primary-700 transition">
                  Ver Detalles
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">
              No hay rutas disponibles aún
            </p>
            <p className="text-sm text-gray-500">
              Las rutas se agregarán próximamente
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
