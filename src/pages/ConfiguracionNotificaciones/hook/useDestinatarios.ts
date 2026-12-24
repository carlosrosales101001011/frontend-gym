import { useState } from 'react'
import Swal from 'sweetalert2'
import httpClient from '@/common/helpers/httpClient'
import { mensajeError } from '@/helpers/mensajeError'
import type { AvatarPersonaApi } from '@/components/Avatar/PersonaConAvatar'

/** Usuario activo de la empresa que puede recibir notificaciones */
export type UsuarioDestinatarioProps = {
  id: number
  nombres: string
  apellidos: string
  usuario: string | null
  label_rol: string | null
  avatar: AvatarPersonaApi
}

/** Destinatarios de una notificación (tabla notification_destinatario) */
export const useDestinatarios = (idNotificacion: number) => {
  const [usuarios, setUsuarios] = useState<UsuarioDestinatarioProps[]>([])
  /** Ids de los usuarios que la reciben (lo guardado en el backend) */
  const [guardados, setGuardados] = useState<number[]>([])
  const [cargando, setCargando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const obtener = async () => {
    setCargando(true)
    setError('')
    try {
      const [{ data: lista }, { data: ids }] = await Promise.all([
        httpClient.get('/notification/usuarios-destinatarios'),
        httpClient.get(`/notification/id/${idNotificacion}/destinatarios`),
      ])
      setUsuarios(lista as UsuarioDestinatarioProps[])
      setGuardados(ids as number[])
    } catch (e) {
      setError(mensajeError(e))
    } finally {
      setCargando(false)
    }
  }

  /** Deja como destinatarios exactamente a ids. Devuelve si se guardó */
  const guardar = async (ids: number[]): Promise<boolean> => {
    setGuardando(true)
    try {
      await httpClient.put(`/notification/id/${idNotificacion}/destinatarios`, { ids_user: ids })
      setGuardados(ids)
      return true
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudieron guardar los destinatarios', html: mensajeError(e) })
      return false
    } finally {
      setGuardando(false)
    }
  }

  return { usuarios, guardados, cargando, guardando, error, obtener, guardar }
}
