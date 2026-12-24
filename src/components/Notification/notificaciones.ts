import type { PositionAlerta } from '@/components/Alerta/alertas'
import type { IconName } from '@/components/Icons/IconCR'
import type { TonoNotificacion } from './sonidoNotificacion'

export type PositionNotification = PositionAlerta

/** Notificación lanzada desde cualquier parte (hooks, httpClient); la dibuja ContenedorNotificacionesCR */
export type NotificacionProps = {
  /** Título del header */
  header: string
  /** Texto del body */
  concepto: string
  /** Palabra del concepto que se muestra en negrita y mayúscula (ej. 'registrados') */
  resaltar?: string
  /** Lugar de la pantalla (por defecto 'bottom-left') */
  position?: PositionNotification
  /** Segundos que se ve (por defecto 4) */
  tiempoEnPantalla?: number
  /** Suena un "ding" al aparecer (por defecto true) */
  sonido?: boolean
  /** Qué suena (por defecto 'ding'; 'aviso' = campanita de 1.5 s) */
  tono?: TonoNotificacion
  /** Ícono del header; sin valor, el check verde de éxito */
  icono?: IconName
}

export type NotificacionEnPantalla = NotificacionProps & { id: number }

let notificaciones: NotificacionEnPantalla[] = []
let siguienteId = 1
const suscriptores = new Set<() => void>()

const actualizar = (nuevas: NotificacionEnPantalla[]) => {
  notificaciones = nuevas
  suscriptores.forEach((avisar) => avisar())
}

/** Para ContenedorNotificacionesCR */
export const suscribirNotificaciones = (avisar: () => void) => {
  suscriptores.add(avisar)
  return () => { suscriptores.delete(avisar) }
}
export const obtenerNotificaciones = () => notificaciones
export const quitarNotificacion = (id: number) => actualizar(notificaciones.filter((n) => n.id !== id))

/** Muestra una notificación desde cualquier parte; sigue visible aunque cambie la página */
export const mostrarNotificacion = (notificacion: NotificacionProps) => actualizar([...notificaciones, { ...notificacion, id: siguienteId++ }])
