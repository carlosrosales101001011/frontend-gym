import type { CSSProperties } from 'react'

/** Azul del tema ($blue); text-primary no sirve porque el primario es rojo */
const AZUL = '#2c8ef8'

/** Separa las variables [@propiedad] del resto del texto (el grupo hace que split las conserve) */
const VARIABLE = /(\[@[A-Za-z0-9_]+\])/

type MensajeConVariablesProps = {
  mensaje: string
  className?: string
  style?: CSSProperties
  title?: string
}

/** Mensaje de una notificación: respeta espacios y saltos de línea, y las variables [@propiedad] van en azul */
export const MensajeConVariables = ({ mensaje, className = '', style, title }: MensajeConVariablesProps) => (
  <p className={`text-break ${className}`} style={{ whiteSpace: 'pre-wrap', ...style }} title={title}>
    {mensaje.split(VARIABLE).map((parte, i) => (
      // Las posiciones impares son las variables
      // --cr-color: la regla global * { color } pinta cada elemento con esa variable
      i % 2 === 1 ? <span key={i} className="fw-semibold" style={{ color: AZUL, '--cr-color': AZUL } as CSSProperties}>{parte}</span> : parte
    ))}
  </p>
)
