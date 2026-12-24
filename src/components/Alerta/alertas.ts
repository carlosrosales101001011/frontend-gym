import { codigoUltimoError } from '@/common/helpers/httpClient'

export type VarianteAlerta = 'warning' | 'success' | 'error'

export type PositionAlerta =
  | 'top-left' | 'top' | 'top-right'
  | 'left' | 'center' | 'right'
  | 'bottom-left' | 'bottom' | 'bottom-right'

export const POSITION_DEFAULT: PositionAlerta = 'center'

/** Clases de Bootstrap que ubican un elemento fijo en cada position (alertas y NotificationCR) */
export const CLASES_POSITION: Record<PositionAlerta, string> = {
  'top-left': 'top-0 start-0',
  top: 'top-0 start-50 translate-middle-x',
  'top-right': 'top-0 end-0',
  left: 'top-50 start-0 translate-middle-y',
  center: 'top-50 start-50 translate-middle',
  right: 'top-50 end-0 translate-middle-y',
  'bottom-left': 'bottom-0 start-0',
  bottom: 'bottom-0 start-50 translate-middle-x',
  'bottom-right': 'bottom-0 end-0',
}

export type AlertaProps = {
  variante: VarianteAlerta
  /** Texto a la derecha del ícono */
  concepto: string
  /** Segundos que se ve la alerta */
  tiempoEnPantalla?: number
  /** Lugar de la pantalla (por defecto 'center') */
  position?: PositionAlerta
}

type AlertaEnPantalla = AlertaProps & { id: number }

let alertas: AlertaEnPantalla[] = []
let siguienteId = 1
const suscriptores = new Set<() => void>()

const actualizar = (nuevas: AlertaEnPantalla[]) => {
  alertas = nuevas
  suscriptores.forEach((avisar) => avisar())
}

/** Para ContenedorAlertasCR */
export const suscribirAlertas = (avisar: () => void) => {
  suscriptores.add(avisar)
  return () => { suscriptores.delete(avisar) }
}
export const obtenerAlertas = () => alertas
export const quitarAlerta = (id: number) => actualizar(alertas.filter((alerta) => alerta.id !== id))

/** Muestra una alerta desde cualquier parte (hooks incluidos); sigue visible aunque cambie la página */
export const mostrarAlerta = (alerta: AlertaProps) => actualizar([...alertas, { ...alerta, id: siguienteId++ }])

/** Alerta de error de la última petición: "Error al hacer la última acción [404]" */
export const alertaError = (opciones?: Pick<AlertaProps, 'tiempoEnPantalla' | 'position'>) => {
  const codigo = codigoUltimoError()
  mostrarAlerta({
    variante: 'error',
    concepto: `Error al hacer la última acción${codigo ? ` [${codigo}]` : ''}`,
    ...opciones,
  })
}
