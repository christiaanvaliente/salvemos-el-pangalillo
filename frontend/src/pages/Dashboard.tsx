import { useQuery } from '@tanstack/react-query'
import { biodiversidadAPI, visitasAPI, microclimasAPI, rutasAPI } from '../services/api'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const { data: biodivStats } = useQuery({
    queryKey: ['biodiv-stats'],
    queryFn: () => biodiversidadAPI.getStats(),
  })

  const { data: visitasStats } = useQuery({
    queryKey: ['visitas-stats'],
    queryFn: () => visitasAPI.getEstadisticas(),
  })

  const { data: microclimaStats } = useQuery({
    queryKey: ['microclima-stats'],
    queryFn: () => microclimasAPI.getStats(),
  })

  const { data: rutasStats } = useQuery({
    queryKey: ['rutas-stats-dash'],
    queryFn: () => rutasAPI.getStats(),
  })

  const { data: visitasActivas } = useQuery({
    queryKey: ['visitas-activas'],
    queryFn: () => visitasAPI.getSeguridad(),
    refetchInterval: 30000, // Actualizar cada 30 segundos
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Dashboard Científico
        </h1>
        <p className="text-xl text-gray-600">
          Vista general de todos los datos del Cerro Pangalillo
        </p>
      </div>

      {/* Tarjetas de Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Biodiversidad */}
        <Link to="/biodiversidad" className="block">
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white hover:shadow-xl transition">
            <div className="text-5xl mb-4">🌿</div>
            <div className="text-3xl font-bold mb-2">
              {biodivStats?.data?.totalObservations || 0}
            </div>
            <div className="text-green-100 mb-1">Observaciones</div>
            <div className="text-sm text-green-200">
              {biodivStats?.data?.uniqueSpecies || 0} especies únicas
            </div>
          </div>
        </Link>

        {/* Visitas */}
        <Link to="/registro-visita" className="block">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white hover:shadow-xl transition">
            <div className="text-5xl mb-4">🛂</div>
            <div className="text-3xl font-bold mb-2">
              {visitasStats?.data?.totalVisitas || 0}
            </div>
            <div className="text-blue-100 mb-1">Total Visitas</div>
            <div className="text-sm text-blue-200">
              {visitasActivas?.data?.total || 0} activas ahora
            </div>
          </div>
        </Link>

        {/* Microclimas */}
        <Link to="/microclimas" className="block">
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white hover:shadow-xl transition">
            <div className="text-5xl mb-4">🌡️</div>
            <div className="text-3xl font-bold mb-2">
              {microclimaStats?.data?.totalRecords || 0}
            </div>
            <div className="text-orange-100 mb-1">Registros Climáticos</div>
            <div className="text-sm text-orange-200">
              {microclimaStats?.data?.avgTemperature || '--'}°C promedio
            </div>
          </div>
        </Link>

        {/* Rutas */}
        <Link to="/rutas" className="block">
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white hover:shadow-xl transition">
            <div className="text-5xl mb-4">🗺️</div>
            <div className="text-3xl font-bold mb-2">
              {rutasStats?.data?.totalRutas || 0}
            </div>
            <div className="text-purple-100 mb-1">Rutas</div>
            <div className="text-sm text-purple-200">
              {rutasStats?.data?.totalPuntosInteres || 0} puntos de interés
            </div>
          </div>
        </Link>
      </div>

      {/* Visitantes Activos (Alerta de Seguridad) */}
      {visitasActivas?.data?.total > 0 && (
        <div className="bg-yellow-50 border-2 border-yellow-500 rounded-lg p-6">
          <div className="flex items-start">
            <div className="text-4xl mr-4">⚠️</div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-yellow-800 mb-2">
                Visitantes Activos en el Cerro
              </h3>
              <p className="text-yellow-700 mb-4">
                Hay <strong>{visitasActivas.data.total}</strong> visitante(s) actualmente en el cerro
              </p>
              <div className="space-y-2">
                {visitasActivas.data.visitantes?.slice(0, 3).map((visita: any) => (
                  <div key={visita.id} className="bg-white rounded p-3 flex justify-between items-center">
                    <div>
                      <div className="font-semibold">{visita.nombreCompleto}</div>
                      <div className="text-sm text-gray-600">
                        Entrada: {new Date(visita.fechaEntrada).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      👥 {visita.numeroVisitantes}
                    </div>
                  </div>
                ))}
              </div>
              {visitasActivas.data.total > 3 && (
                <div className="mt-4 text-sm text-yellow-700">
                  Y {visitasActivas.data.total - 3} visitante(s) más...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Gráficos y Análisis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribución de Biodiversidad */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4">
            Biodiversidad por Grupo Taxonómico
          </h2>
          {biodivStats?.data?.byTaxon?.length > 0 ? (
            <div className="space-y-3">
              {biodivStats.data.byTaxon.map((item: any) => (
                <div key={item.taxon} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">
                      {item.taxon === 'Plantae' ? '🌿' :
                       item.taxon === 'Aves' ? '🦅' :
                       item.taxon === 'Insecta' ? '🦋' :
                       item.taxon === 'Mammalia' ? '🦊' : '🔬'}
                    </div>
                    <span className="font-medium">{item.taxon || 'Desconocido'}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{
                          width: `${Math.min((item.count / biodivStats.data.totalObservations) * 100, 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-gray-600 font-semibold w-12 text-right">
                      {item.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No hay datos de biodiversidad aún
            </div>
          )}
        </div>

        {/* Estadísticas de Visitas */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4">Perfil de Visitantes</h2>
          {visitasStats?.data ? (
            <div className="space-y-6">
              {/* Por Edad */}
              {visitasStats.data.distribucionEdad?.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Por Rango de Edad</h3>
                  <div className="space-y-2">
                    {visitasStats.data.distribucionEdad.map((item: any) => (
                      <div key={item.rangoedad} className="flex items-center justify-between">
                        <span className="text-sm">
                          {item.rangoedad === 'menor_18' ? 'Menor 18' :
                           item.rangoedad === '18_30' ? '18-30' :
                           item.rangoedad === '31_50' ? '31-50' :
                           item.rangoedad === 'mayor_50' ? 'Mayor 50' : 'Sin especificar'}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{
                                width: `${(item.count / visitasStats.data.totalVisitas) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-semibold">{item.count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Top Ciudades */}
              {visitasStats.data.topCiudades?.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Top Ciudades de Origen</h3>
                  <div className="space-y-2">
                    {visitasStats.data.topCiudades.slice(0, 5).map((item: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between text-sm">
                        <span>{item.ciudad}</span>
                        <span className="font-semibold">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Duración Promedio */}
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-3xl font-bold text-blue-600 mb-1">
                  {visitasStats.data.duracionPromedioMinutos} min
                </div>
                <div className="text-sm text-blue-800">Duración promedio de visita</div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No hay datos de visitas aún
            </div>
          )}
        </div>
      </div>

      {/* Acciones Rápidas */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/microclimas"
            className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition"
          >
            <div className="text-3xl">📊</div>
            <div>
              <div className="font-semibold">Ingresar Datos</div>
              <div className="text-sm text-gray-600">Agregar mediciones climáticas</div>
            </div>
          </Link>

          <button
            onClick={() => biodiversidadAPI.syncNow()}
            className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition text-left"
          >
            <div className="text-3xl">🔄</div>
            <div>
              <div className="font-semibold">Sincronizar iNaturalist</div>
              <div className="text-sm text-gray-600">Actualizar observaciones</div>
            </div>
          </button>

          <Link
            to="/contenido"
            className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition"
          >
            <div className="text-3xl">📝</div>
            <div>
              <div className="font-semibold">Ver Contenido</div>
              <div className="text-sm text-gray-600">Gestionar artículos</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
