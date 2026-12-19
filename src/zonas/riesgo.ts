import { useRef, useState } from 'react'
import { ApiError, getNearbyRisk, type NivelRiesgo, type Periodo, type Point, type RiesgoCercano } from '../api'
import { currentPosition, LocationError } from '../geo'

export const nivelesFoco: Record<Exclude<NivelRiesgo, 'none'>, { label: string; color: string; fondo: string }> = {
  high: { label: 'Alto', color: '#C81026', fondo: '#FFE5E8' },
  medium: { label: 'Medio', color: '#E65100', fondo: '#FFEBD9' },
  low: { label: 'Bajo', color: '#C99700', fondo: '#FFF6D6' },
}

/** Color de una burbuja (un foco o la suma de varios) según sus casos. */
export function colorCasos(cases: number) {
  return nivelesFoco[cases >= 10 ? 'high' : cases >= 5 ? 'medium' : 'low'].color
}

const fecha = (dia: string, conAnio = true) => {
  const [y, m, d] = dia.split('-')
  return conAnio ? `${d}/${m}/${y}` : `${d}/${m}`
}

/** «Datos de la DGE (Minsa) del 12/11 al 12/12/2026 · corte semana 49». */
export function textoPeriodo(p: Periodo) {
  return `Datos de la DGE (Minsa) del ${fecha(p.periodFrom, false)} al ${fecha(p.periodTo)} · corte semana ${p.epiWeek}`
}

export function casosTexto(cases: number | null) {
  if (cases === null) return 'Pocos casos (1 o 2)'
  return cases === 1 ? '1 caso' : `${cases} casos`
}

/** Título y consejo según cuántos casos hay alrededor del punto consultado. */
export function mensajeRiesgo(r: RiesgoCercano, propio: boolean) {
  const donde = propio ? 'cerca de ti' : 'cerca de este punto'
  switch (r.level) {
    case 'high':
      return { titulo: `Cuidado: hay muchos casos de dengue ${donde}`, consejo: 'Hay transmisión activa en la zona. Elimina el agua acumulada, usa repelente y, si tienes fiebre, acude a un establecimiento de salud.' }
    case 'medium':
      return { titulo: `Hay casos de dengue ${donde}`, consejo: 'Revisa tu casa y la de tus vecinos: tapa los recipientes con agua y usa repelente, sobre todo al amanecer y al atardecer.' }
    case 'low':
      return { titulo: `Hay pocos casos de dengue ${donde}`, consejo: 'El riesgo es menor, pero el zancudo se mueve: sigue eliminando el agua acumulada.' }
    default:
      return { titulo: `No hay casos registrados ${donde}`, consejo: 'Que no haya casos no significa que no haya zancudos. Sigue previniendo.' }
  }
}

type Estado = 'inicio' | 'buscando' | 'listo' | 'error'

/**
 * Consulta los casos a 500 m de tu ubicación (GPS) o de un punto tocado en el mapa.
 * La ubicación solo viaja en esa consulta; no se guarda.
 */
export function useRiesgoCercano() {
  const [estado, setEstado] = useState<Estado>('inicio')
  const [punto, setPunto] = useState<Point | null>(null)
  const [propio, setPropio] = useState(true)
  const [riesgo, setRiesgo] = useState<RiesgoCercano | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [denegado, setDenegado] = useState(false)
  const consulta = useRef(0)

  async function buscar(obtener: () => Promise<Point>, esPropio: boolean) {
    const id = ++consulta.current
    setEstado('buscando')
    setMensaje('')
    try {
      const p = await obtener()
      if (id !== consulta.current) return
      setPunto(p)
      setPropio(esPropio)
      const r = await getNearbyRisk(p)
      if (id !== consulta.current) return
      setRiesgo(r)
      setEstado('listo')
    } catch (error) {
      if (id !== consulta.current) return
      setEstado('error')
      if (error instanceof LocationError) setDenegado(error.denied)
      setMensaje(error instanceof LocationError
        ? error.denied
          ? 'Sin permiso de ubicación no podemos ubicarte. Toca el mapa en tu barrio para ver los casos de esa zona.'
          : 'No se pudo obtener tu ubicación. Inténtalo de nuevo o toca el mapa en tu barrio.'
        : error instanceof ApiError && error.status === 404
          ? 'Todavía no hay datos de casos cargados. Vuelve a intentarlo más tarde.'
          : error instanceof Error ? error.message : 'Ocurrió un error inesperado.')
    }
  }

  return {
    estado, punto, propio, riesgo, mensaje, denegado,
    consultar: () => buscar(currentPosition, true),
    consultarEn: (p: Point) => buscar(async () => p, false),
  }
}
