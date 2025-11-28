import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { biodiversidadAPI } from '../services/api'
import Map from '../components/Map'
import BiodiversidadDashboard from '../components/BiodiversidadDashboard'

export default function Biodiversidad() {
  const [filters, setFilters] = useState({
    scientificName: '',
    commonName: '',
    estadoConservacion: '',
    tipoOrigen: '',
    iconicTaxon: '',
  })

  // Para el mapa - todas las observaciones
  const { data: observaciones, isLoading: loadingObservaciones } = useQuery({
    queryKey: ['biodiversidad-all'],
    queryFn: () => biodiversidadAPI.getAll({ limit: 200 }),
  })

  // Para la tabla - especies únicas
  const { data: especies, isLoading: loadingEspecies } = useQuery({
    queryKey: ['biodiversidad-unique', filters],
    queryFn: () =>
      biodiversidadAPI.getUniqueSpecies(
        Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== '')
        )
      ),
  })

  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['biodiversidad-stats'],
    queryFn: () => biodiversidadAPI.getStats(),
  })

  const markers = observaciones?.data?.map((obs: any) => ({
    id: obs.id,
    position: [obs.latitude, obs.longitude] as [number, number],
    popup: `
      <div class="p-2">
        <h3 class="font-semibold text-lg">${obs.scientificName}</h3>
        ${obs.commonName ? `<p class="text-gray-600">${obs.commonName}</p>` : ''}
        <p class="text-sm text-gray-500 mt-2">
          <strong>Tipo:</strong> ${obs.iconicTaxon}<br/>
          <strong>Observado:</strong> ${new Date(obs.observedOn).toLocaleDateString()}<br/>
          <strong>Calidad:</strong> ${obs.qualityGrade}
        </p>
        ${obs.imageUrl ? `<img src="${obs.imageUrl}" alt="${obs.scientificName}" class="mt-2 rounded max-w-xs"/>` : ''}
      </div>
    `,
  })) || []

  const getTaxonEmoji = (taxon: string) => {
    const map: Record<string, string> = {
      'Plantae': '🌿',
      'Aves': '🦅',
      'Insecta': '🦋',
      'Mammalia': '🦊',
      'Reptilia': '🦎',
      'Amphibia': '🐸',
      'Fungi': '🍄',
      'Mollusca': '🐌',
      'Arachnida': '🕷️',
    }
    return map[taxon] || '🔬'
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    setFilters({
      scientificName: '',
      commonName: '',
      estadoConservacion: '',
      tipoOrigen: '',
      iconicTaxon: '',
    })
  }

  const getCategoriaLabel = (categoria: string) => {
    const labels: Record<string, string> = {
      'EX': 'Extinta',
      'EW': 'Extinta en estado silvestre',
      'CR': 'En peligro crítico',
      'EN': 'En peligro',
      'VU': 'Vulnerable',
      'NT': 'Casi amenazada',
      'LC': 'Preocupación menor',
      'DD': 'Datos insuficientes',
      'NE': 'No evaluada',
    }
    return labels[categoria] || categoria
  }

  const getOrigenLabel = (origen: string) => {
    const labels: Record<string, string> = {
      'nativa': 'Nativa',
      'endemica': 'Endémica',
      'introducida': 'Introducida',
      'invasora': 'Invasora',
      'criptogenica': 'Criptogénica',
    }
    return labels[origen] || origen
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Biodiversidad</h1>
        <p className="text-xl text-gray-600">
          Explora la rica biodiversidad del Cerro Pangalillo con datos de iNaturalist
        </p>
      </div>

      {/* Estadísticas */}
      {!loadingStats && stats?.data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {stats.data.totalObservations || 0}
            </div>
            <div className="text-gray-600">Observaciones Totales</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {stats.data.uniqueSpecies || 0}
            </div>
            <div className="text-gray-600">Especies Únicas</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {stats.data.byTaxon?.length || 0}
            </div>
            <div className="text-gray-600">Grupos Taxonómicos</div>
          </div>
        </div>
      )}

      {/* Dashboard Interactivo con Navegación Progresiva */}
      <BiodiversidadDashboard />

      {/* Mapa */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-4">Mapa de Observaciones</h2>
        {loadingObservaciones ? (
          <div className="h-96 flex items-center justify-center bg-gray-100 rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Cargando observaciones...</p>
            </div>
          </div>
        ) : markers.length > 0 ? (
          <Map markers={markers} height="500px" />
        ) : (
          <div className="h-96 flex items-center justify-center bg-gray-100 rounded-lg">
            <div className="text-center">
              <p className="text-gray-600 mb-4">No hay observaciones disponibles</p>
              <p className="text-sm text-gray-500">
                Configura iNaturalist en el backend o ejecuta la sincronización manual
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-4">Filtrar Observaciones</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="Nombre científico"
            value={filters.scientificName}
            onChange={(e) => handleFilterChange('scientificName', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
          <input
            type="text"
            placeholder="Nombre común"
            value={filters.commonName}
            onChange={(e) => handleFilterChange('commonName', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
          <select
            value={filters.iconicTaxon}
            onChange={(e) => handleFilterChange('iconicTaxon', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Todos los taxones</option>
            <option value="Plantae">🌿 Plantae</option>
            <option value="Aves">🦅 Aves</option>
            <option value="Mammalia">🦊 Mammalia</option>
            <option value="Reptilia">🦎 Reptilia</option>
            <option value="Amphibia">🐸 Amphibia</option>
            <option value="Insecta">🦋 Insecta</option>
            <option value="Fungi">🍄 Fungi</option>
          </select>
          <select
            value={filters.estadoConservacion}
            onChange={(e) => handleFilterChange('estadoConservacion', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Todas las categorías</option>
            <option value="CR">En peligro crítico</option>
            <option value="EN">En peligro</option>
            <option value="VU">Vulnerable</option>
            <option value="NT">Casi amenazada</option>
            <option value="LC">Preocupación menor</option>
            <option value="NE">No evaluada</option>
          </select>
          <select
            value={filters.tipoOrigen}
            onChange={(e) => handleFilterChange('tipoOrigen', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Todos los orígenes</option>
            <option value="nativa">Nativa</option>
            <option value="endemica">Endémica</option>
            <option value="introducida">Introducida</option>
            <option value="invasora">Invasora</option>
          </select>
        </div>
        <button
          onClick={clearFilters}
          className="mt-4 px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
        >
          Limpiar Filtros
        </button>
      </div>

      {/* Tabla de Especies Únicas */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-4">
          Lista de Especies ({especies?.data?.length || 0})
        </h2>
        {loadingEspecies ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : especies?.data?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nombre Científico
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nombre Común
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Taxón
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Conservación
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Origen
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {especies.data.map((especie: any) => (
                  <tr key={especie.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 italic">
                        {especie.scientificName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {especie.commonName || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                        {getTaxonEmoji(especie.iconicTaxon)} {especie.iconicTaxon}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {especie.estadoConservacion ? (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          especie.estadoConservacion.categoria === 'CR' ? 'bg-red-100 text-red-800' :
                          especie.estadoConservacion.categoria === 'EN' ? 'bg-orange-100 text-orange-800' :
                          especie.estadoConservacion.categoria === 'VU' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {especie.estadoConservacion.categoria}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">NE</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {especie.origenEspecie ? (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          especie.origenEspecie.tipoOrigen === 'endemica' ? 'bg-purple-100 text-purple-800' :
                          especie.origenEspecie.tipoOrigen === 'nativa' ? 'bg-green-100 text-green-800' :
                          especie.origenEspecie.tipoOrigen === 'invasora' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {getOrigenLabel(especie.origenEspecie.tipoOrigen)}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600">No hay especies disponibles con los filtros seleccionados</p>
          </div>
        )}
      </div>
    </div>
  )
}
