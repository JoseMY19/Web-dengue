// Cliente del backend de Alerta Dengue SJL (mismo API que la app móvil).
// En producción VITE_API_URL es /api/v1 (Nginx lo reenvía al backend); en desarrollo, el backend local en el puerto 3011.
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3011/api/v1').replace(/\/+$/, '')
const TIMEOUT_MS = 15000
const SESSION_KEY = 'alerta-dengue-session'

export type User = { id: string; fullName: string; email: string; role: 'user' | 'admin' }
export type Point = { latitude: number; longitude: number }
export type Report = Point & {
  id: string
  address: string | null
  description: string | null
  status: 'pending' | 'attended'
  createdAt: string
}

export class ApiError extends Error {
  readonly status: number
  constructor(message: string, status = 0) {
    super(message)
    this.status = status
  }
}

// La sesión se guarda en sessionStorage: sobrevive a recargar la página, pero se borra al cerrar la pestaña.
let token: string | null = readToken()
let onUnauthorized = () => {}

function readToken() {
  try { return sessionStorage.getItem(SESSION_KEY) } catch { return null }
}

function writeToken(value: string | null) {
  token = value
  try {
    if (value) sessionStorage.setItem(SESSION_KEY, value)
    else sessionStorage.removeItem(SESSION_KEY)
  } catch { /* almacenamiento bloqueado: la sesión queda solo en memoria */ }
}

export function hasSession() {
  return Boolean(token)
}

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

export function endSession() {
  writeToken(null)
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  let response: Response
  try {
    response = await fetch(BASE_URL + path, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.')
  } finally {
    clearTimeout(timer)
  }

  if (response.status === 204) return null as T
  const data = await response.json().catch(() => null)
  if (response.ok) return data as T

  // Sesión vencida con un token vigente (no en el login, donde 401 son credenciales incorrectas).
  if (response.status === 401 && token) {
    writeToken(null)
    onUnauthorized()
    throw new ApiError('Tu sesión venció. Inicia sesión de nuevo.', 401)
  }
  const message = typeof data?.message === 'string' ? data.message
    : response.status === 429 ? 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
    : 'Ocurrió un error inesperado. Inténtalo de nuevo.'
  throw new ApiError(message, response.status)
}

type AuthResult = { user: User; accessToken: string }

function startSession(result: AuthResult) {
  writeToken(result.accessToken)
  return result.user
}

export async function register(fullName: string, email: string, password: string) {
  return startSession(await request<AuthResult>('POST', '/auth/register', { fullName, email, password }))
}

export async function login(email: string, password: string) {
  return startSession(await request<AuthResult>('POST', '/auth/login', { email, password }))
}

export function currentUser() {
  return request<User>('GET', '/auth/me')
}

export async function listReports() {
  const { items } = await request<{ items: Report[] }>('GET', '/reports')
  return items
}

export function createReport(point: Point, description: string, address: string) {
  return request<Report>('POST', '/reports', {
    latitude: point.latitude,
    longitude: point.longitude,
    address: address ? address.slice(0, 300) : null,
    description: description.trim() || null,
  })
}

export async function deleteReport(id: string) {
  await request<null>('DELETE', '/reports/' + id)
}

// Panel municipal (solo administradores): todos los reportes de los vecinos.
export type Incidencia = Report & { ownerId: string }
export type Estado = Report['status']

export async function listAllReports() {
  const { items } = await request<{ total: number; items: Incidencia[] }>('GET', '/admin/reports')
  return items
}

export function changeReportStatus(id: string, status: Estado) {
  return request<Incidencia>('PATCH', `/admin/reports/${id}/status`, { status })
}

// Mapa de dengue: casos de la DGE agrupados en focos. El backend nunca envía casos uno por uno.
export type NivelRiesgo = 'none' | 'low' | 'medium' | 'high'
export type Periodo = {
  source: string
  cutoffDate: string
  epiWeek: number
  periodFrom: string
  periodTo: string
  totalNotified: number
}
// Foco: casos a menos de 200 m entre sí; el punto es el centro del grupo, no una vivienda.
export type Foco = Point & { id: string; cases: number; level: Exclude<NivelRiesgo, 'none'> }
export type MapaDengue = Periodo & {
  locatedCases: number
  // Casos dentro de un foco publicado: los que muestra el mapa.
  casesInFoci: number
  focusRadiusMeters: number
  minFocusCases: number
  foci: Foco[]
}
// cases es null cuando hay 1 o 2 casos: se muestra como «pocos casos».
export type RiesgoCercano = Periodo & { radiusMeters: number; level: NivelRiesgo; cases: number | null }

export function getDengueMap() {
  return request<MapaDengue>('GET', '/dengue-zones')
}

export function getNearbyRisk(point: Point) {
  return request<RiesgoCercano>('GET', `/dengue-zones/near?latitude=${point.latitude}&longitude=${point.longitude}`)
}
