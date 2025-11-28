import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { microclimasAPI } from '../services/api'

export default function Microclimas() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [selectedSensor, setSelectedSensor] = useState<string>('')

  const { data: sensores } = useQuery({
    queryKey: ['sensores'],
    queryFn: () => microclimasAPI.getSensors(),
  })

  const { data: stats } = useQuery({
    queryKey: ['microclimas-stats', selectedSensor],
    queryFn: () => microclimasAPI.getStats(selectedSensor || undefined),
  })

  const { data: timeSeries } = useQuery({
    queryKey: ['microclimas-timeseries', selectedSensor],
    queryFn: () =>
      selectedSensor
        ? microclimasAPI.getTimeSeries(selectedSensor, 24)
        : Promise.resolve({ data: [] }),
    enabled: !!selectedSensor,
  })

  const [formData, setFormData] = useState({
    sensorId: '',
    sensorName: '',
    latitude: -34.5352,
    longitude: -71.0146,
    temperature: '',
    humidity: '',
    pressure: '',
    windSpeed: '',
    rainfall: '',
    soilMoisture: '',
    lightIntensity: '',
    recordedAt: new Date().toISOString().slice(0, 16),
  })

  const crearMutation = useMutation({
    mutationFn: (data: any) => microclimasAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sensores'] })
      queryClient.invalidateQueries({ queryKey: ['microclimas-stats'] })
      setShowForm(false)
      setFormData({
        sensorId: '',
        sensorName: '',
        latitude: -34.5352,
        longitude: -71.0146,
        temperature: '',
        humidity: '',
        pressure: '',
        windSpeed: '',
        rainfall: '',
        soilMoisture: '',
        lightIntensity: '',
        recordedAt: new Date().toISOString().slice(0, 16),
      })
      alert('Datos guardados exitosamente')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      ...formData,
      temperature: formData.temperature ? parseFloat(formData.temperature) : undefined,
      humidity: formData.humidity ? parseFloat(formData.humidity) : undefined,
      pressure: formData.pressure ? parseFloat(formData.pressure) : undefined,
      windSpeed: formData.windSpeed ? parseFloat(formData.windSpeed) : undefined,
      rainfall: formData.rainfall ? parseFloat(formData.rainfall) : undefined,
      soilMoisture: formData.soilMoisture ? parseFloat(formData.soilMoisture) : undefined,
      lightIntensity: formData.lightIntensity ? parseFloat(formData.lightIntensity) : undefined,
    }

    crearMutation.mutate(payload)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Datos Medioambientales
          </h1>
          <p className="text-xl text-gray-600">
            Ingreso y visualización de datos de microclimas
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
        >
          {showForm ? '❌ Cancelar' : '➕ Nuevo Registro'}
        </button>
      </div>

      {/* Formulario de Ingreso */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-semibold mb-6">
            Ingresar Datos Medioambientales
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ID del Sensor *
                </label>
                <input
                  type="text"
                  name="sensorId"
                  value={formData.sensorId}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Ej: SENSOR-01"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del Sensor
                </label>
                <input
                  type="text"
                  name="sensorName"
                  value={formData.sensorName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Ej: Estación Meteorológica Principal"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Latitud
                </label>
                <input
                  type="number"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  step="0.000001"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Longitud
                </label>
                <input
                  type="number"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  step="0.000001"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🌡️ Temperatura (°C)
                </label>
                <input
                  type="number"
                  name="temperature"
                  value={formData.temperature}
                  onChange={handleChange}
                  step="0.1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Ej: 22.5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  💧 Humedad (%)
                </label>
                <input
                  type="number"
                  name="humidity"
                  value={formData.humidity}
                  onChange={handleChange}
                  step="0.1"
                  min="0"
                  max="100"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Ej: 65"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🌪️ Presión (hPa)
                </label>
                <input
                  type="number"
                  name="pressure"
                  value={formData.pressure}
                  onChange={handleChange}
                  step="0.1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Ej: 1013.25"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🌬️ Velocidad Viento (km/h)
                </label>
                <input
                  type="number"
                  name="windSpeed"
                  value={formData.windSpeed}
                  onChange={handleChange}
                  step="0.1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Ej: 15.5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🌧️ Lluvia (mm)
                </label>
                <input
                  type="number"
                  name="rainfall"
                  value={formData.rainfall}
                  onChange={handleChange}
                  step="0.1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Ej: 5.2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🌱 Humedad Suelo (%)
                </label>
                <input
                  type="number"
                  name="soilMoisture"
                  value={formData.soilMoisture}
                  onChange={handleChange}
                  step="0.1"
                  min="0"
                  max="100"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Ej: 45"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ☀️ Intensidad Luz (lux)
                </label>
                <input
                  type="number"
                  name="lightIntensity"
                  value={formData.lightIntensity}
                  onChange={handleChange}
                  step="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Ej: 50000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📅 Fecha y Hora *
                </label>
                <input
                  type="datetime-local"
                  name="recordedAt"
                  value={formData.recordedAt}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={crearMutation.isPending}
              className="w-full bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50"
            >
              {crearMutation.isPending ? 'Guardando...' : 'Guardar Datos'}
            </button>
          </form>
        </div>
      )}

      {/* Estadísticas */}
      {stats?.data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {stats.data.avgTemperature}°C
            </div>
            <div className="text-gray-600">Temperatura Promedio</div>
            <div className="text-xs text-gray-500 mt-2">
              Min: {stats.data.minTemperature}°C | Max: {stats.data.maxTemperature}°C
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {stats.data.avgHumidity}%
            </div>
            <div className="text-gray-600">Humedad Promedio</div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {stats.data.totalRecords}
            </div>
            <div className="text-gray-600">Total de Registros</div>
          </div>
        </div>
      )}

      {/* Lista de Sensores */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-4">Sensores Activos</h2>
        {sensores?.data?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sensores.data.map((sensor: any) => (
              <div
                key={sensor.sensorId}
                onClick={() => setSelectedSensor(sensor.sensorId)}
                className={`border rounded-lg p-4 cursor-pointer transition ${
                  selectedSensor === sensor.sensorId
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-primary-300'
                }`}
              >
                <h3 className="font-semibold text-lg mb-2">
                  {sensor.sensorName || sensor.sensorId}
                </h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>📊 {sensor.recordcount} registros</div>
                  <div className="text-xs text-gray-500">
                    Último: {new Date(sensor.lastrecord).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No hay sensores registrados. Agrega el primer registro arriba.
          </div>
        )}
      </div>

      {/* Serie Temporal */}
      {selectedSensor && timeSeries?.data?.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4">
            Últimas 24 horas - {selectedSensor}
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Fecha/Hora
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Temp.
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Humedad
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Lluvia
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Viento
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {timeSeries.data.slice(0, 10).map((record: any, idx: number) => (
                  <tr key={idx}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(record.recordedAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.temperature ? `${record.temperature}°C` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.humidity ? `${record.humidity}%` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.rainfall ? `${record.rainfall}mm` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.windSpeed ? `${record.windSpeed}km/h` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
