import { create } from 'zustand'
import { FAKE_CUESTIONARIOS, type CuestionarioProps } from './fakeCuestionarios'

type CuestionariosStore = {
  /** Lista de ejemplo en memoria (compartida con el perfil): se pierde al recargar la página */
  lista: CuestionarioProps[]
  setLista: (cambio: (actual: CuestionarioProps[]) => CuestionarioProps[]) => void
}

/** Cuestionarios de ejemplo: la gestión agrega, duplica y elimina; el perfil los busca aquí */
export const useCuestionariosStore = create<CuestionariosStore>((set) => ({
  lista: FAKE_CUESTIONARIOS,
  setLista: (cambio) => set((estado) => ({ lista: cambio(estado.lista) })),
}))
