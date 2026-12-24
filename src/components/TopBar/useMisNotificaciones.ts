import { useState } from 'react'
import httpClient from '@/common/helpers/httpClient'
import { NOMBRES_ICONOS, type IconName } from '@/components/Icons/IconCR'
import { mostrarNotificacion } from '@/components/Notification/notificaciones'

/** Notificación que le llegó al usuario de la sesión (campanita del Topbar) */
export type MiNotificacionProps = {
  /** Fila de notification_destinatario (es la que se marca como leída) */
  id_destinatario: number
  id_notification: number
  titulo: string
  mensaje: string | null
  prioridad: string | null
  fecha_programada: string | null
  leido: boolean
  fecha_lectura: string | null
  nombre_tipo: string | null
  /** Ícono del tipo (nombre de IconCR) */
  icono: string | null
}

/** Última notificación avisada en esta pestaña (id_destinatario): sobrevive a la recarga entre secciones */
const CLAVE_ULTIMA_AVISADA = 'notificaciones_ultima_avisada'
/** Hasta cuántas se muestran una por una; si llegan más, sale un solo aviso con el total */
const MAX_AVISOS_SUELTOS = 3
/** Segundos que se ve cada aviso */
const SEGUNDOS_AVISO = 8

const iconoAviso = (icono: string | null): IconName => NOMBRES_ICONOS.find((nombre) => nombre === icono) ?? 'notificaciones'

/**
 * Avisa con sonido y una notificación flotante las no leídas que llegaron después de la última avisada.
 * La primera vez (pestaña nueva) solo guarda la marca: lo que ya estaba en la campanita no suena.
 */
const avisarNuevas = (lista: MiNotificacionProps[]) => {
  const ultimaId = Math.max(0, ...lista.map((n) => n.id_destinatario))
  const guardada = sessionStorage.getItem(CLAVE_ULTIMA_AVISADA)
  sessionStorage.setItem(CLAVE_ULTIMA_AVISADA, String(Math.max(ultimaId, Number(guardada ?? 0))))
  if (guardada === null) return

  const nuevas = lista.filter((n) => !n.leido && n.id_destinatario > Number(guardada))
  if (nuevas.length > MAX_AVISOS_SUELTOS) {
    mostrarNotificacion({
      header: 'Notificaciones nuevas',
      concepto: `Tienes ${nuevas.length} notificaciones nuevas en la campanita`,
      resaltar: String(nuevas.length),
      icono: 'notificaciones',
      position: 'bottom-right',
      tiempoEnPantalla: SEGUNDOS_AVISO,
      tono: 'aviso',
    })
    return
  }
  // Del más antiguo al más nuevo; suena solo el primero
  nuevas.reverse().forEach((n, i) => mostrarNotificacion({
    header: n.nombre_tipo || 'Nueva notificación',
    concepto: n.mensaje ? `${n.titulo}: ${n.mensaje}` : n.titulo,
    resaltar: n.titulo,
    icono: iconoAviso(n.icono),
    position: 'bottom-right',
    tiempoEnPantalla: SEGUNDOS_AVISO,
    sonido: i === 0,
    tono: 'aviso',
  }))
}

/** Notificaciones del usuario de la sesión: las que ya pasó el cron a notification_envio */
export const useMisNotificaciones = ({ avisar = false }: { avisar?: boolean } = {}) => {
  const [notificaciones, setNotificaciones] = useState<MiNotificacionProps[]>([])
  const [noLeidas, setNoLeidas] = useState(0)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(false)

  const obtenerMisNotificaciones = async () => {
    try {
      setCargando(true)
      setError(false)
      const { data } = await httpClient.get('/notification/mias')
      setNotificaciones(data.lista as MiNotificacionProps[])
      if (avisar) avisarNuevas(data.lista as MiNotificacionProps[])
      setNoLeidas(data.no_leidas as number)
    } catch (e) {
      console.log(e)
      setError(true)
    } finally {
      setCargando(false)
    }
  }

  /** Marca como leídas (sin id: todas). Cambia la lista al toque y luego avisa al backend */
  const marcarLeida = async (idDestinatario?: number) => {
    const marcar = (n: MiNotificacionProps) => idDestinatario === undefined || n.id_destinatario === idDestinatario
    const cuantas = notificaciones.filter((n) => !n.leido && marcar(n)).length
    if (!cuantas && idDestinatario !== undefined) return
    setNotificaciones((lista) => lista.map((n) => (marcar(n) ? { ...n, leido: true } : n)))
    setNoLeidas((total) => (idDestinatario === undefined ? 0 : Math.max(0, total - cuantas)))
    try {
      await httpClient.patch('/notification/mias/leer', idDestinatario === undefined ? {} : { ids_destinatario: [idDestinatario] })
    } catch (e) {
      console.log(e)
      obtenerMisNotificaciones()
    }
  }

  return { notificaciones, noLeidas, cargando, error, obtenerMisNotificaciones, marcarLeida }
}
