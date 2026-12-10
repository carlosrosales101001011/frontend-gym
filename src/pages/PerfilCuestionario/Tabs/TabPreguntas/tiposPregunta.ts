import type { IconName } from '@/components/Icons/IconCR'
import type { IconoCalificacion, PreguntaProps, TipoPregunta } from '../../data/fakePerfilCuestionario'

/** Nombre y tono de cada tipo (sin verde ni rojo: son los del estado publicado / no publicado) */
export const TIPO_PREGUNTA: Record<TipoPregunta, { label: string, tono: 'primary' | 'warning' | 'secondary' }> = {
  opcion: { label: 'Una opción', tono: 'primary' },
  multiple: { label: 'Varias opciones', tono: 'primary' },
  escala: { label: 'Escala lineal', tono: 'warning' },
  calificacion: { label: 'Calificación', tono: 'warning' },
  si_no: { label: 'Sí / No', tono: 'secondary' },
  texto: { label: 'Texto libre', tono: 'secondary' },
}

/** Orden de los tipos en el select (InputSelectCR trabaja con valores numéricos: la posición) */
export const TIPOS_PREGUNTA = Object.keys(TIPO_PREGUNTA) as TipoPregunta[]
export const OPCIONES_TIPO = TIPOS_PREGUNTA.map((tipo, i) => ({ value: i, label: TIPO_PREGUNTA[tipo].label }))

/** Íconos de la calificación: vacío, lleno (marcado) y su color */
export const ICONO_CALIFICACION: Record<IconoCalificacion, { label: string, vacio: IconName, lleno: IconName, color: string }> = {
  estrella: { label: 'Estrellita', vacio: 'estrellaVacia', lleno: 'estrella', color: 'text-warning' },
  corazon: { label: 'Corazón', vacio: 'heart', lleno: 'corazon', color: 'text-danger' },
  like: { label: 'Like', vacio: 'likeVacio', lleno: 'like', color: 'text-azul-url' },
}

/** Para los select (InputSelectCR trabaja con valores numéricos) */
export const ICONOS_CALIFICACION = Object.keys(ICONO_CALIFICACION) as IconoCalificacion[]
export const OPCIONES_ICONO = ICONOS_CALIFICACION.map((icono, i) => ({ value: i, label: ICONO_CALIFICACION[icono].label }))
export const OPCIONES_CANTIDAD_ICONOS = Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: String(i + 1) }))

/** Números de la escala lineal */
export const ESCALA = [1, 2, 3, 4, 5]

/** Textos de las opciones de cada tipo (sí/no, números de la escala o de la calificación); texto libre no tiene */
export const opcionesDe = ({ tipo, opciones = [], cantidad_iconos = 5 }: PreguntaProps): string[] => {
  if (tipo === 'si_no') return ['Sí', 'No']
  if (tipo === 'escala') return ESCALA.map(String)
  if (tipo === 'calificacion') return Array.from({ length: cantidad_iconos }, (_, i) => String(i + 1))
  if (tipo === 'texto') return []
  return opciones
}

/** Opciones de otras preguntas que enlazan a la pregunta `id`: "(Enlazado con la opción «Sí» de la pregunta 2)" */
export const enlazadoDesde = (preguntas: PreguntaProps[], id: number): string[] =>
  preguntas.flatMap((origen, n) =>
    (origen.enlaces ?? []).flatMap((destino, i) =>
      destino === id ? [`(Enlazado con la opción «${opcionesDe(origen)[i] ?? i + 1}» de la pregunta ${n + 1})`] : []))
