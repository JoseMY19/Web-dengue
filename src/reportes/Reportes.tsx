import { useEffect, useRef, useState } from 'react'
import { createReport, deleteReport, listReports, type Point, type Report } from '../api'
import MapView, { type MapHandle } from '../components/MapView'
import { Button, Card, Icon, LinkButton, Notice, PageHeader, Spinner } from '../components/ui'
import { currentPosition, googleMapsSearch, LocationError, reverseGeocode } from '../geo'

const RED = '#C81026'

export default function Reportes() {
  const [reports, setReports] = useState<Report[]>([])
  const [ready, setReady] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [editing, setEditing] = useState(false)
  const [point, setPoint] = useState<Point | null>(null)
  const [lookup, setLookup] = useState<{ point: Point; address: string } | null>(null)
  const [selected, setSelected] = useState<Report | null>(null)
  const [note, setNote] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState<'gps' | 'guardar' | 'eliminar' | null>(null)
  const [confirming, setConfirming] = useState(false)
  const map = useRef<MapHandle>(null)
  const operation = useRef<string | null>(null)

  useEffect(() => {
    let active = true
    listReports().then(items => {
      if (!active) return
      setReports(items)
      setSelected(items[0] ?? null)
      setReady(true)
    }).catch((error: Error) => {
      if (active) setMessage(error.message || 'No se pudieron cargar tus reportes.')
    })
    return () => { active = false }
  }, [attempt])

  // Al abrir, centra el mapa en el reporte más reciente.
  useEffect(() => {
    if (ready && reports[0]) map.current?.flyTo(reports[0])
  }, [ready]) // eslint-disable-line react-hooks/exhaustive-deps

  // Busca la dirección del punto marcado, con una pausa corta para no consultar en cada clic.
  useEffect(() => {
    if (!point) return
    let cancelled = false
    const controller = new AbortController()
    // Si Nominatim tarda, se cancela y el reporte se guarda sin dirección.
    const deadline = setTimeout(() => controller.abort(), 9000)
    const delay = setTimeout(async () => {
      let address = ''
      try { address = await reverseGeocode(point, controller.signal) } catch { /* sin dirección */ }
      clearTimeout(deadline)
      if (!cancelled) setLookup({ point, address })
    }, 350)
    return () => {
      cancelled = true
      clearTimeout(delay)
      clearTimeout(deadline)
      controller.abort()
    }
  }, [point])

  const addressPending = Boolean(point && lookup?.point !== point)
  const draftAddress = lookup?.point === point ? lookup.address : ''

  function startEdit() {
    setMessage('')
    setConfirming(false)
    setEditing(true)
  }

  function cancelEdit() {
    if (operation.current) return
    setEditing(false)
    setPoint(null)
    setNote('')
    setMessage('')
  }

  useEffect(() => {
    if (!editing) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') cancelEdit() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editing]) // eslint-disable-line react-hooks/exhaustive-deps

  async function useLocation() {
    if (operation.current) return
    operation.current = 'gps'
    setBusy('gps')
    setMessage('')
    try {
      const current = await currentPosition()
      setPoint(current)
      map.current?.flyTo(current)
    } catch (error) {
      setMessage(error instanceof LocationError && error.denied
        ? 'Puedes marcar el punto haciendo clic en el mapa o habilitar la ubicación en tu navegador.'
        : 'No se pudo obtener tu ubicación. Puedes elegir un punto en el mapa.')
    } finally {
      operation.current = null
      setBusy(null)
    }
  }

  async function save() {
    if (operation.current || !point || addressPending) return
    operation.current = 'guardar'
    setBusy('guardar')
    setMessage('')
    try {
      const report = await createReport(point, note, draftAddress)
      setReports(current => [report, ...current])
      setSelected(report)
      setEditing(false)
      setPoint(null)
      setNote('')
      map.current?.flyTo(report)
    } catch (error) {
      setMessage((error as Error).message || 'No se pudo guardar el reporte. Vuelve a intentarlo.')
    } finally {
      operation.current = null
      setBusy(null)
    }
  }

  async function remove() {
    if (operation.current || !selected) return
    operation.current = 'eliminar'
    setBusy('eliminar')
    setMessage('')
    try {
      await deleteReport(selected.id)
      const rest = reports.filter(report => report.id !== selected.id)
      setReports(rest)
      setSelected(rest[0] ?? null)
      setConfirming(false)
      if (rest[0]) map.current?.flyTo(rest[0])
    } catch (error) {
      setMessage((error as Error).message || 'No se pudo eliminar el reporte. Vuelve a intentarlo.')
    } finally {
      operation.current = null
      setBusy(null)
    }
  }

  if (!ready) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-5">
        {message ? <>
          <Notice>{message}</Notice>
          <Button onClick={() => { setMessage(''); setAttempt(attempt + 1) }}>Reintentar</Button>
        </> : <Spinner label="Cargando reportes" />}
      </div>
    )
  }

  const displayed = editing ? point : selected
  const addressText = editing
    ? draftAddress || 'Dirección no disponible.'
    : selected?.address || 'Este reporte no tiene una dirección guardada.'

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3.5 px-4.5 pt-4.5 pb-28 lg:pb-12">
      <PageHeader icon="pin" eyebrow={editing ? 'Nuevo reporte' : 'Fumigación y limpieza'}
        title={editing ? 'Reportar ubicación' : 'Mis reportes'}
        subtitle={editing ? 'Haz clic en el mapa para marcar el punto o usa tu ubicación actual.'
          : reports.length === 1 ? '1 ubicación guardada' : reports.length + ' ubicaciones guardadas'} />

      <div className="grid gap-3.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-start lg:gap-6">
        <div className="flex flex-col gap-3.5 lg:sticky lg:top-24">
          {editing
            ? <Button secondary icon="locate" disabled={Boolean(busy)} onClick={useLocation}>
                {busy === 'gps' ? 'Buscando ubicación…' : 'Usar mi ubicación'}
              </Button>
            : <Button icon="plus" onClick={startEdit}>Nuevo reporte</Button>}

          <Card flush title={editing ? 'Selecciona un punto' : 'Mapa de reportes'} icon="pin">
            <MapView ref={map} className="h-70 lg:h-[min(32rem,60vh)]" crosshair={editing}
              selectedId={editing ? null : selected?.id}
              markers={editing
                ? point ? [{ id: 'draft', ...point, color: RED }] : []
                : reports.map(report => ({ id: report.id, latitude: report.latitude, longitude: report.longitude, color: RED }))}
              onMapClick={coordinate => {
                if (!editing || operation.current) return
                setPoint(coordinate)
                setMessage('')
              }}
              onMarkerClick={id => {
                const report = !editing && reports.find(item => item.id === id)
                if (!report) return
                setSelected(report)
                setConfirming(false)
                setMessage('')
              }} />
          </Card>
        </div>

        <div className="flex flex-col gap-3.5">
          {displayed && (
            <Card>
              <div className="flex items-start gap-3">
                <span className="grid size-10.5 shrink-0 place-items-center rounded-[14px] bg-teal-soft"><Icon name="pin" /></span>
                <div className="flex flex-1 flex-col gap-0.5">
                  <h2 className="text-[17px] font-extrabold">{editing ? 'Dirección' : 'Ubicación guardada'}</h2>
                  <p aria-live="polite" className="text-[15px] leading-relaxed text-muted">
                    {editing && addressPending ? 'Buscando dirección…' : addressText}
                  </p>
                </div>
              </div>
              <span className="self-start rounded-full bg-teal-soft px-3 py-1 text-xs text-teal tabular-nums">
                {displayed.latitude.toFixed(5)}, {displayed.longitude.toFixed(5)}
              </span>
              {!editing && selected && <>
                <p className="text-[13px] text-muted">
                  {new Date(selected.createdAt).toLocaleDateString('es-PE')} · {selected.status === 'attended' ? 'Atendido' : 'Pendiente de atención'}
                </p>
                {selected.description && <p className="text-[15px] leading-relaxed text-muted">{selected.description}</p>}
                <LinkButton secondary icon="external" href={googleMapsSearch(selected)} target="_blank" rel="noopener noreferrer">
                  Abrir en Google Maps
                </LinkButton>
                {confirming
                  ? <div className="flex flex-col gap-2.5 rounded-2xl bg-[#FFF3F4] p-3.5">
                      <p className="font-bold">¿Quieres eliminar este reporte? No se puede deshacer.</p>
                      <div className="grid grid-cols-2 gap-2.5">
                        <Button secondary disabled={Boolean(busy)} onClick={() => setConfirming(false)}>Cancelar</Button>
                        <Button danger disabled={Boolean(busy)} onClick={remove}>
                          {busy === 'eliminar' ? 'Eliminando…' : 'Eliminar'}
                        </Button>
                      </div>
                    </div>
                  : <Button secondary danger disabled={Boolean(busy)} onClick={() => setConfirming(true)}>Eliminar reporte</Button>}
              </>}
            </Card>
          )}

          {message && <Notice>{message}</Notice>}

          {editing ? <>
            <Card title="Descripción opcional">
              <textarea aria-label="Descripción opcional" rows={3} maxLength={280} disabled={Boolean(busy)}
                placeholder="Ej. Agua acumulada en un terreno" value={note} onChange={event => setNote(event.target.value)}
                className="min-h-19 w-full resize-y rounded-xl border border-line bg-[#F4F9F9] px-3.5 py-3 text-ink outline-none
                  placeholder:text-muted focus:border-teal focus:bg-white" />
            </Card>
            <Button icon="check" onClick={save} disabled={Boolean(busy) || !point || addressPending}>
              {busy === 'guardar' ? 'Guardando…' : 'Guardar ubicación'}
            </Button>
            <Button secondary onClick={cancelEdit} disabled={Boolean(busy)}>Cancelar</Button>
          </> : <>
            {!selected && (
              <Card>
                <div className="flex items-start gap-3">
                  <span className="grid size-10.5 shrink-0 place-items-center rounded-[14px] bg-teal-soft"><Icon name="pin" /></span>
                  <div className="flex flex-col gap-0.5">
                    <h2 className="text-[17px] font-extrabold">Sin reportes todavía</h2>
                    <p className="text-[15px] text-muted">Pulsa «Nuevo reporte» para guardar tu primera ubicación.</p>
                  </div>
                </div>
              </Card>
            )}
            {reports.length > 1 && (
              <Card flush title="Todos mis reportes">
                <ul>
                  {reports.map((report, i) => (
                    <li key={report.id}>
                      <button type="button"
                        onClick={() => { setSelected(report); setConfirming(false); setMessage(''); map.current?.flyTo(report) }}
                        className={`flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#EEF5F5]
                          ${i > 0 ? 'border-t border-[#C9DADB]' : ''} ${selected?.id === report.id ? 'bg-[#F0F8F7]' : ''}`}>
                        <Icon name="pin" size={18} className="text-brand-red" />
                        <span className="flex flex-1 flex-col gap-0.5 overflow-hidden">
                          <span className="truncate text-[15px] font-bold">{report.address || `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`}</span>
                          <span className="text-[13px] text-muted">
                            {new Date(report.createdAt).toLocaleDateString('es-PE')} · {report.status === 'attended' ? 'Atendido' : 'Pendiente'}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </>}
        </div>
      </div>
    </div>
  )
}
