import { useEffect, useMemo, useRef, useState } from 'react'
import type { Point } from '../api'
import MapView, { type MapHandle } from '../components/MapView'
import { Button, Card, Icon, LinkButton, Notice, PageHeader, type IconName } from '../components/ui'
import { currentPosition, distanceKm, formatDistance, googleMapsDirections, LocationError } from '../geo'
import type { FiltroPostas } from '../sintomas/Sintomas'
import { establecimientos, fuente, type Entidad, type Establecimiento } from './establecimientos'

const filtros: { id: FiltroPostas; label: string; icon: IconName }[] = [
  { id: 'todos', label: 'Todos', icon: 'hospital' },
  { id: 'hospitales', label: 'Hospitales', icon: 'alert' },
  { id: 'vacunacion', label: 'Vacunación', icon: 'syringe' },
]

const RED = '#C81026'
const colores: Record<Entidad, string> = { MINSA: '#076779', EsSalud: '#1565C0', SISOL: '#7B1FA2', Municipal: '#E65100' }
const VISIBLES = 8

function tipo(lugar: Establecimiento) {
  if (lugar.hospital) return 'Hospital · ' + lugar.entidad
  return lugar.entidad === 'SISOL' ? 'Centro médico SISOL' : lugar.entidad === 'EsSalud' ? 'EsSalud (asegurados)' : 'Establecimiento ' + lugar.entidad
}

function color(lugar: Establecimiento) {
  return lugar.hospital ? RED : colores[lugar.entidad]
}

function LugarIcono({ lugar, grande = false }: { lugar: Establecimiento; grande?: boolean }) {
  return (
    <span className={`grid shrink-0 place-items-center ${grande ? 'size-11.5 rounded-[14px]' : 'size-9.5 rounded-xl'} ${lugar.hospital ? 'bg-[#FFE5E8]' : 'bg-teal-soft'}`}
      style={{ color: color(lugar) }}>
      <Icon name={lugar.hospital ? 'alert' : 'hospital'} size={grande ? 22 : 18} className="" />
    </span>
  )
}

