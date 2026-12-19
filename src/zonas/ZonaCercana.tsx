import { Button, Card, Icon, Notice } from '../components/ui'
import { casosTexto, mensajeRiesgo, nivelesFoco, textoPeriodo, useRiesgoCercano } from './riesgo'

/** Tarjeta «¿Hay dengue cerca de ti?» de la pantalla de síntomas: el aviso corto y el acceso al mapa. */
export default function ZonaCercana({ conSintomas = false, onVerMapa }: { conSintomas?: boolean; onVerMapa: () => void }) {
  const { estado, riesgo, mensaje, consultar } = useRiesgoCercano()
  const nivel = riesgo && riesgo.level !== 'none' ? nivelesFoco[riesgo.level] : null
  const aviso = riesgo ? mensajeRiesgo(riesgo, true) : null

  return (
    <Card title="¿Hay dengue cerca de ti?" icon="map">
      {riesgo && aviso ? (
        <div className="flex animate-fade-up flex-col gap-2.5">
          <div className="rounded-xl border-l-4 p-3.5" style={{ backgroundColor: nivel?.fondo ?? '#E8F4F2', borderLeftColor: nivel?.color ?? '#076779' }}>
            <p className="text-[15.5px] leading-snug font-black" style={{ color: nivel?.color ?? '#076779' }}>{aviso.titulo}</p>
            <p className="mt-1 text-sm font-bold">{casosTexto(riesgo.cases)} a menos de {riesgo.radiusMeters} m</p>
          </div>
          {conSintomas && riesgo.level !== 'none' && (
            <p className="flex items-start gap-2 rounded-xl bg-[#FFF1F2] p-3 text-sm leading-normal font-bold text-brand-red">
              <Icon name="alert" size={18} className="mt-0.5 shrink-0 text-brand-red" />
              Tienes síntomas y hay casos cerca de ti: acude a un establecimiento de salud para que te evalúen.
            </p>
          )}
          <p className="text-[12px] leading-normal text-muted">{textoPeriodo(riesgo)}.</p>
        </div>
      ) : (
        <p className="text-[14.5px] leading-relaxed text-muted">
          Revisa cuántos casos de dengue hay a 500 m de donde estás. Tu ubicación solo se usa para esta consulta y no se guarda.
        </p>
      )}
      {mensaje && <Notice>{mensaje}</Notice>}
      <div className="flex flex-col gap-2.5">
        {riesgo
          ? <Button icon="map" onClick={onVerMapa}>Ver en el mapa</Button>
          : <Button icon="locate" disabled={estado === 'buscando'} onClick={consultar}>
              {estado === 'buscando' ? 'Buscando tu zona…' : 'Ver si hay casos cerca'}
            </Button>}
        {!riesgo && <Button secondary icon="map" onClick={onVerMapa}>Ver el mapa de casos</Button>}
      </div>
    </Card>
  )
}
