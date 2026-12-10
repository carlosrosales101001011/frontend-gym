import { addDays, differenceInCalendarDays, parseISO } from 'date-fns'
import { formatDate } from '@/helpers/FormatDate'
import { FAKE_CUESTIONARIOS, type CuestionarioProps } from '@/pages/GestionCuestionarios/fakeCuestionarios'

/** opcion: una sola · multiple: varias · escala: lineal de 1 a 5 (con etiqueta opcional en el 1 y en el 5) · calificacion: de 1 a N íconos · si_no · texto: respuesta libre */
export type TipoPregunta = 'opcion' | 'multiple' | 'escala' | 'calificacion' | 'si_no' | 'texto'

export type IconoCalificacion = 'estrella' | 'corazon' | 'like'

export type PreguntaProps = {
  id: number,
  texto: string,
  tipo: TipoPregunta,
  /** Solo en opcion y multiple */
  opciones?: string[],
  obligatoria: boolean,
  /** Solo en escala: texto del primer número (ej. "Nada") */
  etiqueta_inicio?: string,
  /** Solo en escala: texto del último número (ej. "Mucho") */
  etiqueta_fin?: string,
  /** Solo en calificacion: cuántos íconos (1 a 10) */
  cantidad_iconos?: number,
  /** Solo en calificacion */
  icono?: IconoCalificacion,
  /** Todas menos texto: por posición de la opción (o número / ícono), id de la pregunta enlazada; null = sin enlace */
  enlaces?: (number | null)[],
}

/** Lo que contestó un participante: una respuesta por pregunta (null = sin responder) */
export type ParticipanteProps = {
  usuario: string,
  /** yyyy-MM-dd HH:mm */
  fecha: string,
  respuestas: (string | null)[],
}

/** Perfil del cuestionario: la fila de la lista más sus preguntas, participantes y configuración */
export type PerfilCuestionarioProps = CuestionarioProps & {
  descripcion: string,
  preguntas: PreguntaProps[],
  participantes: ParticipanteProps[],
  /** yyyy-MM-dd; null = sigue abierto */
  fecha_cierre: string | null,
  anonimo: boolean,
  una_respuesta_por_persona: boolean,
}

