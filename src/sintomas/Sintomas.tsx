import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Card, Checkbox, Icon, LinkButton, PageHeader } from '../components/ui'
import ZonaCercana from '../zonas/ZonaCercana'
import { alarmas, evaluar, fiebre, niveles, recomendaciones, sintomas, type Item } from './criterios'

export type FiltroPostas = 'todos' | 'hospitales' | 'vacunacion'

// Cuenta desde el valor mostrado hasta el nuevo porcentaje.
function useConteo(objetivo: number) {
  const [mostrado, setMostrado] = useState(objetivo)
  const actual = useRef(objetivo)
  useEffect(() => {
    const desde = actual.current
    if (desde === objetivo) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      actual.current = objetivo
      setMostrado(objetivo)
      return
    }
    const inicio = performance.now()
    let frame = 0
    const paso = (ahora: number) => {
      const t = Math.min(1, (ahora - inicio) / 550)
      const valor = Math.round(desde + (objetivo - desde) * (1 - (1 - t) ** 3))
      actual.current = valor
      setMostrado(valor)
      if (t < 1) frame = requestAnimationFrame(paso)
    }
    frame = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(frame)
  }, [objetivo])
  return mostrado
}

function Paso({ numero, titulo, descripcion, danger = false }: { numero: number; titulo: string; descripcion?: string; danger?: boolean }) {
  return (
    <div className="mt-2.5 flex items-start gap-3 px-0.5">
      <span className={`mt-0.5 grid size-6.5 shrink-0 place-items-center rounded-full text-[13px] font-black text-white ${danger ? 'bg-brand-red' : 'bg-teal'}`}>
        {numero}
      </span>
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg font-black tracking-tight">{titulo}</h2>
        {descripcion && <p className="text-sm text-muted">{descripcion}</p>}
      </div>
    </div>
  )
}

