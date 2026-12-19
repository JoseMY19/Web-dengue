import { useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, getDengueMap, type Foco, type MapaDengue } from '../api'
import MapView, { type MapHandle } from '../components/MapView'
import { Button, Card, Icon, Notice, PageHeader, Spinner, type IconName } from '../components/ui'
import { district, distanceKm, formatDistance } from '../geo'
import { casosTexto, colorCasos, mensajeRiesgo, nivelesFoco, textoPeriodo, useRiesgoCercano } from './riesgo'

type Modo = 'cerca' | 'todo'

const modos: { id: Modo; label: string; icon: IconName }[] = [
  { id: 'cerca', label: 'Cerca de mí', icon: 'locate' },
  { id: 'todo', label: 'Todo el distrito', icon: 'map' },
]

const RADIO_M = 500
const CERCA_KM = 1
const VISIBLES = 6

function FocoIcono({ foco }: { foco: Foco }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full text-[15px] font-black text-white tabular-nums shadow-[0_1px_3px_rgba(0,0,0,0.25)]"
      style={{ backgroundColor: nivelesFoco[foco.level].color }}>
      {foco.cases}
    </span>
  )
}

export default function Zonas({ onVerPostas }: { onVerPostas: () => void }) {
  const [datos, setDatos] = useState<MapaDengue | null>(null)
  const [error, setError] = useState('')
  const [modoElegido, setModo] = useState<Modo>('cerca')
  const [seleccionId, setSeleccionId] = useState<string | null>(null)
  const [verTodos, setVerTodos] = useState(false)
  const { estado, punto, propio, riesgo, mensaje, denegado, consultar, consultarEn } = useRiesgoCercano()
  // Sin permiso de ubicación (y sin punto tocado) no hay «cerca de mí»: se muestra todo el distrito.
  const modo: Modo = denegado && !punto ? 'todo' : modoElegido
  const mapa = useRef<MapHandle>(null)

  useEffect(() => {
    getDengueMap().then(setDatos).catch(e => setError(
      e instanceof ApiError && e.status === 404
        ? 'Todavía no hay datos de casos cargados. Vuelve a intentarlo más tarde.'
        : e instanceof Error ? e.message : 'No se pudo cargar el mapa.'))
    consultar()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Al ubicar (o tocar el mapa) se acerca a esa zona.
  useEffect(() => { if (punto) mapa.current?.flyTo(punto, 15) }, [punto])

  function ubicarme() {
    setModo('cerca')
    consultar()
  }

  function cambiarModo(nuevo: Modo) {
    setModo(nuevo)
    setVerTodos(false)
    setSeleccionId(null)
    // Todo el distrito: encuadra todos los focos, entren en una pantalla de celular o de PC.
    if (nuevo === 'todo') mapa.current?.fitTo(datos?.foci.length ? datos.foci : [district])
    else if (punto) mapa.current?.flyTo(punto, 15)
    else ubicarme()
  }

  // En «cerca» solo los focos a menos de 1 km, del más cercano al más lejano; en «todo», los de más casos primero.
  const lista = useMemo(() => {
    const focos = (datos?.foci ?? []).map(f => ({ ...f, km: punto ? distanceKm(punto, f) : null }))
    if (modo === 'cerca' && punto) return focos.filter(f => f.km! <= CERCA_KM).sort((a, b) => a.km! - b.km!)
    return focos
  }, [datos, punto, modo])

  const visibles = verTodos ? lista : lista.slice(0, VISIBLES)
  const burbujas = useMemo(() => lista.map(f => ({ id: f.id, latitude: f.latitude, longitude: f.longitude, cases: f.cases })), [lista])

  function elegir(foco: Foco) {
    setSeleccionId(foco.id)
    mapa.current?.flyTo(foco, 16)
  }

  const nivel = riesgo && riesgo.level !== 'none' ? nivelesFoco[riesgo.level] : null
  const aviso = riesgo ? mensajeRiesgo(riesgo, propio) : null

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3.5 px-4.5 pt-4.5 pb-28 lg:pb-12">
      <PageHeader icon="map" eyebrow="Mapa de casos" title="Dengue en tu zona"
        subtitle="Mira dónde se están notificando casos de dengue en San Juan de Lurigancho y qué tan cerca están de ti." />

      <div className="grid gap-3.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:grid-rows-[auto_auto_1fr] lg:items-start lg:gap-x-6">
        {/* Aviso: lo primero en el celular; a la derecha en PC. */}
        <div className="lg:col-start-2 lg:row-start-1">
          {riesgo && aviso ? (
            <div key={`${riesgo.cases}-${punto?.latitude}`} className="flex animate-fade-up flex-col gap-1.5 rounded-[22px] border-l-[6px] p-4.5 shadow-card"
              style={{ backgroundColor: nivel?.fondo ?? '#E8F4F2', borderLeftColor: nivel?.color ?? '#076779' }}>
              <p className="text-[17px] leading-snug font-black" style={{ color: nivel?.color ?? '#076779' }}>{aviso.titulo}</p>
              <p className="text-[15px] font-extrabold">{casosTexto(riesgo.cases)} a menos de {riesgo.radiusMeters} m</p>
              <p className="text-[14px] leading-relaxed text-muted">{aviso.consejo}</p>
              {!propio && (
                <button type="button" onClick={ubicarme} className="self-start text-[13.5px] font-extrabold text-teal underline-offset-2 hover:underline">
                  Volver a mi ubicación
                </button>
              )}
            </div>
          ) : (
            <Card>
              <p className="text-[15px] leading-relaxed text-muted">
                {estado === 'buscando' ? 'Buscando tu ubicación…' : 'Activa tu ubicación o toca el mapa en tu barrio para ver cuántos casos hay a 500 m.'}
              </p>
              {estado !== 'buscando' && <Button icon="locate" onClick={ubicarme}>Usar mi ubicación</Button>}
            </Card>
          )}
          {mensaje && <div className="mt-3"><Notice>{mensaje}</Notice></div>}
        </div>

        {/* Selector y mapa. */}
        <div className="flex flex-col gap-3.5 lg:sticky lg:top-24 lg:col-start-1 lg:row-span-3 lg:row-start-1">
          <div role="radiogroup" aria-label="Qué mostrar" className="flex gap-1 rounded-[14px] bg-[#E3ECEC] p-1">
            {modos.map(m => {
              const activo = m.id === modo
              return (
                <button key={m.id} type="button" role="radio" aria-checked={activo} onClick={() => cambiarModo(m.id)}
                  className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-[11px] text-[13.5px] transition
                    ${activo ? 'bg-white font-black text-teal shadow-[0_1px_3px_rgba(16,42,46,0.12)]' : 'font-bold text-muted hover:text-ink'}`}>
                  <Icon name={m.icon} size={16} className="" />
                  {m.label}
                </button>
              )
            })}
          </div>

          <Card flush>
            <MapView ref={mapa} className="h-[min(26rem,60vh)] lg:h-[min(36rem,68vh)]" markers={[]}
              bubbles={burbujas} bubbleColor={colorCasos}
              selectedId={seleccionId} onMarkerClick={id => { const f = lista.find(x => x.id === id); if (f) elegir(f) }}
              userLocation={punto} userLabel={propio ? 'Tu ubicación' : 'Punto consultado'} radius={punto ? RADIO_M : undefined}
              onMapClick={p => { setSeleccionId(null); setModo('cerca'); consultarEn(p) }} />
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 px-4 py-3 text-[12.5px] font-semibold text-muted">
              {(['high', 'medium', 'low'] as const).map(n => (
                <span key={n} className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full" style={{ backgroundColor: nivelesFoco[n].color }} />
                  {n === 'high' ? '10 o más casos' : n === 'medium' ? '5 a 9' : '3 a 4'}
                </span>
              ))}
              <span className="w-full text-[12px] font-normal">El número es la cantidad de casos. Toca una burbuja con halo para acercarte y ver sus focos.</span>
            </div>
          </Card>
          <p className="-mt-1.5 px-1 text-center text-[12.5px] text-muted">Toca el mapa para ver los casos alrededor de cualquier punto.</p>
        </div>

        {/* Lista de focos. */}
        <div className="flex flex-col gap-3.5 lg:col-start-2 lg:row-start-2">
          {error && <Notice>{error}</Notice>}
          {!datos && !error && <Spinner label="Cargando casos…" />}
          {datos && (
            <Card flush title={modo === 'cerca' && punto ? (propio ? 'Focos cerca de ti' : 'Focos cerca de este punto') : 'Focos con más casos'}
              aside={<span className="min-w-7 rounded-full bg-teal-soft px-2 py-0.5 text-center text-[13px] font-black text-teal tabular-nums">{lista.length}</span>}>
              {lista.length === 0 ? (
                <p className="px-4 pb-4 text-[14.5px] leading-relaxed text-muted">
                  No hay focos a menos de {CERCA_KM} km. Puede haber casos aislados: el aviso de arriba los cuenta.
                </p>
              ) : (
                <ul>
                  {visibles.map((foco, i) => (
                    <li key={foco.id}>
                      <button type="button" onClick={() => elegir(foco)}
                        className={`flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#EEF5F5]
                          ${i > 0 ? 'border-t border-[#C9DADB]' : ''} ${seleccionId === foco.id ? 'bg-[#F0F8F7]' : ''}`}>
                        <FocoIcono foco={foco} />
                        <span className="flex flex-1 flex-col gap-0.5">
                          <span className="text-[15px] font-bold">{casosTexto(foco.cases)}</span>
                          <span className="text-[13px] text-muted">Foco de riesgo {nivelesFoco[foco.level].label.toLowerCase()}</span>
                        </span>
                        {foco.km != null && <span className="text-[13px] font-extrabold text-teal tabular-nums">a {formatDistance(foco.km)}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {lista.length > VISIBLES && (
                <button type="button" onClick={() => setVerTodos(v => !v)}
                  className="flex min-h-13 w-full items-center justify-center border-t border-[#C9DADB] text-[15px] font-extrabold text-teal hover:bg-[#EEF5F5]">
                  {verTodos ? 'Ver menos' : `Ver los ${lista.length} focos`}
                </button>
              )}
            </Card>
          )}
          <Button secondary icon="hospital" onClick={onVerPostas}>Ver la posta más cercana</Button>
        </div>

        {datos && (
          <div className="lg:col-start-2 lg:row-start-3">
            <Card title="Sobre estos datos" icon="clock">
              <ul className="flex list-disc flex-col gap-2 pl-4.5 text-[14px] leading-relaxed text-muted">
                <li><strong className="text-ink">{datos.totalNotified} casos notificados</strong> en el distrito ({datos.locatedCases} con domicilio ubicado). {textoPeriodo(datos)}.</li>
                <li>Un foco junta los casos que están a menos de {datos.focusRadiusMeters} m entre sí. Al alejar el mapa, los focos cercanos se suman en una burbuja.</li>
                <li>Para proteger a las familias no se muestran casos uno por uno: el mapa muestra los {datos.casesInFoci} casos que forman focos de {datos.minFocusCases} o más. Los casos aislados sí se cuentan en el aviso «a menos de 500 m».</li>
              </ul>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
