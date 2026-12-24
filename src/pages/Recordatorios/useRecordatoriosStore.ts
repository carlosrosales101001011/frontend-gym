import { create } from 'zustand'
import type { RecordatorioProps } from './logicaRecordatorios'

type RecordatoriosStore = {
  /** Recordatorios del usuario, compartidos por las tres secciones (los carga hook/useRecordatorios) */
  lista: RecordatorioProps[]
  /** true hasta que llega la primera respuesta */
  cargando: boolean
  /** Hubo un error al pedirlos */
  error: boolean
  setLista: (lista: RecordatorioProps[]) => void
  setCargando: (cargando: boolean) => void
  setError: (error: boolean) => void
}

export const useRecordatoriosStore = create<RecordatoriosStore>((set) => ({
  lista: [],
  cargando: true,
  error: false,
  setLista: (lista) => set({ lista }),
  setCargando: (cargando) => set({ cargando }),
  setError: (error) => set({ error }),
}))
