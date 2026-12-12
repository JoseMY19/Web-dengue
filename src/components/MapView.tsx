import L from 'leaflet'
import { useEffect, useImperativeHandle, useState, type Ref } from 'react'
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMapEvents } from 'react-leaflet'
import type { Point } from '../api'
import { district, DISTRICT_ZOOM } from '../geo'

export type MapMarker = Point & { id: string; color: string; title?: string; description?: string }

export type MapHandle = {
  flyTo: (point: Point, zoom?: number) => void
  fitTo: (points: Point[]) => void
}

const pinCache = new Map<string, L.DivIcon>()

// Pin en SVG del color pedido, con la punta en la coordenada.
function pin(color: string, selected: boolean) {
  const key = color + selected
  let icon = pinCache.get(key)
  if (!icon) {
    const w = selected ? 34 : 28
    const h = Math.round(w * 1.33)
    icon = L.divIcon({
      className: 'map-pin',
      iconSize: [w, h],
      iconAnchor: [w / 2, h],
      popupAnchor: [0, -h + 4],
      html: `<svg width="${w}" height="${h}" viewBox="0 0 24 32" style="filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))">`
        + `<path d="M12 0C5.4 0 0 5.3 0 11.9 0 20.8 12 32 12 32s12-11.2 12-20.1C24 5.3 18.6 0 12 0Z" fill="${color}" stroke="#fff" stroke-width="1.5"/>`
        + '<circle cx="12" cy="12" r="4.5" fill="#fff"/></svg>',
    })
    pinCache.set(key, icon)
  }
  return icon
}

function ClickHandler({ onClick }: { onClick?: (point: Point) => void }) {
  useMapEvents({
    click: event => onClick?.({ latitude: event.latlng.lat, longitude: event.latlng.lng }),
  })
  return null
}

export default function MapView({ ref, markers, selectedId, userLocation, onMapClick, onMarkerClick, className = '', crosshair = false, focus }: {
  ref?: Ref<MapHandle>
  markers: MapMarker[]
  selectedId?: string | null
  userLocation?: Point | null
  onMapClick?: (point: Point) => void
  onMarkerClick?: (id: string) => void
  className?: string
  crosshair?: boolean
  // Punto en el que abre el mapa, en vez del centro del distrito.
  focus?: Point | null
}) {
  const [map, setMap] = useState<L.Map | null>(null)

  useImperativeHandle(ref, () => ({
    flyTo(point, zoom = 16) {
      map?.flyTo([point.latitude, point.longitude], zoom, { duration: 0.8 })
    },
    fitTo(points) {
      if (!map || !points.length) return
      map.flyToBounds(L.latLngBounds(points.map(p => [p.latitude, p.longitude])), { padding: [50, 50], maxZoom: 16, duration: 0.8 })
    },
  }), [map])

  // El cursor en cruz indica que un clic marca un punto.
  useEffect(() => {
    if (map) map.getContainer().style.cursor = crosshair ? 'crosshair' : ''
  }, [map, crosshair])

  const [center] = useState<[number, number]>(() => focus ? [focus.latitude, focus.longitude] : [district.latitude, district.longitude])
  const [zoom] = useState(() => focus ? 16 : DISTRICT_ZOOM)

  return (
    <MapContainer ref={setMap} center={center} zoom={zoom} className={'z-0 bg-[#E4EEEE] ' + className} scrollWheelZoom>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
      <ClickHandler onClick={onMapClick} />
      {markers.map(marker => (
        <Marker key={marker.id} position={[marker.latitude, marker.longitude]} icon={pin(marker.color, marker.id === selectedId)}
          zIndexOffset={marker.id === selectedId ? 1000 : 0}
          eventHandlers={{ click: () => onMarkerClick?.(marker.id) }}>
          {marker.title && (
            <Popup>
              <strong className="block text-sm">{marker.title}</strong>
              {marker.description && <span className="text-xs text-muted">{marker.description}</span>}
            </Popup>
          )}
        </Marker>
      ))}
      {userLocation && (
        <CircleMarker center={[userLocation.latitude, userLocation.longitude]} radius={8}
          pathOptions={{ color: '#FFFFFF', weight: 3, fillColor: '#1A73E8', fillOpacity: 1 }}>
          <Popup>Tu ubicación</Popup>
        </CircleMarker>
      )}
    </MapContainer>
  )
}
