import L from 'leaflet'
import { useEffect, useImperativeHandle, useMemo, useState, type Ref } from 'react'
import { Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer, useMapEvents } from 'react-leaflet'
import type { Point } from '../api'
import { district, DISTRICT_ZOOM } from '../geo'

export type MapMarker = Point & { id: string; color: string; title?: string; description?: string }

// Burbuja con un número (focos de dengue). Las cercanas en pantalla se juntan en una que suma sus casos.
export type MapBubble = Point & { id: string; cases: number }

export type MapHandle = {
  flyTo: (point: Point, zoom?: number) => void
  fitTo: (points: Point[]) => void
}

// Burbujas a menos de esta distancia en pantalla se dibujan como una sola.
const CLUSTER_PX = 54
const pinCache = new Map<string, L.DivIcon>()
const bubbleCache = new Map<string, L.DivIcon>()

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

const bubbleSize = (cases: number) => Math.round(Math.min(28 + Math.sqrt(cases) * 5, 70))

// Círculo de color con el número. Un grupo lleva un halo del mismo color; el elegido, un anillo oscuro.
function bubbleIcon(cases: number, color: string, group: boolean, selected: boolean) {
  const key = `${cases}|${color}|${group}|${selected}`
  let icon = bubbleCache.get(key)
  if (!icon) {
    const size = bubbleSize(cases) + (selected ? 6 : 0)
    const font = Math.max(12, Math.round(size * 0.38))
    const halo = group ? `0 0 0 6px ${color}55,` : ''
    icon = L.divIcon({
      className: 'map-bubble',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};color:#fff;`
        + `display:grid;place-items:center;font-family:inherit;font-weight:900;font-size:${font}px;line-height:1;cursor:pointer;`
        + `border:${selected ? 3 : 2}px solid ${selected ? '#102A2E' : '#fff'};box-shadow:${halo}0 2px 6px rgba(0,0,0,.3)">${cases}</div>`,
    })
    bubbleCache.set(key, icon)
  }
  return icon
}

type Cluster = { key: string; latitude: number; longitude: number; cases: number; members: MapBubble[] }

// Junta en pantalla las burbujas cercanas, de la de más casos a la de menos; el centro es el promedio ponderado.
function clusterize(map: L.Map, zoom: number, bubbles: MapBubble[]): Cluster[] {
  const groups: (Cluster & { px: L.Point })[] = []
  for (const b of [...bubbles].sort((x, y) => y.cases - x.cases)) {
    const px = map.project([b.latitude, b.longitude], zoom)
    const group = groups.find(g => g.px.distanceTo(px) <= CLUSTER_PX)
    if (group) {
      const total = group.cases + b.cases
      group.latitude = (group.latitude * group.cases + b.latitude * b.cases) / total
      group.longitude = (group.longitude * group.cases + b.longitude * b.cases) / total
      group.cases = total
      group.members.push(b)
      group.px = map.project([group.latitude, group.longitude], zoom)
    } else {
      groups.push({ key: b.id, latitude: b.latitude, longitude: b.longitude, cases: b.cases, members: [b], px })
    }
  }
  return groups
}

function MapEvents({ onClick, onZoom }: { onClick?: (point: Point) => void; onZoom: (zoom: number) => void }) {
  const map = useMapEvents({
    click: event => onClick?.({ latitude: event.latlng.lat, longitude: event.latlng.lng }),
    zoomend: () => onZoom(map.getZoom()),
  })
  return null
}

export default function MapView({ ref, markers, bubbles = [], bubbleColor = () => '#C81026', radius, selectedId, userLocation,
  userLabel = 'Tu ubicación', onMapClick, onMarkerClick, className = '', crosshair = false, focus }: {
  ref?: Ref<MapHandle>
  markers: MapMarker[]
  bubbles?: MapBubble[]
  // Color de una burbuja (o de un grupo) según sus casos.
  bubbleColor?: (cases: number) => string
  // Círculo alrededor de la ubicación del usuario (radio en metros).
  radius?: number
  selectedId?: string | null
  userLocation?: Point | null
  userLabel?: string
  onMapClick?: (point: Point) => void
  // Al tocar un marcador o una burbuja sola (no un grupo).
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
  const [currentZoom, setCurrentZoom] = useState(zoom)

  // Se agrupa por zoom (la proyección no cambia al mover el mapa, solo al acercar o alejar).
  const clusters = useMemo(() => map ? clusterize(map, currentZoom, bubbles) : [], [map, currentZoom, bubbles])

  // Un grupo se abre acercando el mapa hasta que sus burbujas se separan.
  function openCluster(cluster: Cluster) {
    if (cluster.members.length === 1) return onMarkerClick?.(cluster.members[0].id)
    const bounds = L.latLngBounds(cluster.members.map(m => [m.latitude, m.longitude]))
    map?.flyToBounds(bounds, { padding: [70, 70], maxZoom: Math.max(currentZoom + 2, 15), duration: 0.7 })
  }

  return (
    <MapContainer ref={setMap} center={center} zoom={zoom} className={'z-0 bg-[#E4EEEE] ' + className} scrollWheelZoom>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
      <MapEvents onClick={onMapClick} onZoom={setCurrentZoom} />
      {userLocation && radius && (
        <Circle center={[userLocation.latitude, userLocation.longitude]} radius={radius} interactive={false}
          pathOptions={{ color: '#1A73E8', weight: 2, dashArray: '6 6', fillColor: '#1A73E8', fillOpacity: 0.05 }} />
      )}
      {clusters.map(cluster => {
        const group = cluster.members.length > 1
        const selected = !group && cluster.members[0].id === selectedId
        return (
          <Marker key={`${currentZoom}-${cluster.key}`} position={[cluster.latitude, cluster.longitude]}
            icon={bubbleIcon(cluster.cases, bubbleColor(cluster.cases), group, selected)}
            title={group ? `${cluster.cases} casos en ${cluster.members.length} focos: toca para acercar` : `${cluster.cases} casos`}
            zIndexOffset={selected ? 1000 : cluster.cases}
            eventHandlers={{ click: () => openCluster(cluster) }} />
        )
      })}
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
          <Popup>{userLabel}</Popup>
        </CircleMarker>
      )}
    </MapContainer>
  )
}
