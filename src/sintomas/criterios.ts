// Copia de la app móvil (frontend/APP_DENGUE_SJL/src/sintomas/criterios.js). Si cambian pesos, niveles o textos,
// cambia también la app móvil y la migración del backend: los tres deben dar el mismo resultado.

// Criterios basados en la definición de caso probable de dengue del MINSA y la OPS:
// fiebre de hasta 7 días con dos o más síntomas acompañantes, y signos de alarma que exigen atención inmediata.
// El porcentaje mide cuánto coinciden los síntomas marcados con ese cuadro. No es un diagnóstico.

export const fiebre: Item = { id: 'fiebre', nombre: 'Fiebre', detalle: '38 °C o más, o sensación de mucho calor, en los últimos 7 días' };

export const sintomas: Item[] = [
  { id: 'cabeza', nombre: 'Dolor de cabeza', detalle: 'Fuerte o que no se va' },
  { id: 'ojos', nombre: 'Dolor detrás de los ojos', detalle: 'Aumenta al mover la vista' },
  { id: 'musculos', nombre: 'Dolor muscular', detalle: 'En brazos, piernas o cuerpo' },
  { id: 'articulaciones', nombre: 'Dolor en las articulaciones', detalle: 'Rodillas, codos, tobillos o muñecas' },
  { id: 'espalda', nombre: 'Dolor en la parte baja de la espalda', detalle: 'Zona lumbar' },
  { id: 'piel', nombre: 'Manchas o sarpullido en la piel', detalle: 'Puntos rojos, a veces con picazón' },
  { id: 'nauseas', nombre: 'Náuseas o vómitos', detalle: 'Uno o pocos episodios' },
];

export const alarmas: Item[] = [
  { id: 'abdomen', nombre: 'Dolor de barriga intenso y continuo', detalle: 'No calma o aumenta al tocar' },
  { id: 'vomitos', nombre: 'Vómitos que no paran', detalle: 'No puede retener líquidos' },
  { id: 'sangrado', nombre: 'Sangrado', detalle: 'De encías o nariz, o sangre en vómito, heces u orina' },
  { id: 'somnolencia', nombre: 'Mucho sueño, confusión o irritabilidad', detalle: 'Cuesta despertarlo o no responde bien' },
  { id: 'frio', nombre: 'Manos y pies fríos, piel pálida o desmayo', detalle: 'Mareo fuerte al pararse' },
  { id: 'orina', nombre: 'Orina muy poco', detalle: 'Menos de lo habitual en las últimas horas' },
  { id: 'respirar', nombre: 'Dificultad para respirar', detalle: 'Respira rápido o con esfuerzo' },
  { id: 'empeora', nombre: 'Se siente peor cuando la fiebre baja', detalle: 'Suele pasar entre el día 3 y el 7' },
];

const PESO_FIEBRE = 40;
const PESO_SINTOMA = 10;
const MAXIMO = 95; // Sin análisis de sangre nunca hay certeza.
const MAXIMO_SIN_FIEBRE = 35; // Sin fiebre no se cumple la definición de caso de dengue.

export const niveles: Record<Nivel, { titulo: string; color: string; fondo: string }> = {
  ninguno: { titulo: 'Marca tus síntomas', color: '#466164', fondo: '#EEF4F4' },
  bajo: { titulo: 'Coincidencia baja', color: '#2E7D32', fondo: '#E8F5E9' },
  medio: { titulo: 'Coincidencia media', color: '#9A6700', fondo: '#FFF6DB' },
  alto: { titulo: 'Coincidencia alta', color: '#C81026', fondo: '#FFF0EF' },
  urgente: { titulo: 'Signos de alarma: acude a emergencia', color: '#FFFFFF', fondo: '#B00020' },
};

export function evaluar(marcados: ReadonlySet<string>) {
  const tieneFiebre = marcados.has(fiebre.id);
  const acompanantes = sintomas.filter(s => marcados.has(s.id)).length;
  const signosAlarma = alarmas.filter(a => marcados.has(a.id)).length;
  const puntaje = (tieneFiebre ? PESO_FIEBRE : 0) + acompanantes * PESO_SINTOMA;
  const porcentaje = Math.min(tieneFiebre ? MAXIMO : MAXIMO_SIN_FIEBRE, puntaje);

  let nivel: Nivel = 'bajo';
  if (signosAlarma > 0) nivel = 'urgente';
  else if (marcados.size === 0) nivel = 'ninguno';
  else if (tieneFiebre && acompanantes >= 2) nivel = 'alto';
  else if (tieneFiebre || acompanantes >= 3) nivel = 'medio';

  return { nivel, porcentaje, tieneFiebre, acompanantes, signosAlarma };
}

const prevencion = [
  'Elimina los recipientes que acumulan agua: llantas, botellas, latas y macetas.',
  'Tapa bien los tanques y baldes; lava y escobilla los recipientes de agua cada 3 días.',
  'Usa repelente y ropa de manga larga, sobre todo al amanecer y al atardecer.',
  'Coloca mosquiteros en camas y mallas en puertas y ventanas.',
];

const cuidados = [
  'Para la fiebre o el dolor toma solo paracetamol, en la dosis que indique el personal de salud.',
  'No tomes aspirina, ibuprofeno, naproxeno ni diclofenaco, ni te pongas inyecciones: pueden causar sangrado.',
  'Bebe abundante líquido: agua, suero de rehidratación oral, jugos o caldos.',
  'Descansa y duerme bajo mosquitero para que el zancudo no lleve el virus a tu familia.',
  'Vigila los signos de alarma, sobre todo cuando la fiebre empieza a bajar.',
];

export const recomendaciones: Record<Nivel, { accion: string; lista: string[] }> = {
  ninguno: { accion: 'Marca los síntomas que tienes para ver el resultado.', lista: prevencion },
  bajo: {
    accion: 'Tus síntomas coinciden poco con el dengue. Obsérvate los próximos días y vuelve a evaluarte si aparece fiebre.',
    lista: prevencion,
  },
  medio: {
    accion: 'Algunos síntomas coinciden con el dengue. Acude a tu centro de salud para una evaluación y no te automediques.',
    lista: [...cuidados, ...prevencion.slice(0, 2)],
  },
  alto: {
    accion: 'Tus síntomas coinciden con un caso probable de dengue. Acude hoy a tu centro de salud para que te evalúen y te hagan la prueba.',
    lista: cuidados,
  },
  urgente: {
    accion: 'Tienes signos de alarma. Ve ahora a la emergencia del hospital o centro de salud más cercano. No esperes a que pase.',
    lista: [
      'Si no puedes trasladarte, llama al SAMU (106).',
      'Lleva líquidos y bebe a sorbos durante el camino si puedes retenerlos.',
      'No tomes ningún medicamento sin indicación médica.',
    ],
  },
};

export type Item = { id: string; nombre: string; detalle: string };
export type Nivel = 'ninguno' | 'bajo' | 'medio' | 'alto' | 'urgente';
