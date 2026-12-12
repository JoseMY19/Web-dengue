import { useMemo, useRef, useState } from 'react'
import type { Estado, Incidencia } from '../api'
import MapView, { type MapHandle } from '../components/MapView'
import { Button, Card, Icon, LinkButton, Notice, PageHeader, Spinner } from '../components/ui'
import { googleMapsSearch } from '../geo'
import { antiguedad, estados, fechaCorta, lugar, useIncidencias } from './datos'

type Filtro = 'todos' | Estado
const VISIBLES = 12

function EstadoChip({ estado }: { estado: Estado }) {
  const e = estados[estado]
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold"
      style={{ backgroundColor: e.fondo, color: e.texto }}>
      <Icon name={estado === 'attended' ? 'check' : 'clock'} size={13} className="" />{e.label}
    </span>
  )
}

export default function Incidencias({ inicial }: { inicial?: string }) {
  const { items, cargando, error, recargar, cambiarEstado } = useIncidencias()
  const [filtro, setFiltro] = useState<Filtro>(inicial ? 'todos' : 'pending')
  const [busqueda, setBusqueda] = useState('')
  const [recientes, setRecientes] = useState(true)
  const [seleccionId, setSeleccionId] = useState<string | null>(inicial ?? null)
  const [verTodos, setVerTodos] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const mapa = useRef<MapHandle>(null)

  const conteo = useMemo(() => ({
    todos: items.length,
    pending: items.filter(i => i.status === 'pending').length,
    attended: items.filter(i => i.status === 'attended').length,
  }), [items])

  const lista = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return items
      .filter(i => filtro === 'todos' || i.status === filtro)
      .filter(i => !texto || `${i.address ?? ''} ${i.description ?? ''}`.toLowerCase().includes(texto))
      .sort((a, b) => recientes ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt))
  }, [items, filtro, busqueda, recientes])

  const visibles = verTodos ? lista : lista.slice(0, VISIBLES)
  const detalle = items.find(i => i.id === seleccionId)

  function elegir(item: Incidencia) {
    setSeleccionId(item.id)
    setMensaje('')
    mapa.current?.flyTo(item)
  }

  async function alternarEstado(item: Incidencia) {
    setGuardando(true)
    setMensaje('')
    try {
      await cambiarEstado(item.id, item.status === 'pending' ? 'attended' : 'pending')
    } catch (e) {
      setMensaje((e as Error).message || 'No se pudo actualizar el estado.')
    } finally {
      setGuardando(false)
    }
  }

  if (cargando && !items.length) return <Spinner label="Cargando incidencias" />

  const filtros: { id: Filtro; label: string }[] = [
    { id: 'pending', label: 'Pendientes' },
    { id: 'attended', label: 'Atendidos' },
    { id: 'todos', label: 'Todos' },
  ]

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3.5 px-4.5 pt-4.5 pb-28 lg:pb-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader icon="inbox" eyebrow="Panel municipal" title="Incidencias"
          subtitle="Reportes de los vecinos para fumigación y limpieza. Márcalos como atendidos cuando se resuelvan." />
        <Button secondary icon="refresh" disabled={cargando} onClick={recargar} className="min-h-10 px-3.5 py-2">
          {cargando ? 'Actualizando…' : 'Actualizar'}
        </Button>
      </div>

      {error && <Notice>{error}</Notice>}

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:items-start lg:gap-6">
        <div className="flex flex-col gap-3.5 lg:sticky lg:top-24">
          <Card flush>
            <MapView ref={mapa} focus={items.find(i => i.id === inicial)} className="h-75 lg:h-[min(34rem,62vh)]" selectedId={seleccionId}
              markers={lista.map(i => ({ id: i.id, latitude: i.latitude, longitude: i.longitude, color: estados[i.status].color }))}
              onMarkerClick={id => { setSeleccionId(id); setMensaje('') }} />
            <div className="flex flex-wrap gap-3.5 px-4 py-3">
              {Object.values(estados).map(e => (
                <span key={e.label} className="flex items-center gap-1.5 text-[12.5px] font-semibold text-muted">
                  <span className="size-2.25 rounded-full" style={{ backgroundColor: e.color }} />{e.label}
                </span>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-3.5">
          {detalle && (
            <div key={detalle.id} className="animate-fade-up">
              <Card className="border-2 border-teal">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg leading-snug font-black tracking-tight">{lugar(detalle)}</h2>
                  <EstadoChip estado={detalle.status} />
                </div>
                <p className="text-[13px] text-muted">
                  Reportado el {fechaCorta(detalle.createdAt)} ({antiguedad(detalle.createdAt)})
                </p>
                {detalle.description
                  ? <p className="rounded-xl bg-[#F4F9F9] px-3.5 py-3 text-[15px] leading-relaxed">{detalle.description}</p>
                  : <p className="text-[14px] text-muted italic">Sin descripción.</p>}
                <div className="flex flex-wrap gap-2 text-xs text-teal tabular-nums">
                  <span className="rounded-full bg-teal-soft px-3 py-1">{detalle.latitude.toFixed(5)}, {detalle.longitude.toFixed(5)}</span>
                  <span className="rounded-full bg-teal-soft px-3 py-1" title={detalle.ownerId}>Vecino #{detalle.ownerId.slice(0, 8)}</span>
                </div>
                {mensaje && <Notice>{mensaje}</Notice>}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Button icon={detalle.status === 'pending' ? 'check' : 'clock'} secondary={detalle.status === 'attended'}
                    disabled={guardando} onClick={() => alternarEstado(detalle)}>
                    {guardando ? 'Guardando…' : detalle.status === 'pending' ? 'Marcar atendido' : 'Marcar pendiente'}
                  </Button>
                  <LinkButton secondary icon="external" href={googleMapsSearch(detalle)} target="_blank" rel="noopener noreferrer">
                    Google Maps
                  </LinkButton>
                </div>
              </Card>
            </div>
          )}

          <div role="radiogroup" aria-label="Estado" className="flex gap-1 rounded-[14px] bg-[#E3ECEC] p-1">
            {filtros.map(f => {
              const activo = f.id === filtro
              return (
                <button key={f.id} type="button" role="radio" aria-checked={activo}
                  onClick={() => { setFiltro(f.id); setVerTodos(false) }}
                  className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-[11px] text-[13.5px] transition
                    ${activo ? 'bg-white font-black text-teal shadow-[0_1px_3px_rgba(16,42,46,0.12)]' : 'font-bold text-muted hover:text-ink'}`}>
                  {f.label}
                  <span className="rounded-full bg-black/5 px-1.5 text-xs tabular-nums">{conteo[f.id]}</span>
                </button>
              )
            })}
          </div>

          <div className="flex gap-2">
            <label className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-white px-3.5 focus-within:border-teal">
              <Icon name="search" size={18} className="text-muted" />
              <input type="search" value={busqueda} onChange={e => { setBusqueda(e.target.value); setVerTodos(false) }}
                placeholder="Buscar por dirección o descripción" aria-label="Buscar incidencias"
                className="min-h-11 w-full bg-transparent text-[15px] outline-none placeholder:text-muted" />
            </label>
            <button type="button" onClick={() => setRecientes(r => !r)}
              className="min-h-11 shrink-0 rounded-xl border border-line bg-white px-3 text-[13px] font-bold text-teal hover:bg-[#F0F8F7]">
              {recientes ? 'Más recientes' : 'Más antiguos'}
            </button>
          </div>

          <Card flush>
            {lista.length ? (
              <ul>
                {visibles.map((item, i) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => elegir(item)}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#EEF5F5]
                        ${i > 0 ? 'border-t border-[#C9DADB]' : ''} ${seleccionId === item.id ? 'bg-[#F0F8F7]' : ''}`}>
                      <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: estados[item.status].color }} />
                      <span className="flex flex-1 flex-col gap-0.5 overflow-hidden">
                        <span className="truncate text-[15px] font-bold">{lugar(item)}</span>
                        <span className="truncate text-[13px] text-muted">
                          {antiguedad(item.createdAt)}{item.description ? ' · ' + item.description : ''}
                        </span>
                      </span>
                      <EstadoChip estado={item.status} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-6 text-center text-[15px] text-muted">
                {busqueda ? 'Ninguna incidencia coincide con la búsqueda.' : filtro === 'pending' ? 'No hay incidencias pendientes.' : 'No hay incidencias.'}
              </p>
            )}
            {lista.length > VISIBLES && (
              <button type="button" onClick={() => setVerTodos(v => !v)}
                className="flex min-h-13 w-full items-center justify-center border-t border-[#C9DADB] text-[15px] font-extrabold text-teal hover:bg-[#EEF5F5]">
                {verTodos ? 'Ver menos' : `Ver las ${lista.length} incidencias`}
              </button>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
