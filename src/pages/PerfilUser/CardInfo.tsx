import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AvatarFoto } from '@/components/Avatar/AvatarFoto'
import { ajusteAvatarUltimo } from '@/components/Avatar/encuadreFoto'
import { ModalCustomAvatar } from '@/components/ModalCustomAvatar/ModalCustomAvatar'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { getBlobUrl } from '@/helpers/blobUrl'
import { useFotoPerfil } from '@/pages/perfil/hook/useFotoPerfil'
import { usePerfilUsuarioContexto } from './hook/perfilUsuarioContexto'
import { ID_TIPO_COLABORADOR } from './hook/usePerfilUsuario'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { useAppSelector } from '@/stores/Store'
import { useGestionUsuariosStore } from '@/pages/GestionUsuarios/hook/useGestionUsuariosStore'

/**
 * Tarjeta del perfil del usuario: foto, nombre, email y teléfono de su colaborador (si no tiene, los del usuario),
 * además de @usuario, rol y si es super usuario. La foto solo la cambia quien puede editar.
 * Quien puede editar también puede eliminar al usuario (no a sí mismo); al eliminarlo vuelve a la gestión de usuarios.
 */
export const CardInfo = () => {
  const { perfil, cargando, recargar, enModal } = usePerfilUsuarioContexto()
  const { subiendo, subirFoto, eliminarFoto } = useFotoPerfil(ID_TIPO_COLABORADOR)
  const [showModalAvatar, setShowModalAvatar] = useState(false)
  const { eliminarUsuario } = useGestionUsuariosStore()
  const idSesion = useAppSelector((state) => state.SESION.usuario?.id)
  const navigate = useNavigate()
  const location = useLocation()
  const [eliminando, setEliminando] = useState(false)

  const usuario = perfil?.usuario
  const colaborador = perfil?.colaborador
  const nombreCompleto = colaborador
    ? [colaborador.nombres, colaborador.apellido_paterno, colaborador.apellido_materno].filter(Boolean).join(' ')
    : usuario ? `${usuario.nombres} ${usuario.apellidos}`.trim() : ''
  const email = colaborador?.email_personal || usuario?.email
  const telefono = colaborador?.telefono || usuario?.telefono

  /** Tras actualizar o eliminar la foto: se vuelve a pedir el perfil y se cierra el modal */
  const alTerminar = async (ok: boolean) => {
    if (!ok) return
    await recargar()
    setShowModalAvatar(false)
  }

  const puedeEliminar = !enModal && !!usuario && !!perfil?.puedeEditar && usuario.id !== idSesion

  /** Pide confirmación, elimina y vuelve al listado del mismo módulo */
  const eliminar = async () => {
    if (!usuario) return
    setEliminando(true)
    const eliminado = await eliminarUsuario(usuario.id, nombreCompleto || usuario.usuario || 'este usuario')
    setEliminando(false)
    if (eliminado) navigate(`/${location.pathname.split('/')[1]}/gestion-usuario`)
  }

  return (
    <div className='card-info d-flex flex-column position-relative' style={{ minHeight: '200px' }}>
      {/* En el modal "Mi perfil" no se cambia el título de la pestaña (al cerrarlo quedaría el nombre) */}
      {!enModal && <PageBreadCumb title={nombreCompleto} />}
      <LoadingOverlay show={cargando && !perfil} interno texto='Cargando usuario' />
      {usuario && (
        <>
          <div className='card-info__cabecera'>
            <AvatarFoto
              src={getBlobUrl(colaborador?.url_avatar_ultimo)}
              alt={nombreCompleto}
              ajuste={colaborador ? ajusteAvatarUltimo(colaborador) : null}
              tamano={100}
              className='card-info__foto'
              cargando={subiendo}
              // Sin colaborador no hay persona a la cual ponerle foto
              onClick={colaborador && perfil.puedeEditar ? () => setShowModalAvatar(true) : undefined}
            />
            <div className='card-info__datos'>
              <span className='card-info__nombre color-mode-actual'>
                {nombreCompleto}
                {usuario.usuario && <span className='d-block small fw-normal opacity-75'>@{usuario.usuario}</span>}
              </span>
              <div className='card-info__contacto'>
                <div className='card-info__campo'>
                  <span className='card-info__etiqueta'>Rol:</span>
                  <span>
                    {usuario.label_rol || <span className='opacity-75'>Sin rol</span>}
                    {usuario.is_super_user && <span className='badge bg-primary ms-2'>Super usuario</span>}
                  </span>
                </div>
                <div className='card-info__campo'>
                  <span className='card-info__etiqueta'>Email:</span>
                  <span className='text-break'>{email?.trim() || <span className='opacity-75'>Sin email</span>}</span>
                </div>
                <div className='card-info__campo'>
                  <span className='card-info__etiqueta'>Teléfono:</span>
                  <span className='text-break'>{telefono?.trim() || <span className='opacity-75'>Sin teléfono</span>}</span>
                </div>
              </div>
            </div>
          </div>
          {puedeEliminar && (
            // order-last: los hijos de la tarjeta se ordenan con order (_perfilLayout.scss)
            <div className='order-last mt-auto pt-3'>
              <ButtonCR
                label={eliminando ? 'Eliminando...' : 'Eliminar usuario'}
                variant='outline-danger'
                className='w-100 m-0'
                icon={<IconCR name='delete' size={14} className='' />}
                style={{ '--cr-color': 'currentColor' } as React.CSSProperties}
                onClick={eliminar}
                disabled={eliminando}
              />
            </div>
          )}
          {colaborador && (
            <ModalCustomAvatar
              show={showModalAvatar}
              onHide={() => setShowModalAvatar(false)}
              uid_location={colaborador.uid_avatar}
              onAjustado={() => alTerminar(true)}
              alt={nombreCompleto}
              cargando={subiendo}
              onActualizar={async (archivo) => alTerminar(await subirFoto(colaborador, archivo))}
              onEliminar={async () => alTerminar(await eliminarFoto(colaborador))}
            />
          )}
        </>
      )}
      {!cargando && !perfil && <p className='small opacity-75 text-center mb-0'>No se encontró el usuario.</p>}
    </div>
  )
}
