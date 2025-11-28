import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { biodiversidadAPI } from '../services/api'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

const REINO_COLORS: Record<string, string> = {
  'Plantae': '#10b981',
  'Animalia': '#3b82f6',
  'Fungi': '#f59e0b',
  'Chromista': '#ef4444',
  'Protozoa': '#8b5cf6',
  'Bacteria': '#ec4899',
  'Archaea': '#06b6d4',
}

const getTaxonEmoji = (taxon: string) => {
  const map: Record<string, string> = {
    'Plantae': '🌿',
    'Animalia': '🦁',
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

export default function BiodiversidadDashboard() {
  const [selectedReino, setSelectedReino] = useState<string | null>(null)

  // Obtener jerarquía de reinos
  const { data: hierarchy, isLoading: loadingHierarchy } = useQuery({
    queryKey: ['biodiversidad-hierarchy'],
    queryFn: () => biodiversidadAPI.getHierarchy(),
  })

  // Obtener especies del reino seleccionado
  const { data: especies, isLoading: loadingEspecies } = useQuery({
    queryKey: ['biodiversidad-clases', selectedReino],
    queryFn: () => biodiversidadAPI.getClasesByReino(selectedReino!),
    enabled: !!selectedReino,
  })

  // Datos para el gráfico de anillo (Reinos)
  const hierarchyData = hierarchy?.data || hierarchy || []
  const reinoData = Array.isArray(hierarchyData) ? hierarchyData.map((item: any) => ({
    name: item.reino || 'Desconocido',
    value: parseInt(item.uniqueSpecies || item.uniquespecies || 0),
    observations: parseInt(item.observations || 0),
  })) : []

  // Datos para el gráfico de barras (Clases del reino seleccionado)
  const clasesDataRaw = especies?.data || especies || []
  const clasesData = Array.isArray(clasesDataRaw) ? clasesDataRaw.map((item: any) => ({
    name: item.clase,
    uniqueSpecies: parseInt(item.uniqueSpecies || item.uniquespecies || 0),
    observations: parseInt(item.observations || 0),
  })).sort((a, b) => b.uniqueSpecies - a.uniqueSpecies) : []

  const handleReinoClick = (data: any) => {
    setSelectedReino(data.name)
  }

  const handleBreadcrumbClick = () => {
    setSelectedReino(null)
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      {selectedReino && (
        <div className="flex items-center space-x-2 text-sm">
          <button
            onClick={handleBreadcrumbClick}
            className="text-primary-600 hover:text-primary-800 font-medium"
          >
            🌍 Todos los Reinos
          </button>
          <span className="text-gray-400">/</span>
          <span className="text-gray-700 font-medium">
            {getTaxonEmoji(selectedReino)} {selectedReino}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Anillo - Reinos */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4">
            {selectedReino ? `Reino: ${selectedReino}` : 'Distribución por Reinos Biológicos'}
          </h2>
          {loadingHierarchy ? (
            <div className="h-96 flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : reinoData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={reinoData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${getTaxonEmoji(name)} ${name} ${(percent * 100).toFixed(0)}%`
                    }
                    onClick={handleReinoClick}
                    style={{ cursor: 'pointer' }}
                  >
                    {reinoData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={REINO_COLORS[entry.name] || '#94a3b8'}
                        stroke={selectedReino === entry.name ? '#000' : 'none'}
                        strokeWidth={selectedReino === entry.name ? 3 : 0}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ payload }) => {
                      if (payload && payload.length > 0) {
                        const data = payload[0].payload
                        return (
                          <div className="bg-white p-3 shadow-lg rounded-lg border">
                            <p className="font-semibold text-gray-900">
                              {getTaxonEmoji(data.name)} {data.name}
                            </p>
                            <p className="text-sm text-gray-600">
                              {data.value} especies únicas
                            </p>
                            <p className="text-xs text-gray-500">
                              {data.observations} observaciones
                            </p>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <p className="text-center text-sm text-gray-500 mt-2">
                Haz clic en un segmento para ver las especies
              </p>
            </>
          ) : (
            <div className="h-96 flex items-center justify-center text-gray-500">
              No hay datos disponibles
            </div>
          )}
        </div>

        {/* Gráfico de Barras - Clases del Reino */}
        {selectedReino && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold mb-4">
              {selectedReino === 'Plantae' || selectedReino === 'Fungi' || selectedReino === 'Protista'
                ? `Top Géneros en ${getTaxonEmoji(selectedReino)} ${selectedReino}`
                : `Clases en ${getTaxonEmoji(selectedReino)} ${selectedReino}`}
            </h2>
            {loadingEspecies ? (
              <div className="h-96 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
              </div>
            ) : clasesData.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  data={clasesData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis dataKey="name" type="category" width={90} />
                  <Tooltip
                    content={({ payload }) => {
                      if (payload && payload.length > 0) {
                        const data = payload[0].payload
                        const isGenero = selectedReino === 'Plantae' || selectedReino === 'Fungi' || selectedReino === 'Protista'
                        return (
                          <div className="bg-white p-3 shadow-lg rounded-lg border max-w-xs">
                            <p className="font-semibold text-gray-900 text-sm italic">
                              {isGenero ? '' : getTaxonEmoji(data.name)} {data.name}
                            </p>
                            <p className="text-sm text-gray-600">
                              {data.uniqueSpecies} especies únicas
                            </p>
                            <p className="text-xs text-gray-500">
                              {data.observations} observaciones
                            </p>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Bar
                    dataKey="uniqueSpecies"
                    fill={REINO_COLORS[selectedReino] || '#3b82f6'}
                    radius={[0, 8, 8, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-96 flex items-center justify-center text-gray-500">
                No hay clases disponibles para este reino
              </div>
            )}
          </div>
        )}
      </div>

      {/* Información General */}
      {!selectedReino && reinoData.length > 0 && (
        <div className="bg-gradient-to-r from-primary-50 to-green-50 rounded-lg p-6 border border-primary-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Exploración de Biodiversidad
          </h3>
          <p className="text-gray-700">
            Este dashboard interactivo te permite explorar la biodiversidad del Cerro Pangalillo
            de manera progresiva. Comienza haciendo clic en un <strong>Reino Biológico</strong> (Animalia, Plantae, Fungi, etc.) en
            el gráfico para ver su desglose:
          </p>
          <ul className="mt-2 text-gray-700 space-y-1 ml-4">
            <li>• <strong>Animalia:</strong> Clases taxonómicas (Mammalia, Aves, Insecta, etc.)</li>
            <li>• <strong>Plantae / Fungi / Protista:</strong> Géneros más observados</li>
          </ul>
        </div>
      )}
    </div>
  )
}
