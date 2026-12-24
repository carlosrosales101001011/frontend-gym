import { createContext, useContext } from 'react'
import type { PerfilUsuarioProps } from './usePerfilUsuario'

type PerfilUsuarioContexto = {
  /** uuid del usuario del perfil (de la URL, o el del usuario logueado en el modal "Mi perfil"); undefined si no hay */
  uid_person: string | undefined
  /** Se muestra en el modal "Mi perfil" (no cambia el título de la pestaña del navegador) */
  enModal: boolean
  /** null mientras carga o si no existe */
  perfil: PerfilUsuarioProps | null
  cargando: boolean
  /** Vuelve a pedir el perfil (tras guardar) */
  recargar: () => Promise<void>
}

/** El perfil del usuario lo carga App una vez; la tarjeta y las pestañas lo leen de aquí */
export const PerfilUsuarioContext = createContext<PerfilUsuarioContexto>({
  uid_person: undefined,
  enModal: false,
  perfil: null,
  cargando: true,
  recargar: async () => {},
})

export const usePerfilUsuarioContexto = () => useContext(PerfilUsuarioContext)
