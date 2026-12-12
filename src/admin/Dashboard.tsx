import { useMemo, useState } from 'react'
import MapView from '../components/MapView'
import { Button, Card, Icon, Notice, PageHeader, Spinner, type IconName } from '../components/ui'
import { antiguedad, diasDesde, estados, lugar, useIncidencias } from './datos'

const DIAS_GRAFICO = 14

function Kpi({ icon, label, valor, detalle, tono = 'text-teal' }: { icon: IconName; label: string; valor: number | string; detalle?: string; tono?: string }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-[20px] bg-white p-4 shadow-card">
      <span className="flex items-center gap-2 text-[13px] font-extrabold tracking-wide text-muted uppercase">
        <Icon name={icon} size={17} className={tono} />{label}
      </span>
      <span className="text-4xl font-black tracking-tight tabular-nums">{valor}</span>
      {detalle && <span className="text-[13px] text-muted">{detalle}</span>}
    </div>
  )
}

// Reportes recibidos por día (una sola serie: sin leyenda, el título la nombra).
function GraficoDiario({ dias }: { dias: { fecha: Date; total: number }[] }) {
  const [activo, setActivo] = useState<number | null>(null)
  const maximo = Math.max(1, ...dias.map(d => d.total))
  const tope = Math.max(2, Math.ceil(maximo / 2) * 2)
  const etiqueta = (fecha: Date) => fecha.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })

  return (
    <div className="flex flex-col gap-2">
      <div className="relative h-44">
        {[tope, tope / 2, 0].map((valor, i) => (
          <div key={valor} className="absolute inset-x-0 flex items-center gap-2" style={{ top: `${i * 50}%` }}>
            <span className="w-5 -translate-y-1/2 text-right text-[11px] text-muted tabular-nums">{valor}</span>
            <span className={`h-px flex-1 -translate-y-1/2 ${valor === 0 ? 'bg-[#B9CDCF]' : 'bg-[#E3ECEC]'}`} />
          </div>
        ))}
        <div className="absolute inset-y-0 right-0 left-7 flex items-end gap-0.5" onMouseLeave={() => setActivo(null)}>
          {dias.map((dia, i) => (
            <div key={i} className="relative flex h-full flex-1 items-end justify-center"
              onMouseEnter={() => setActivo(i)} onFocus={() => setActivo(i)} onBlur={() => setActivo(null)}
              tabIndex={0} aria-label={`${etiqueta(dia.fecha)}: ${dia.total} reportes`}>
              <div className={`w-full max-w-7 rounded-t transition-colors ${activo === i ? 'bg-[#055766]' : 'bg-teal'}`}
                style={{ height: dia.total ? `${(dia.total / tope) * 100}%` : 0 }} />
              {activo === i && (
                <div className="pointer-events-none absolute bottom-full z-10 mb-1 rounded-lg bg-ink px-2.5 py-1.5 text-center text-xs whitespace-nowrap text-white shadow-lg">
                  <strong className="block tabular-nums">{dia.total} {dia.total === 1 ? 'reporte' : 'reportes'}</strong>
                  {etiqueta(dia.fecha)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="ml-7 flex justify-between text-[11px] text-muted">
        <span>{etiqueta(dias[0].fecha)}</span>
        <span>{etiqueta(dias[Math.floor(dias.length / 2)].fecha)}</span>
        <span>Hoy</span>
      </div>
    </div>
  )
}

export default function Dashboard({ onAbrir }: { onAbrir: (id?: string) => void }) {
  const { items, cargando, error, recargar } = useIncidencias()

  const datos = useMemo(() => {
    const pendientes = items.filter(i => i.status === 'pending')
    const atendidos = items.length - pendientes.length
    const semana = items.filter(i => diasDesde(i.createdAt) < 7).length
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    const dias = Array.from({ length: DIAS_GRAFICO }, (_, k) => {
      const fecha = new Date(hoy)
      fecha.setDate(hoy.getDate() - (DIAS_GRAFICO - 1 - k))
      return { fecha, total: 0 }
    })
    for (const item of items) {
      const dia = new Date(item.createdAt)
      dia.setHours(0, 0, 0, 0)
      const k = Math.round((dia.getTime() - dias[0].fecha.getTime()) / 86_400_000)
      if (k >= 0 && k < DIAS_GRAFICO) dias[k].total++
    }
    const antiguos = [...pendientes].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(0, 5)
    const espera = pendientes.length
      ? Math.round(pendientes.reduce((s, i) => s + diasDesde(i.createdAt), 0) / pendientes.length) : 0
    return { pendientes: pendientes.length, atendidos, semana, dias, antiguos, espera,
      avance: items.length ? Math.round((atendidos / items.length) * 100) : 0 }
  }, [items])

  if (cargando && !items.length) return <Spinner label="Cargando panel" />

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3.5 px-4.5 pt-4.5 pb-28 lg:pb-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader icon="chart" eyebrow="Panel municipal" title="Dashboard"
          subtitle="Resumen de los reportes de criaderos enviados por los vecinos." />
        <Button secondary icon="refresh" disabled={cargando} onClick={recargar} className="min-h-10 px-3.5 py-2">
          {cargando ? 'Actualizando…' : 'Actualizar'}
        </Button>
      </div>

      {error && <Notice>{error}</Notice>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi icon="inbox" label="Total" valor={items.length} detalle="reportes recibidos" />
        <Kpi icon="clock" label="Pendientes" valor={datos.pendientes} tono="text-brand-red"
          detalle={datos.pendientes ? `espera promedio: ${datos.espera} ${datos.espera === 1 ? 'día' : 'días'}` : 'nada por atender'} />
        <Kpi icon="check" label="Atendidos" valor={datos.atendidos} tono="text-[#2E7D32]" detalle={`${datos.avance}% del total`} />
        <Kpi icon="pulse" label="Últimos 7 días" valor={datos.semana} detalle="reportes nuevos" />
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
        <div className="flex flex-col gap-3.5">
          <Card title={`Reportes por día · últimos ${DIAS_GRAFICO} días`} icon="chart">
            <GraficoDiario dias={datos.dias} />
          </Card>

          <Card flush title="Mapa de incidencias" icon="pin"
            aside={<span className="flex gap-3 text-[12.5px] font-semibold text-muted">
              {Object.values(estados).map(e => (
                <span key={e.label} className="flex items-center gap-1.5"><span className="size-2.25 rounded-full" style={{ backgroundColor: e.color }} />{e.label}</span>
              ))}
            </span>}>
            <MapView className="h-80"
              markers={items.map(i => ({ id: i.id, latitude: i.latitude, longitude: i.longitude,
                color: estados[i.status].color, title: lugar(i), description: `${estados[i.status].label} · ${antiguedad(i.createdAt)}` }))} />
          </Card>
        </div>

        <div className="flex flex-col gap-3.5">
          <Card title="Avance de atención" icon="check">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black tabular-nums">{datos.avance}%</span>
              <span className="text-[13px] text-muted">{datos.atendidos} de {items.length} atendidos</span>
            </div>
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-[#E8EFEF]">
              {datos.atendidos > 0 && <div className="h-full rounded-full bg-[#2E7D32]" style={{ width: datos.avance + '%' }} />}
              {datos.pendientes > 0 && <div className="h-full flex-1 rounded-full bg-brand-red" />}
            </div>
            <div className="flex justify-between text-[13px] font-semibold">
              <span className="flex items-center gap-1.5 text-[#1F5E23]"><Icon name="check" size={14} className="" />Atendidos {datos.atendidos}</span>
              <span className="flex items-center gap-1.5 text-[#9E0C1E]"><Icon name="clock" size={14} className="" />Pendientes {datos.pendientes}</span>
            </div>
          </Card>

          <Card flush title="Pendientes más antiguos" icon="clock" iconClass="text-brand-red">
            {datos.antiguos.length ? (
              <ul>
                {datos.antiguos.map((item, i) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => onAbrir(item.id)}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#EEF5F5] ${i > 0 ? 'border-t border-[#C9DADB]' : ''}`}>
                      <Icon name="pin" size={18} className="text-brand-red" />
                      <span className="flex flex-1 flex-col gap-0.5 overflow-hidden">
                        <span className="truncate text-[15px] font-bold">{lugar(item)}</span>
                        <span className="text-[13px] text-muted">Reportado {antiguedad(item.createdAt)}</span>
                      </span>
                      <Icon name="forward" size={16} className="text-muted" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="px-4 pb-4 text-[15px] text-muted">No hay reportes pendientes. 🎉</p>}
            <button type="button" onClick={() => onAbrir()}
              className="flex min-h-13 w-full items-center justify-center gap-2 border-t border-[#C9DADB] text-[15px] font-extrabold text-teal hover:bg-[#EEF5F5]">
              Ver todas las incidencias <Icon name="forward" size={16} />
            </button>
          </Card>
        </div>
      </div>
    </div>
  )
}
