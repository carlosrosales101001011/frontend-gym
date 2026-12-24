import { useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import IconCR from '@/components/Icons/IconCR'
import { CLASES_POSITION } from '@/components/Alerta/alertas'
import { reproducirSonidoNotificacion, type TonoNotificacion } from './sonidoNotificacion'
import { obtenerNotificaciones, quitarNotificacion, suscribirNotificaciones, type NotificacionProps, type PositionNotification } from './notificaciones'

const POSITION_DEFAULT: PositionNotification = 'bottom-right'

type TarjetaNotificacionProps = {
  header?: ReactNode
  body: ReactNode
  footer?: ReactNode
  /** Con onClose sale la ✕ en la esquina para cerrarla */
  onClose?: () => void
  /** Segundos hasta cerrarse sola (llama a onClose) con una barra de tiempo abajo; sin valor no se cierra sola */
  tiempoEnPantalla?: number
  /** Suena un "ding" al aparecer (por defecto true) */
  sonido?: boolean
  /** Qué suena (por defecto 'ding'; 'aviso' = campanita de 1.5 s) */
  tono?: TonoNotificacion
  className?: string
}

type NotificationCRProps = TarjetaNotificacionProps & {
  /** Lugar de la pantalla (por defecto 'bottom-left') */
  position?: PositionNotification
  /** Mostrarla u ocultarla (por defecto true) */
  show?: boolean
}

/** Lugar fijo de la pantalla donde se apilan las notificaciones: encima de los modales, debajo de las alertas */
const ZonaNotificaciones = ({ position, children }: { position: PositionNotification, children: ReactNode }) => createPortal(
  <div className={`position-fixed ${CLASES_POSITION[position]} p-3 d-flex flex-column gap-2`} style={{ zIndex: 1990 }}>
    {children}
  </div>,
  document.body,
)

/** La tarjeta: header (con ✕ si se puede cerrar), body, footer y, si se cierra sola, la barra de tiempo */
const TarjetaNotificacion = ({ header, body, footer, onClose, tiempoEnPantalla, sonido = true, tono = 'ding', className = '' }: TarjetaNotificacionProps) => {
  // Suena una sola vez, al aparecer
  useEffect(() => {
    if (sonido) reproducirSonidoNotificacion(tono)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montarse
  }, [])

  useEffect(() => {
    if (!tiempoEnPantalla) return
    const espera = setTimeout(() => onClose?.(), tiempoEnPantalla * 1000)
    return () => clearTimeout(espera)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo cuenta el tiempo con el que se abrió
  }, [tiempoEnPantalla])

  return (
    <div role="status" aria-live="polite" className={`notification-cr ${className}`}
      style={tiempoEnPantalla ? { '--notification-duracion': `${tiempoEnPantalla}s` } as CSSProperties : undefined}>
      {(header || onClose) && (
        <div className="notification-cr__header">
          <div className="notification-cr__titulo">{header}</div>
          {onClose && (
            <button type="button" className="notification-cr__cerrar" aria-label="Cerrar notificación" onClick={onClose}>
              <IconCR name="times" size={14} />
            </button>
          )}
        </div>
      )}
      <div className="notification-cr__body">{body}</div>
      {footer && <div className="notification-cr__footer">{footer}</div>}
      {!!tiempoEnPantalla && <span className="notification-cr__tiempo" aria-hidden="true" />}
    </div>
  )
}

/**
 * Notificación flotante: tarjeta del tema con header, body y footer, fija en una position de la pantalla
 * (encima de los modales, debajo de las alertas). No oscurece la pantalla. Estilos en _NotificationCR.scss.
 * Desde hooks o httpClient, usar mostrarNotificacion().
 * @example
 * <NotificationCR position="bottom-right" header="Nuevo mensaje" body="Tienes 3 citas hoy"
 *   footer={<ButtonCR label="Ver agenda" onClick={irAgenda} />} onClose={() => setVisible(false)} />
 */
export const NotificationCR = ({ position = POSITION_DEFAULT, show = true, ...tarjeta }: NotificationCRProps) => {
  if (!show) return null
  return (
    <ZonaNotificaciones position={position}>
      <TarjetaNotificacion {...tarjeta} />
    </ZonaNotificaciones>
  )
}

/** El concepto con la palabra de resaltar (si está) en negrita y mayúscula */
const ConceptoResaltado = ({ concepto, resaltar }: Pick<NotificacionProps, 'concepto' | 'resaltar'>) => {
  const inicio = resaltar ? concepto.indexOf(resaltar) : -1
  if (!resaltar || inicio < 0) return concepto
  return (
    <>
      {concepto.slice(0, inicio)}
      <strong className="text-uppercase">{resaltar}</strong>
      {concepto.slice(inicio + resaltar.length)}
    </>
  )
}

/** Notificaciones de mostrarNotificacion(), agrupadas por position. Va una sola vez, en App */
export const ContenedorNotificacionesCR = () => {
  const notificaciones = useSyncExternalStore(suscribirNotificaciones, obtenerNotificaciones)
  const positions = [...new Set(notificaciones.map(({ position = POSITION_DEFAULT }) => position))]
  return positions.map((position) => (
    <ZonaNotificaciones key={position} position={position}>
      {notificaciones
        .filter((n) => (n.position ?? POSITION_DEFAULT) === position)
        .map(({ id, header, concepto, resaltar, tiempoEnPantalla = 4, sonido, tono, icono }) => (
          <TarjetaNotificacion key={id} tiempoEnPantalla={tiempoEnPantalla} sonido={sonido} tono={tono} onClose={() => quitarNotificacion(id)}
            header={(
              <span className="d-inline-flex align-items-center gap-2">
                {icono
                  ? <IconCR name={icono} size={16} className="text-primary" />
                  : <span className="notification-cr__icono-exito"><IconCR name="check" size={12} className="" /></span>}
                {header}
              </span>
            )}
            body={<ConceptoResaltado concepto={concepto} resaltar={resaltar} />} />
        ))}
    </ZonaNotificaciones>
  ))
}
