import { useCallback, useEffect, useState } from 'react'
import { changeReportStatus, listAllReports, type Estado, type Incidencia } from '../api'

// Colores e iconos de estado: siempre van con texto, nunca solo el color.
export const estados: Record<Estado, { label: string; color: string; fondo: string; texto: string }> = {
  pending: { label: 'Pendiente', color: '#C81026', fondo: '#FFE9EC', texto: '#9E0C1E' },
  attended: { label: 'Atendido', color: '#2E7D32', fondo: '#E5F3E6', texto: '#1F5E23' },
}

const DIA = 86_400_000

export function diasDesde(fecha: string, ahora = Date.now()) {
  return Math.max(0, Math.floor((ahora - new Date(fecha).getTime()) / DIA))
}

export function antiguedad(fecha: string) {
  const dias = diasDesde(fecha)
  return dias === 0 ? 'hoy' : dias === 1 ? 'hace 1 día' : `hace ${dias} días`
}

export function fechaCorta(fecha: string) {
  return new Date(fecha).toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function lugar(incidencia: Incidencia) {
  return incidencia.address || `${incidencia.latitude.toFixed(4)}, ${incidencia.longitude.toFixed(4)}`
}

// Todas las incidencias del distrito, con recarga y cambio de estado.
export function useIncidencias() {
  const [items, setItems] = useState<Incidencia[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true
    setCargando(true)
    setError('')
    listAllReports()
      .then(lista => { if (activo) setItems(lista) })
      .catch((e: Error) => { if (activo) setError(e.message || 'No se pudieron cargar las incidencias.') })
      .finally(() => { if (activo) setCargando(false) })
    return () => { activo = false }
  }, [intento])

  const recargar = useCallback(() => setIntento(n => n + 1), [])

  const cambiarEstado = useCallback(async (id: string, estado: Estado) => {
    const actualizada = await changeReportStatus(id, estado)
    setItems(lista => lista.map(item => item.id === id ? actualizada : item))
    return actualizada
  }, [])

  return { items, cargando, error, recargar, cambiarEstado }
}
