import { useState } from 'react'
import Swal from 'sweetalert2'
import httpClient from '@/common/helpers/httpClient'
import { mensajeError } from '@/helpers/mensajeError'

/** Valores de notification_regla.frecuencia */
export const FRECUENCIAS_REGLA = ['UNA_VEZ', 'DIARIA', 'SEMANAL', 'MENSUAL'] as const
export type FrecuenciaRegla = typeof FRECUENCIAS_REGLA[number]

/** UNA_VEZ → "Una vez" */
export const textoFrecuencia = (frecuencia: string) => frecuencia.charAt(0) + frecuencia.slice(1).toLowerCase().replace('_', ' ')

/** Regla de notificación (tabla notification_regla) de la empresa del usuario */
export type ReglaNotificacionProps = {
  id: number
  id_tipo_notification: number
  /** null = todas las sucursales */
  id_sucursal: number | null
  dias_anticipacion: number | null
  frecuencia: FrecuenciaRegla | null
  /** Mensaje de las notificaciones que genera */
  mensaje: string | null
  is_active: boolean
}

/** Reglas de un tipo de notificación (el back usa la empresa del usuario logueado) */
export const useReglasNotificacion = (idTipo: number) => {
  const [reglas, setReglas] = useState<ReglaNotificacionProps[]>([])
  const [cargando, setCargando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const obtenerReglas = async () => {
    setCargando(true)
    setError('')
    try {
      const { data } = await httpClient.get(`/notification-regla/tipo/${idTipo}`)
      setReglas(data as ReglaNotificacionProps[])
    } catch (e) {
      setError(mensajeError(e))
    } finally {
      setCargando(false)
    }
  }

  /** id 0 = crear. Devuelve si se guardó */
  const guardarRegla = async ({ id, id_sucursal, dias_anticipacion, frecuencia, mensaje, is_active }: ReglaNotificacionProps): Promise<boolean> => {
    // Mensaje vacío se guarda como null
    const cambios = { id_sucursal, dias_anticipacion, frecuencia, mensaje: mensaje?.trim() || null, is_active }
    setGuardando(true)
    try {
      if (id) await httpClient.patch(`/notification-regla/id/${id}`, cambios)
      else await httpClient.post('/notification-regla', { ...cambios, id_tipo_notification: idTipo })
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo guardar la regla', html: mensajeError(e) })
      return false
    } finally {
      setGuardando(false)
    }
    await obtenerReglas()
    return true
  }

  const cambiarActivo = async (regla: ReglaNotificacionProps, is_active: boolean) => {
    try {
      await httpClient.patch(`/notification-regla/id/${regla.id}`, { is_active })
      setReglas((actuales) => actuales.map((r) => (r.id === regla.id ? { ...r, is_active } : r)))
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo cambiar el estado', html: mensajeError(e) })
      await obtenerReglas()
    }
  }

  /** La tabla no tiene flag: se borra, con confirmación */
  const eliminarRegla = async ({ id }: ReglaNotificacionProps) => {
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar?',
      text: `Se eliminará la regla #${id}. No se puede deshacer.`,
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    })
    if (!isConfirmed) return
    try {
      await httpClient.delete(`/notification-regla/id/${id}`)
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo eliminar la regla', html: mensajeError(e) })
      return
    }
    await obtenerReglas()
  }

  return { reglas, cargando, guardando, error, obtenerReglas, guardarRegla, cambiarActivo, eliminarRegla }
}