export default function Postas({ filtroInicial = 'todos', ubicarAlAbrir = false }: { filtroInicial?: FiltroPostas; ubicarAlAbrir?: boolean }) {
  const [filtro, setFiltro] = useState<FiltroPostas>(filtroInicial)
  const [yo, setYo] = useState<Point | null>(null)
  const [seleccionId, setSeleccionId] = useState<string | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [verTodos, setVerTodos] = useState(false)
  const mapa = useRef<MapHandle>(null)
  const enCurso = useRef(false)

  const lista = useMemo(() => {
    const filtrados = establecimientos.filter(e =>
      filtro === 'hospitales' ? e.hospital : filtro === 'vacunacion' ? e.vacunacion : true)
    const conDistancia = filtrados.map(e => ({ ...e, km: yo ? distanceKm(yo, e) : null }))
    if (yo) conDistancia.sort((a, b) => a.km! - b.km!)
    return conDistancia
  }, [filtro, yo])

  const visibles = verTodos ? lista : lista.slice(0, VISIBLES)
  const detalle = lista.find(e => e.id === seleccionId)

  async function ubicarme() {
    if (enCurso.current) return
    enCurso.current = true
    setBuscando(true)
    setMensaje('')
    try {
      setYo(await currentPosition())
    } catch (error) {
      setMensaje(error instanceof LocationError && error.denied
        ? 'Sin permiso de ubicación no podemos ordenar por cercanía. Puedes buscar en el mapa o habilitarlo en tu navegador.'
        : 'No se pudo obtener tu ubicación. Inténtalo de nuevo o busca en el mapa.')
    } finally {
      enCurso.current = false
      setBuscando(false)
    }
  }

  useEffect(() => { if (ubicarAlAbrir) ubicarme() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Al conocer la ubicación o cambiar el filtro, muestra al usuario y los 3 lugares más cercanos.
  useEffect(() => {
    if (!yo || !lista.length) return
    const cercanos = lista.slice(0, 3)
    setSeleccionId(cercanos[0].id)
    mapa.current?.fitTo([yo, ...cercanos])
  }, [yo, filtro]) // eslint-disable-line react-hooks/exhaustive-deps

  function elegir(lugar: Establecimiento) {
    setSeleccionId(lugar.id)
    mapa.current?.flyTo(lugar)
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3.5 px-4.5 pt-4.5 pb-28 lg:pb-12">
      <PageHeader icon="hospital" eyebrow="Atención cercana" title="Postas y vacunación"
        subtitle="Encuentra el establecimiento de salud público más cercano a ti en San Juan de Lurigancho." />

      <div className="grid gap-3.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-start lg:gap-6">
        <div className="flex flex-col gap-3.5 lg:sticky lg:top-24">
          <div role="radiogroup" aria-label="Tipo de establecimiento" className="flex gap-1 rounded-[14px] bg-[#E3ECEC] p-1">
            {filtros.map(f => {
              const activo = f.id === filtro
              return (
                <button key={f.id} type="button" role="radio" aria-checked={activo}
                  onClick={() => { setFiltro(f.id); setVerTodos(false); setSeleccionId(null) }}
                  className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-[11px] text-[13.5px] transition
                    ${activo ? 'bg-white font-black text-teal shadow-[0_1px_3px_rgba(16,42,46,0.12)]' : 'font-bold text-muted hover:text-ink'}`}>
                  <Icon name={f.icon} size={16} className="" />
                  {f.label}
                </button>
              )
            })}
          </div>

          <Button icon="locate" secondary={Boolean(yo)} disabled={buscando} onClick={ubicarme}>
            {buscando ? 'Buscando tu ubicación…' : yo ? 'Actualizar mi ubicación' : 'Buscar los más cercanos a mí'}
          </Button>
          {mensaje && <Notice>{mensaje}</Notice>}

          {filtro === 'vacunacion' && (
            <div className="flex gap-3 rounded-2xl bg-teal-soft p-3.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-white"><Icon name="syringe" size={18} /></span>
              <p className="text-sm leading-normal">
                Los establecimientos del MINSA aplican las vacunas del esquema nacional. La vacuna contra el dengue se aplica
                según las campañas y edades que indique el MINSA: confirma la disponibilidad en el establecimiento o llamando al 113.
              </p>
            </div>
          )}

          <Card flush>
            <MapView ref={mapa} className="h-75 lg:h-[min(30rem,55vh)]" userLocation={yo} selectedId={seleccionId}
              markers={lista.map(lugar => ({
                id: lugar.id, latitude: lugar.latitude, longitude: lugar.longitude,
                title: lugar.nombre, description: tipo(lugar), color: color(lugar),
              }))}
              onMarkerClick={setSeleccionId} />
            <div className="flex flex-wrap gap-3.5 px-4 py-3">
              {[['Hospital', RED], ['MINSA', colores.MINSA], ['SISOL', colores.SISOL], ['EsSalud', colores.EsSalud]].map(([label, c]) => (
                <span key={label} className="flex items-center gap-1.5 text-[12.5px] font-semibold text-muted">
                  <span className="size-2.25 rounded-full" style={{ backgroundColor: c }} />{label}
                </span>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-3.5">
          {detalle && (
            <div key={detalle.id} className="animate-fade-up">
              <Card className="border-2 border-teal">
                <div className="flex items-center gap-3">
                  <LugarIcono lugar={detalle} grande />
                  <div className="flex flex-1 flex-col gap-0.5">
                    <h2 className="text-lg font-black tracking-tight">{detalle.nombre}</h2>
                    <p className="text-[13px] leading-snug text-muted">{tipo(detalle)}{detalle.direccion ? ' · ' + detalle.direccion : ''}</p>
                  </div>
                </div>
                {detalle.km != null && (
                  <span className="flex items-center gap-1.5 self-start rounded-full bg-teal-soft px-3 py-1.5 text-[13px] font-extrabold text-teal">
                    <Icon name="pin" size={14} />A {formatDistance(detalle.km)} de ti en línea recta
                  </span>
                )}
                <LinkButton icon="route" href={googleMapsDirections(detalle)} target="_blank" rel="noopener noreferrer">
                  Cómo llegar
                </LinkButton>
              </Card>
            </div>
          )}

          <Card flush title={yo ? 'Más cercanos a ti' : 'Establecimientos'}
            aside={<span className="min-w-7 rounded-full bg-teal-soft px-2 py-0.5 text-center text-[13px] font-black text-teal tabular-nums">{lista.length}</span>}>
            <ul>
              {visibles.map((lugar, i) => (
                <li key={lugar.id} className="animate-fade-up" style={{ animationDelay: Math.min(i, VISIBLES) * 45 + 'ms' }}>
                  <button type="button" onClick={() => elegir(lugar)}
                    className={`flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#EEF5F5]
                      ${i > 0 ? 'border-t border-[#C9DADB]' : ''} ${detalle?.id === lugar.id ? 'bg-[#F0F8F7]' : ''}`}>
                    <LugarIcono lugar={lugar} />
                    <span className="flex flex-1 flex-col gap-0.5">
                      <span className="text-[15px] font-bold">{lugar.nombre}</span>
                      <span className="text-[13px] text-muted">{tipo(lugar)}</span>
                    </span>
                    {lugar.km != null && <span className="text-[13px] font-extrabold text-teal tabular-nums">{formatDistance(lugar.km)}</span>}
                  </button>
                </li>
              ))}
            </ul>
            {lista.length > VISIBLES && (
              <button type="button" onClick={() => setVerTodos(v => !v)}
                className="flex min-h-13 w-full items-center justify-center border-t border-[#C9DADB] text-[15px] font-extrabold text-teal hover:bg-[#EEF5F5]">
                {verTodos ? 'Ver menos' : `Ver los ${lista.length} establecimientos`}
              </button>
            )}
          </Card>
          <p className="text-center text-[11.5px] text-muted">Datos de establecimientos: {fuente}</p>
        </div>
      </div>
    </div>
  )
}
