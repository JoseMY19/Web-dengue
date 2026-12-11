import type { Point } from './api'

// Centro de San Juan de Lurigancho, para abrir los mapas.
export const district: Point = { latitude: -11.9708, longitude: -77.0081 }
export const DISTRICT_ZOOM = 13

export class LocationError extends Error {
  readonly denied: boolean
  constructor(denied: boolean) {
    super(denied ? 'denied' : 'unavailable')
    this.denied = denied
  }
}

// Ubicación del navegador. Solo funciona en https o en localhost.
export function currentPosition(): Promise<Point> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new LocationError(false))
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      error => reject(new LocationError(error.code === error.PERMISSION_DENIED)),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 },
    )
  })
}

type NominatimAddress = Partial<Record<
  'road' | 'house_number' | 'pedestrian' | 'neighbourhood' | 'suburb' | 'quarter' | 'city_district' | 'city' | 'town' | 'state',
  string
>>

// Dirección aproximada de un punto con Nominatim (OpenStreetMap). Si falla, devuelve ''.
export async function reverseGeocode(point: Point, signal: AbortSignal): Promise<string> {
  const url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=es'
    + `&lat=${point.latitude}&lon=${point.longitude}`
  const response = await fetch(url, { signal })
  if (!response.ok) return ''
  const data = await response.json() as { address?: NominatimAddress, name?: string }
  const a = data.address ?? {}
  const street = [a.road ?? a.pedestrian, a.house_number].filter(Boolean).join(' ')
  const parts = [street || data.name, a.neighbourhood ?? a.suburb ?? a.quarter, a.city_district ?? a.town ?? a.city, a.state]
  const seen = new Set<string>()
  return parts.map(part => part?.trim()).filter((part): part is string => {
    if (!part) return false
    const key = part.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).join(', ')
}

export function distanceKm(a: Point, b: Point) {
  const rad = (x: number) => (x * Math.PI) / 180
  const dLat = rad(b.latitude - a.latitude)
  const dLon = rad(b.longitude - a.longitude)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

export function formatDistance(km: number) {
  return km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(1).replace('.', ',') + ' km'
}

export function googleMapsSearch(point: Point) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(point.latitude + ',' + point.longitude)
}

export function googleMapsDirections(point: Point) {
  return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(point.latitude + ',' + point.longitude)
}
