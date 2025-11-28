import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix para iconos de Leaflet en Vite
import icon from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

L.Marker.prototype.options.icon = DefaultIcon

interface MapProps {
  center?: [number, number]
  zoom?: number
  markers?: Array<{
    id: string
    position: [number, number]
    popup?: string
    icon?: string
  }>
  onMapClick?: (lat: number, lng: number) => void
  height?: string
}

export default function Map({
  center = [-34.5352, -71.0146], // Cerro Pangalillo, Chile
  zoom = 14,
  markers = [],
  onMapClick,
  height = '400px',
}: MapProps) {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<L.Marker[]>([])

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    // Inicializar mapa
    const map = L.map(mapContainerRef.current).setView(center, zoom)

    // Agregar capa de OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map)

    // Manejar click en el mapa
    if (onMapClick) {
      map.on('click', (e) => {
        onMapClick(e.latlng.lat, e.latlng.lng)
      })
    }

    mapRef.current = map

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  // Actualizar vista del mapa cuando cambien las coordenadas del centro
  useEffect(() => {
    if (!mapRef.current) return
    mapRef.current.setView(center, zoom)
  }, [center, zoom])

  // Actualizar marcadores
  useEffect(() => {
    if (!mapRef.current) return

    // Limpiar marcadores anteriores
    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current = []

    // Agregar nuevos marcadores
    markers.forEach((markerData) => {
      const marker = L.marker(markerData.position).addTo(mapRef.current!)

      if (markerData.popup) {
        marker.bindPopup(markerData.popup)
      }

      markersRef.current.push(marker)
    })

    // Ajustar vista si hay marcadores
    if (markers.length > 0) {
      const bounds = L.latLngBounds(markers.map((m) => m.position))
      mapRef.current.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [markers])

  return (
    <div
      ref={mapContainerRef}
      style={{ height, width: '100%' }}
      className="rounded-lg shadow-md"
    />
  )
}
