import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CardContenedor } from './CardContenedor'
import { CardContenedorLectura } from './CardContenedorLectura'
import { CardInfo } from './CardInfo'
import { PerfilUsuarioContext } from './hook/perfilUsuarioContexto'
import { usePerfilUsuario, type PerfilUsuarioProps } from './hook/usePerfilUsuario'

type PerfilUserProps = {
  /** uuid del usuario a mostrar; si no se pasa, el de la URL (:uid_person). El modal "Mi perfil" pasa el del logueado */
  uidPersona?: string
  /** Dentro de un modal: alto según la ventana en vez de la pantalla menos el topbar */
  enModal?: boolean
}

/**
 * Perfil del usuario (:uid_person es el uuid del usuario): tarjeta a la izquierda y pestañas a la derecha;
 * en celular, uno debajo del otro (_perfilLayout.scss). Los datos personales son los de su colaborador.
 * Las pestañas leen el uuid del contexto, así funciona igual en la página y en el modal "Mi perfil".
 */
export const App = ({ uidPersona, enModal = false }: PerfilUserProps) => {
  const params = useParams<{ uid_person: string }>()
  const uid_person = uidPersona ?? params.uid_person
  const { obtenerPerfil } = usePerfilUsuario()
  const [perfil, setPerfil] = useState<PerfilUsuarioProps | null>(null)
  const [cargando, setCargando] = useState(true)

  const recargar = useCallback(async () => {
    if (!uid_person) return
    try {
      setPerfil(await obtenerPerfil(uid_person))
    } catch (error) {
      console.log(error)
      setPerfil(null)
    } finally {
      setCargando(false)
    }
  }, [uid_person])

  useEffect(() => {
    recargar()
  }, [recargar])

  return (
    <PerfilUsuarioContext.Provider value={{ uid_person, enModal, perfil, cargando, recargar }}>
      <div className={`perfil-layout ${enModal ? '' : 'view-h-100'}`} style={enModal ? { height: '78vh' } : undefined}>
        <div className="perfil-layout__info p-3">
          <div className='d-flex flex-column card p-3 card-mode-actual h-100'>
            <CardInfo/>
          </div>
        </div>
        <div className="perfil-layout__contenedor p-3">
          <div className='d-flex flex-column card p-3 card-mode-actual h-100'>
            {/* En el modal "Mi perfil": solo Datos y Emergencia, para leer */}
            {perfil && (enModal ? <CardContenedorLectura /> : <CardContenedor/>)}
          </div>
        </div>
      </div>
    </PerfilUsuarioContext.Provider>
  )
}
