import { useState } from 'react'
import Swal from 'sweetalert2'
import httpClient from '@/common/helpers/httpClient'
import { mensajeError } from '@/helpers/mensajeError'

/** Notificación (tabla notification) de la empresa del usuario logueado */
export type NotificacionProps = {
  id: number
  id_tipo_notification: number
  /** null = creada a mano (sin regla) */
  id_regla: number | null
  titulo: string
  mensaje: string | null
  prioridad: string | null
  /** Qué registro la originó (ej. 'venta') junto con id_referencia */
  referencia_tipo: string | null
  id_referencia: number | null
  /** ISO; null = sin programar */
  fecha_programada: string | null
}

/** Texto vacío se guarda como null */
const textoONull = (texto: string | null) => texto?.trim() || null

export const useNotificaciones = () => {
  const [notificaciones, setNotificaciones] = useState<NotificacionProps[]>([])
  const [cargando, setCargando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const obtenerNotificaciones = async () => {
    setCargando(true)
    setError('')
    try {
      const { data } = await httpClient.get('/notification')
      setNotificaciones(data as NotificacionProps[])
    } catch (e) {
      setError(mensajeError(e))
    } finally {
      setCargando(false)
    }
  }

  /** id 0 = crear. Devuelve si se guardó */
  const guardarNotificacion = async ({ id, ...n }: NotificacionProps): Promise<boolean> => {
    const cambios = {
      id_tipo_notification: n.id_tipo_notification,
      id_regla: n.id_regla,
      titulo: n.titulo.trim(),
      mensaje: textoONull(n.mensaje),
      prioridad: textoONull(n.prioridad),
      referencia_tipo: textoONull(n.referencia_tipo),
      id_referencia: n.id_referencia,
      fecha_programada: n.fecha_programada,
    }
    setGuardando(true)
    try {
      if (id) await httpClient.patch(`/notification/id/${id}`, cambios)
      else await httpClient.post('/notification', cambios)
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo guardar la notificación', html: mensajeError(e) })
      return false
    } finally {
      setGuardando(false)
    }
    await obtenerNotificaciones()
    return true
  }

  /** La tabla no tiene flag: se borra, con confirmación */
  const eliminarNotificacion = async ({ id, titulo }: NotificacionProps) => {
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar?',
      text: `Se eliminará la notificación "${titulo}". No se puede deshacer.`,
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    })
    if (!isConfirmed) return
    try {
      await httpClient.delete(`/notification/id/${id}`)
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo eliminar la notificación', html: mensajeError(e) })
      return
    }
    await obtenerNotificaciones()
  }

  return { notificaciones, cargando, guardando, error, obtenerNotificaciones, guardarNotificacion, eliminarNotificacion }
}
