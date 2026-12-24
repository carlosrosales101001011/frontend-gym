import { create } from 'zustand'
import dayjs from 'dayjs'
import { FAKE_TAREAS, FORMATO_FECHA_TAREA, type TareaProps } from './fakeTareas'

type TareasStore = {
  /** Lista de ejemplo, compartida por las tres secciones */
  lista: TareaProps[]
  /** Marca o desmarca una tarea como completada (solo en memoria: se pierde al recargar) */
  alternarCompletada: (id: number) => void
}

export const useTareasStore = create<TareasStore>((set) => ({
  lista: FAKE_TAREAS,
  alternarCompletada: (id) => set(({ lista }) => ({
    lista: lista.map((t) => t.id !== id ? t : {
      ...t,
      completada: !t.completada,
      fecha_completada: t.completada ? null : dayjs().format(FORMATO_FECHA_TAREA),
    }),
  })),
}))
