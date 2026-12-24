import { useEffect, useSyncExternalStore, type CSSProperties } from 'react'
import IconCR, { type IconName } from '@/components/Icons/IconCR'
import { CLASES_POSITION, obtenerAlertas, POSITION_DEFAULT, quitarAlerta, suscribirAlertas, type AlertaProps, type PositionAlerta, type VarianteAlerta } from './alertas'

/** Color (variable rgb de Bootstrap), ícono y título de cada variante. Estilos en _AlertaCR.scss */
const ESTILO_VARIANTE: Record<VarianteAlerta, { rgb: string, icono: IconName, titulo: string }> = {
  warning: { rgb: 'var(--bs-warning-rgb)', icono: 'warning', titulo: 'Atención' },
  success: { rgb: 'var(--bs-success-rgb)', icono: 'check', titulo: '¡Listo!' },
  error: { rgb: 'var(--bs-danger-rgb)', icono: 'times', titulo: 'Algo salió mal' },
}

type AlertaCRProps = AlertaProps & {
  /** Al cumplirse tiempoEnPantalla */
  onClose?: () => void
}

/** Oscurece la pantalla mientras hay alertas: tampoco deja hacer click detrás */
const OverlayAlertas = () => <div className="alerta-cr-overlay" />

/** Lugar de la pantalla donde se apilan las alertas, encima de los modales */
const ZonaAlertas = ({ position, children }: { position: PositionAlerta, children: React.ReactNode }) => (
  <div className={`position-fixed ${CLASES_POSITION[position]} p-3 d-flex flex-column gap-2`} style={{ zIndex: 2000 }}>
    {children}
  </div>
)

/**
 * Tarjeta del tema, centrada: ícono en círculo del color de la variante arriba, título y concepto debajo, ✕ en la esquina
 * y una barra abajo que muestra el tiempo que le queda. Se cierra sola (por defecto a los 3 segundos)
 */
const TarjetaAlerta = ({ variante, concepto, tiempoEnPantalla = 3, onClose }: AlertaCRProps) => {
  const { rgb, icono, titulo } = ESTILO_VARIANTE[variante]

  useEffect(() => {
    const espera = setTimeout(() => onClose?.(), tiempoEnPantalla * 1000)
    return () => clearTimeout(espera)
  }, [tiempoEnPantalla])

  return (
    <div role="alert" className="alerta-cr" style={{ '--alerta-rgb': rgb, '--alerta-duracion': `${tiempoEnPantalla}s` } as CSSProperties}>
      <span className="alerta-cr__icono">
        <IconCR name={icono} size={28} className="" />
      </span>
      <div className="alerta-cr__texto">
        <p className="alerta-cr__titulo">{titulo}</p>
        <p className="alerta-cr__concepto">{concepto}</p>
      </div>
      {onClose && (
        <button type="button" className="alerta-cr__cerrar" aria-label="Cerrar" onClick={onClose}>
          <IconCR name="times" size={14} />
        </button>
      )}
      <span className="alerta-cr__tiempo" aria-hidden="true" />
    </div>
  )
}

/** Alerta suelta dentro de un componente; desde hooks o para que siga visible al cambiar de página, usar mostrarAlerta() */
export const AlertaCR = ({ position = POSITION_DEFAULT, ...alerta }: AlertaCRProps) => (
  <>
    <OverlayAlertas />
    <ZonaAlertas position={position}>
      <TarjetaAlerta {...alerta} />
    </ZonaAlertas>
  </>
)

/** Alertas de mostrarAlerta(), agrupadas por position. Va una sola vez, en App */
export const ContenedorAlertasCR = () => {
  const alertas = useSyncExternalStore(suscribirAlertas, obtenerAlertas)
  const positions = [...new Set(alertas.map(({ position = POSITION_DEFAULT }) => position))]
  if (alertas.length === 0) return null
  return (
    <>
      <OverlayAlertas />
      {positions.map((position) => (
        <ZonaAlertas key={position} position={position}>
          {alertas
            .filter((alerta) => (alerta.position ?? POSITION_DEFAULT) === position)
            .map(({ id, ...alerta }) => <TarjetaAlerta key={id} {...alerta} onClose={() => quitarAlerta(id)} />)}
        </ZonaAlertas>
      ))}
    </>
  )
}
