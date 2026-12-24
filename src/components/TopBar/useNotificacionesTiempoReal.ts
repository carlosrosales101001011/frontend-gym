import { useEffect, useEffectEvent } from 'react'
import { crearSocket } from '@/common/helpers/socketClient'

/** Respaldo por si el socket se cae sin avisar: se vuelve a preguntar cada tanto igual */
const RESPALDO_MS = 5 * 60_000

/**
 * Campanita en vivo (socket /notificaciones): llama a recargar al montarse, cuando el backend avisa que llegaron
 * notificaciones nuevas o que se marcaron como leídas en otra pestaña, al reconectarse (lo que se perdió sin conexión)
 * y, de respaldo, cada 5 minutos.
 */
export const useNotificacionesTiempoReal = (recargar: () => void) => {
  // useEffectEvent: el socket se crea una sola vez, pero siempre llama a la versión actual de recargar
  const alAvisar = useEffectEvent(() => recargar())

  useEffect(() => {
    alAvisar()
    const socket = crearSocket('notificaciones')
    socket.on('notificacion:nueva', () => alAvisar())
    socket.on('notificacion:leidas', () => alAvisar())
    socket.io.on('reconnect', () => alAvisar())
    socket.connect()
    const respaldo = setInterval(() => alAvisar(), RESPALDO_MS)
    return () => {
      clearInterval(respaldo)
      socket.io.off('reconnect')
      socket.disconnect()
    }
  }, [])
}
