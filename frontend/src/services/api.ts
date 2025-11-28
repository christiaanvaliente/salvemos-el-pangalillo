import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Biodiversidad
export const biodiversidadAPI = {
  getAll: (params?: { iconicTaxon?: string; qualityGrade?: string; limit?: number }) =>
    api.get('/biodiversidad', { params }),
  getUniqueSpecies: (params?: {
    iconicTaxon?: string;
    scientificName?: string;
    commonName?: string;
    estadoConservacion?: string;
    tipoOrigen?: string;
  }) => api.get('/biodiversidad/unique-species', { params }),
  getHierarchy: () => api.get('/biodiversidad/hierarchy'),
  getClasesByReino: (reino: string) => api.get(`/biodiversidad/hierarchy/${reino}`),
  getStats: () => api.get('/biodiversidad/stats'),
  getNearby: (lat: number, lng: number, radius?: number) =>
    api.get('/biodiversidad/nearby', { params: { lat, lng, radius } }),
  getById: (id: string) => api.get(`/biodiversidad/${id}`),
  syncNow: () => api.post('/biodiversidad/sync'),
}

// Microclimas
export const microclimasAPI = {
  getAll: (params?: { sensorId?: string; startDate?: string; endDate?: string; limit?: number }) =>
    api.get('/microclimas', { params }),
  getSensors: () => api.get('/microclimas/sensors'),
  getStats: (sensorId?: string) => api.get('/microclimas/stats', { params: { sensorId } }),
  getLatest: (sensorId: string) => api.get(`/microclimas/sensor/${sensorId}/latest`),
  getTimeSeries: (sensorId: string, hours?: number) =>
    api.get(`/microclimas/sensor/${sensorId}/timeseries`, { params: { hours } }),
  create: (data: any) => api.post('/microclimas', data),
  createBulk: (data: any[]) => api.post('/microclimas/bulk', data),
}

// Visitas
export const visitasAPI = {
  registrarEntrada: (data: any) => api.post('/visitas/registro', data),
  registrarSalida: (id: string, data?: any) => api.post(`/visitas/${id}/salida`, data),
  getSeguridad: () => api.get('/visitas/seguridad'),
  marcarEmergencia: (id: string) => api.patch(`/visitas/${id}/emergencia`),
  getEstadisticas: (startDate?: string, endDate?: string) =>
    api.get('/visitas/estadisticas', { params: { startDate, endDate } }),
  getById: (id: string) => api.get(`/visitas/${id}`),
  getDatosAnonimos: () => api.get('/visitas/analytics/datos-anonimos'),
}

// Contenido
export const contenidoAPI = {
  getAll: (params?: { tipo?: string; estado?: string; destacado?: boolean }) =>
    api.get('/contenido', { params }),
  getDestacados: () => api.get('/contenido/destacados'),
  getBySlug: (slug: string) => api.get(`/contenido/slug/${slug}`),
  getById: (id: string) => api.get(`/contenido/${id}`),
  create: (data: any) => api.post('/contenido', data),
  update: (id: string, data: any) => api.put(`/contenido/${id}`, data),
  delete: (id: string) => api.delete(`/contenido/${id}`),
  publish: (id: string) => api.patch(`/contenido/${id}/publish`),
}

// Rutas
export const rutasAPI = {
  getAll: (params?: { dificultad?: string; habilitada?: boolean }) =>
    api.get('/rutas', { params }),
  getStats: () => api.get('/rutas/stats'),
  getPOINearby: (lat: number, lng: number, radius?: number) =>
    api.get('/rutas/poi/nearby', { params: { lat, lng, radius } }),
  getBySlug: (slug: string) => api.get(`/rutas/${slug}`),
  create: (data: any) => api.post('/rutas', data),
  addPOI: (id: string, data: any) => api.post(`/rutas/${id}/poi`, data),
}

export default api