export default function Sintomas({ onVerPostas, onVerZonas }: { onVerPostas: (filtro: FiltroPostas) => void; onVerZonas: () => void }) {
  const [marcados, setMarcados] = useState<ReadonlySet<string>>(() => new Set())
  const resultadoRef = useRef<HTMLDivElement>(null)
  const resultado = useMemo(() => evaluar(marcados), [marcados])
  const nivel = niveles[resultado.nivel]
  const consejo = recomendaciones[resultado.nivel]
  const urgente = resultado.nivel === 'urgente'
  const debeAcudir = resultado.nivel === 'medio' || resultado.nivel === 'alto' || urgente
  const mostrado = useConteo(resultado.porcentaje)

  function alternar(id: string) {
    setMarcados(actual => {
      const siguiente = new Set(actual)
      if (siguiente.has(id)) siguiente.delete(id)
      else siguiente.add(id)
      return siguiente
    })
  }

  const lista = (items: Item[], danger = false) => items.map((item, i) => (
    <Checkbox key={item.id} title={item.nombre} detail={item.detalle} danger={danger} divider={i > 0}
      checked={marcados.has(item.id)} onChange={() => alternar(item.id)} />
  ))

  const medidor = (
    <div aria-live="polite" className={`flex flex-col gap-3.5 rounded-[22px] p-4.5 ${urgente
      ? 'bg-[#B00020] shadow-[0_8px_24px_rgba(176,0,32,0.3)]' : 'bg-white shadow-card'}`}>
      <div className="flex items-center gap-4">
        {urgente
          ? <span className="grid size-15 shrink-0 animate-beat place-items-center rounded-full bg-white/20"><Icon name="alert" size={34} className="text-white" /></span>
          : <span className="min-w-24 text-5xl font-black tracking-tighter tabular-nums"
              style={{ color: resultado.nivel === 'ninguno' ? '#9DB2B4' : nivel.color }}>
              {mostrado}<span className="text-2xl tracking-normal">%</span>
            </span>}
        <div className="flex flex-1 flex-col items-start gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-extrabold"
            style={{ backgroundColor: urgente ? 'rgba(255,255,255,0.18)' : nivel.fondo, color: urgente ? '#FFFFFF' : nivel.color }}>
            <span className="size-1.75 rounded-full" style={{ backgroundColor: urgente ? '#FFFFFF' : nivel.color }} />
            {nivel.titulo}
          </span>
          <p className={`text-[13.5px] leading-snug ${urgente ? 'text-[#FFE3E6]' : 'text-muted'}`}>
            {urgente ? 'Con signos de alarma no importa el porcentaje: necesitas atención inmediata.'
              : 'de coincidencia con los síntomas del dengue'}
          </p>
        </div>
      </div>
      {!urgente && (
        <div className="h-2 overflow-hidden rounded bg-[#E8EFEF]">
          <div className="h-full rounded transition-[width] duration-500 ease-out"
            style={{ width: resultado.porcentaje + '%', backgroundColor: nivel.color }} />
        </div>
      )}
      {resultado.nivel !== 'ninguno' && (
        <Button secondary danger={urgente} className={`lg:hidden ${urgente ? 'border-white' : ''}`}
          onClick={() => resultadoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          {urgente ? 'Qué hacer ahora' : 'Ver recomendaciones'}
        </Button>
      )}
    </div>
  )

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3.5 px-4.5 pt-4.5 pb-28 lg:pb-12">
      <PageHeader icon="pulse" eyebrow="Autoevaluación" title="¿Cómo te sientes?"
        subtitle="Marca tus síntomas y verás al instante cuánto se parecen a un cuadro de dengue y qué hacer." />

      <div className="grid gap-3.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start lg:gap-6">
        <div className="flex flex-col gap-3.5">
          <div className="lg:hidden">{medidor}</div>

          <Paso numero={1} titulo="¿Has tenido fiebre?" />
          <Card flush>{lista([fiebre])}</Card>

          <Paso numero={2} titulo="¿Qué otros síntomas tienes?" descripcion="Marca todos los que correspondan." />
          <Card flush>{lista(sintomas)}</Card>

          <Paso numero={3} titulo="Signos de alarma" danger
            descripcion="Si tienes cualquiera de estos, necesitas atención inmediata." />
          <Card flush className="border border-[#F6CDD2]">{lista(alarmas, true)}</Card>
        </div>

        <aside ref={resultadoRef} className="flex scroll-mt-4 flex-col gap-3.5 lg:sticky lg:top-24">
          <div className="hidden lg:block">{medidor}</div>
          <Card title={resultado.nivel === 'ninguno' ? 'Cómo prevenir el dengue' : 'Qué hacer ahora'}
            icon={urgente ? 'alert' : 'check'} iconClass={urgente ? 'text-brand-red' : 'text-teal'}
            className={urgente ? 'border-2 border-brand-red' : ''}>
            <div key={resultado.nivel} className="animate-fade-up rounded-xl border-l-4 p-3.5"
              style={{ backgroundColor: urgente ? '#FFF1F2' : nivel.fondo, borderLeftColor: urgente ? '#C81026' : nivel.color }}>
              <p className="text-[15.5px] leading-relaxed font-bold">{consejo.accion}</p>
            </div>
            <ul className="flex flex-col gap-2.5">
              {consejo.lista.map(texto => (
                <li key={texto} className="flex items-start gap-2.5">
                  <span className={`mt-0.5 grid size-5.5 shrink-0 place-items-center rounded-full ${urgente ? 'bg-[#FFE4E7]' : 'bg-teal-soft'}`}>
                    <Icon name="check" size={13} className={urgente ? 'text-brand-red' : 'text-teal'} />
                  </span>
                  <span className="text-[15px] leading-relaxed text-muted">{texto}</span>
                </li>
              ))}
            </ul>
            <div className="mt-1 flex flex-col gap-2.5">
              {debeAcudir && (
                <Button danger={urgente} icon="hospital" onClick={() => onVerPostas(urgente ? 'hospitales' : 'todos')}>
                  {urgente ? 'Ver hospitales cercanos' : 'Ver postas cercanas'}
                </Button>
              )}
              {urgente && <LinkButton secondary danger icon="phone" href="tel:106">Llamar al SAMU (106)</LinkButton>}
              <LinkButton secondary icon="phone" href="tel:113">Consultas: Infosalud (113)</LinkButton>
              {!urgente && <Button secondary icon="syringe" onClick={() => onVerPostas('vacunacion')}>Dónde vacunarme</Button>}
            </div>
          </Card>

          <ZonaCercana conSintomas={debeAcudir} onVerMapa={onVerZonas} />

          <p className="px-3 text-center text-[12.5px] leading-normal text-muted">
            Esta evaluación orienta, pero no reemplaza la consulta médica. Solo un análisis de sangre confirma el dengue.
            Tus respuestas no se guardan ni se envían.
          </p>
          {marcados.size > 0 && (
            <Button secondary onClick={() => { setMarcados(new Set()); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
              Borrar respuestas
            </Button>
          )}
        </aside>
      </div>
    </div>
  )
}
