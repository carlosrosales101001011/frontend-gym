import { useState } from 'react'
import type { PreguntaProps, TipoPregunta } from '../data/fakePerfilCuestionario'

/** Los tipos con opciones que escribe el usuario */
export const TIPOS_CON_OPCIONES: TipoPregunta[] = ['opcion', 'multiple']

/** Calificación nueva: 5 estrellitas */
export const CALIFICACION_POR_DEFECTO = { cantidad_iconos: 5, icono: 'estrella' } as const

/**
 * Editor de preguntas al estilo Google Forms: una pregunta activa (la que se edita),
 * agregar, duplicar, eliminar, mover y cambiar texto, tipo, opciones y obligatoria.
 * Por ahora solo en memoria (datos de ejemplo): al recargar vuelven las originales.
 */
export const useEditorPreguntas = (iniciales: PreguntaProps[]) => {
  const [preguntas, setPreguntas] = useState<PreguntaProps[]>(iniciales)
  /** Id de la pregunta que se está editando; null = ninguna */
  const [activa, setActiva] = useState<number | null>(iniciales[0]?.id ?? null)

  const siguienteId = () => Math.max(0, ...preguntas.map((p) => p.id)) + 1
  /** Posición donde insertar: debajo de la activa (o al final) */
  const posicionNueva = () => {
    const i = preguntas.findIndex((p) => p.id === activa)
    return i === -1 ? preguntas.length : i + 1
  }
  const insertar = (pregunta: PreguntaProps, en: number) => {
    setPreguntas((actual) => [...actual.slice(0, en), pregunta, ...actual.slice(en)])
    setActiva(pregunta.id)
  }

  const cambiar = (id: number, cambios: Partial<PreguntaProps>) =>
    setPreguntas((actual) => actual.map((p) => (p.id === id ? { ...p, ...cambios } : p)))

  /** Al pasar a una o varias opciones, si no tiene opciones arranca con "Opción 1"; a calificación, con 5 estrellitas */
  const cambiarTipo = (id: number, tipo: TipoPregunta) =>
    setPreguntas((actual) => actual.map((p) => {
      if (p.id !== id) return p
      if (p.tipo === tipo) return p
      // Las opciones cambian: los enlaces se pierden
      if (tipo === 'calificacion') return { ...CALIFICACION_POR_DEFECTO, ...p, tipo, opciones: undefined, enlaces: undefined }
      if (!TIPOS_CON_OPCIONES.includes(tipo)) return { ...p, tipo, opciones: undefined, enlaces: undefined }
      return { ...p, tipo, opciones: p.opciones?.length ? p.opciones : ['Opción 1'], enlaces: undefined }
    }))

  const agregarOpcion = (id: number) =>
    setPreguntas((actual) => actual.map((p) => (p.id === id ? { ...p, opciones: [...(p.opciones ?? []), `Opción ${(p.opciones?.length ?? 0) + 1}`] } : p)))

  const cambiarOpcion = (id: number, indice: number, texto: string) =>
    setPreguntas((actual) => actual.map((p) => (p.id === id ? { ...p, opciones: p.opciones?.map((o, i) => (i === indice ? texto : o)) } : p)))

  /** Siempre queda al menos una opción; su enlace se va con ella */
  const quitarOpcion = (id: number, indice: number) =>
    setPreguntas((actual) => actual.map((p) => (p.id === id && (p.opciones?.length ?? 0) > 1
      ? { ...p, opciones: p.opciones?.filter((_, i) => i !== indice), enlaces: p.enlaces?.filter((_, i) => i !== indice) }
      : p)))

  /** Enlaza la opción (por posición) a otra pregunta; null = quitar el enlace */
  const enlazar = (id: number, indice: number, destino: number | null) =>
    setPreguntas((actual) => actual.map((p) => {
      if (p.id !== id) return p
      const enlaces = [...(p.enlaces ?? [])]
      enlaces[indice] = destino
      return { ...p, enlaces: Array.from(enlaces, (e) => e ?? null) }
    }))

  const agregarPregunta = () =>
    insertar({ id: siguienteId(), texto: '', tipo: 'opcion', opciones: ['Opción 1'], obligatoria: false }, posicionNueva())

  const duplicar = (id: number) => {
    const i = preguntas.findIndex((p) => p.id === id)
    if (i === -1) return
    insertar({ ...preguntas[i], id: siguienteId(), opciones: preguntas[i].opciones && [...preguntas[i].opciones], enlaces: preguntas[i].enlaces && [...preguntas[i].enlaces] }, i + 1)
  }

  /** Al eliminar la activa, pasa a activa la de arriba (o la nueva primera); los enlaces hacia ella se quitan */
  const eliminar = (id: number) => {
    const i = preguntas.findIndex((p) => p.id === id)
    const resto = preguntas.filter((p) => p.id !== id)
      .map((p) => (p.enlaces?.includes(id) ? { ...p, enlaces: p.enlaces.map((e) => (e === id ? null : e)) } : p))
    setPreguntas(resto)
    if (activa === id) setActiva(resto[Math.max(0, i - 1)]?.id ?? null)
  }

  /** Sube (-1) o baja (+1) una posición */
  const mover = (id: number, direccion: -1 | 1) =>
    setPreguntas((actual) => {
      const i = actual.findIndex((p) => p.id === id)
      const j = i + direccion
      if (i === -1 || j < 0 || j >= actual.length) return actual
      const copia = [...actual]
      ;[copia[i], copia[j]] = [copia[j], copia[i]]
      return copia
    })

  return { preguntas, activa, setActiva, cambiar, cambiarTipo, agregarOpcion, cambiarOpcion, quitarOpcion, enlazar, agregarPregunta, duplicar, eliminar, mover }
}

export type EditorPreguntas = ReturnType<typeof useEditorPreguntas>