/** Banco de preguntas de ejemplo: cada cuestionario toma las que necesita */
const BANCO: Omit<PreguntaProps, 'id'>[] = [
  { texto: '¿Cuántas comidas haces al día?', tipo: 'opcion', opciones: ['1 a 2', '3', '4 a 5', 'Más de 5'], obligatoria: true },
  { texto: '¿Desayunas todos los días?', tipo: 'si_no', obligatoria: true },
  { texto: '¿Cuántos vasos de agua tomas al día?', tipo: 'opcion', opciones: ['Menos de 4', '4 a 6', '7 a 8', 'Más de 8'], obligatoria: true },
  { texto: '¿Qué alimentos consumes con más frecuencia?', tipo: 'multiple', opciones: ['Frutas', 'Verduras', 'Carnes', 'Lácteos', 'Harinas', 'Dulces'], obligatoria: false },
  { texto: 'Del 1 al 5, ¿qué tan satisfecho estás con tu alimentación?', tipo: 'escala', etiqueta_inicio: 'Nada satisfecho', etiqueta_fin: 'Muy satisfecho', obligatoria: true },
  { texto: '¿Comes entre comidas (snacks)?', tipo: 'si_no', obligatoria: false },
  { texto: '¿Cuántas veces a la semana comes fuera de casa?', tipo: 'opcion', opciones: ['Nunca', '1 a 2', '3 a 4', 'Casi todos los días'], obligatoria: true },
  { texto: 'Del 1 al 5, ¿cuánta ansiedad sientes por la comida?', tipo: 'escala', etiqueta_inicio: 'Nada', etiqueta_fin: 'Mucha', obligatoria: false },
  { texto: '¿Tienes alguna alergia o intolerancia alimentaria?', tipo: 'texto', obligatoria: false },
  { texto: '¿Consumes bebidas azucaradas?', tipo: 'opcion', opciones: ['Nunca', 'A veces', 'Todos los días'], obligatoria: true },
  { texto: '¿Qué te impide comer mejor?', tipo: 'multiple', opciones: ['Tiempo', 'Dinero', 'Antojos', 'No sé cocinar', 'Horarios'], obligatoria: false },
  { texto: 'Del 1 al 5, ¿cómo calificas tu energía durante el día?', tipo: 'escala', etiqueta_inicio: 'Muy baja', etiqueta_fin: 'Muy alta', obligatoria: true },
  { texto: '¿Cenas menos de 2 horas antes de dormir?', tipo: 'si_no', obligatoria: false },
  { texto: '¿Cuántas horas duermes por noche?', tipo: 'opcion', opciones: ['Menos de 5', '5 a 6', '7 a 8', 'Más de 8'], obligatoria: true },
  { texto: 'Cuéntanos tu principal objetivo con el plan', tipo: 'texto', obligatoria: true },
  { texto: '¿Tomas suplementos?', tipo: 'si_no', obligatoria: false },
  { texto: '¿Qué días haces actividad física?', tipo: 'multiple', opciones: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Fin de semana'], obligatoria: false },
  { texto: '¿Cómo calificas el plan nutricional?', tipo: 'calificacion', cantidad_iconos: 5, icono: 'estrella', obligatoria: true },
  { texto: '¿Sientes hinchazón después de comer?', tipo: 'opcion', opciones: ['Nunca', 'A veces', 'Frecuentemente'], obligatoria: false },
  { texto: '¿Qué comida del plan te gustó más?', tipo: 'texto', obligatoria: false },
  { texto: '¿Recomendarías el programa a un amigo?', tipo: 'si_no', obligatoria: true },
  { texto: 'Comentarios o sugerencias', tipo: 'texto', obligatoria: false },
]

/** Respuestas libres de ejemplo */
const TEXTOS = ['Bajar de peso de forma sostenible', 'Ninguna', 'Me gustaría más recetas rápidas', 'El bowl de pollo', 'Lactosa', 'Mejorar mi energía en el trabajo', 'Todo bien por ahora']

/** Número estable a partir de un texto: la misma semilla siempre da la misma respuesta */
const hash = (semilla: string) => {
  let h = 0
  for (let i = 0; i < semilla.length; i++) h = (h * 31 + semilla.charCodeAt(i)) | 0
  return Math.abs(h)
}

const respuestaDe = ({ tipo, opciones = [], cantidad_iconos = 5 }: Omit<PreguntaProps, 'id'>, semilla: string): string => {
  const h = hash(semilla)
  if (tipo === 'si_no') return h % 3 === 0 ? 'No' : 'Sí'
  if (tipo === 'escala') return String(1 + (h % 5))
  if (tipo === 'calificacion') return String(1 + (h % cantidad_iconos))
  if (tipo === 'texto') return TEXTOS[h % TEXTOS.length]
  if (tipo === 'multiple') return [...new Set([opciones[h % opciones.length], opciones[(h >> 3) % opciones.length]])].join(', ')
  return opciones[h % opciones.length]
}

const DESCRIPCIONES: Record<number, string> = {
  1: 'Conoce cómo come el paciente en su día a día antes de armar su plan.',
  2: 'Frecuencia con la que consume cada grupo de alimentos en una semana normal.',
  3: 'Horas y calidad del descanso, que influyen en el apetito y la energía.',
  4: 'Versión corta del IPAQ para estimar la actividad física semanal.',
  5: 'Qué tan conforme está el paciente con su plan nutricional actual.',
  6: 'Detecta episodios de ansiedad o estrés relacionados con la comida.',
  7: 'Síntomas digestivos frecuentes para ajustar la alimentación.',
}

/** Arma el perfil de ejemplo: preguntas del banco y respuestas repartidas para que sumen preguntas_contestadas */
const armarPerfil = (cuestionario: CuestionarioProps): PerfilCuestionarioProps => {
  const { id, n_preguntas, preguntas_contestadas, usuarios_contestaron, fecha, ultima_actualizacion, estado } = cuestionario
  const inicio = (id * 3) % BANCO.length
  const preguntas = Array.from({ length: n_preguntas }, (_, i) => ({ id: i + 1, ...BANCO[(inicio + i) % BANCO.length] }))

  // Cada participante contesta las primeras k preguntas (los que abandonan dejan el resto sin responder)
  const total = usuarios_contestaron.length
  const base = total ? Math.floor(preguntas_contestadas / total) : 0
  const resto = total ? preguntas_contestadas % total : 0
  const dias = Math.max(0, differenceInCalendarDays(parseISO(ultima_actualizacion), parseISO(fecha)))

  const participantes = usuarios_contestaron.map((usuario, i) => {
    const contestadas = Math.min(n_preguntas, base + (i < resto ? 1 : 0))
    const dia = addDays(parseISO(fecha), dias ? (i * 2 + 1) % (dias + 1) : 0)
    const hora = `${String(8 + (hash(usuario) % 11)).padStart(2, '0')}:${String(hash(usuario) % 60).padStart(2, '0')}`
    return {
      usuario,
      fecha: `${formatDate(dia, 'yyyy-mm-dd', 'yyyy-mm-dd')} ${hora}`,
      respuestas: preguntas.map((pregunta, j) => (j < contestadas ? respuestaDe(pregunta, `${id}-${usuario}-${j}`) : null)),
    }
  })

  return {
    ...cuestionario,
    descripcion: cuestionario.descripcion || DESCRIPCIONES[id] || 'Cuestionario de ejemplo.',
    preguntas,
    participantes,
    // Los no publicados que ya tuvieron respuestas se cerraron en su última actualización
    fecha_cierre: estado === 'no_publicado' && usuarios_contestaron.length > 0 ? ultima_actualizacion : null,
    anonimo: cuestionario.anonimo ?? id % 3 === 0,
    una_respuesta_por_persona: cuestionario.una_respuesta_por_persona ?? true,
  }
}

/** Perfil de ejemplo de un cuestionario por su id (en la lista dada, por defecto la de ejemplo); null si no existe */
export const fakePerfilCuestionario = (id: number, lista: CuestionarioProps[] = FAKE_CUESTIONARIOS): PerfilCuestionarioProps | null => {
  const cuestionario = lista.find((c) => c.id === id)
  return cuestionario ? armarPerfil(cuestionario) : null
}
