import { useState } from 'react'
import Swal from 'sweetalert2'
import httpClient from '@/common/helpers/httpClient'
import { mensajeError } from '@/helpers/mensajeError'

/** Tipo de notificación (tabla notification_tipo) */
export type TipoNotificacionProps = {
  id: number
  codigo: string
  nombre: string
  categoria: string | null
  prioridad_default: string | null
  /** Nombre de un ícono de IconCR; null = sin ícono */
  icono: string | null
  is_active: boolean
}

/** Texto vacío se guarda como null */
const textoONull = (texto: string | null) => texto?.trim() || null

export const useTiposNotificaciones = () => {
  const [tipos, setTipos] = useState<TipoNotificacionProps[]>([])
  const [cargando, setCargando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(false)

  const obtenerTipos = async () => {
    setCargando(true)
    setError(false)
    try {
      const { data } = await httpClient.get('/notification-tipo')
      setTipos(data as TipoNotificacionProps[])
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }

  /** id 0 = crear. Devuelve si se guardó */
  const guardarTipo = async ({ id, codigo, nombre, categoria, prioridad_default, icono, is_active }: TipoNotificacionProps): Promise<boolean> => {
    const cambios = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      categoria: textoONull(categoria),
      prioridad_default: textoONull(prioridad_default),
      icono,
      is_active,
    }
    setGuardando(true)
    try {
      if (id) await httpClient.patch(`/notification-tipo/id/${id}`, cambios)
      else await httpClient.post('/notification-tipo', cambios)
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo guardar el tipo de notificación', html: mensajeError(e) })
      return false
    } finally {
      setGuardando(false)
    }
    await obtenerTipos()
    return true
  }

  /** Activa o desactiva desde el card (sin abrir el modal) */
  const cambiarActivo = async (tipo: TipoNotificacionProps, is_active: boolean) => {
    try {
      await httpClient.patch(`/notification-tipo/id/${tipo.id}`, { is_active })
      setTipos((actuales) => actuales.map((t) => (t.id === tipo.id ? { ...t, is_active } : t)))
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo cambiar el estado', html: mensajeError(e) })
      await obtenerTipos()
    }
  }

  /** Borrado lógico (flag = false), con confirmación */
  const eliminarTipo = async ({ id, nombre }: TipoNotificacionProps) => {
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar?',
      text: `Se eliminará el tipo de notificación "${nombre}".`,
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    })
    if (!isConfirmed) return
    try {
      await httpClient.delete(`/notification-tipo/id/${id}`)
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo eliminar el tipo de notificación', html: mensajeError(e) })
      return
    }
    await obtenerTipos()
  }

  return { tipos, cargando, guardando, error, obtenerTipos, guardarTipo, cambiarActivo, eliminarTipo }
}
