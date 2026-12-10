import type { ReactNode } from 'react'
import IconCR from '@/components/Icons/IconCR'
import type { PreguntaProps } from '../../data/fakePerfilCuestionario'
import { ICONO_CALIFICACION } from './tiposPregunta'

type IconosCalificacionProps = {
  pregunta: Pick<PreguntaProps, 'cantidad_iconos' | 'icono'>
  /** Cuántos van llenos (la respuesta); sin valor, todos vacíos */
  valor?: number
  /** Número encima de cada ícono (vista previa del editor) */
  numerados?: boolean
  size?: number
  /** Algo debajo de cada ícono (ej. el botón de enlace en el editor) */
  debajo?: (indice: number) => ReactNode
  /** Click en un ícono (ej. la vista previa): recibe su posición */
  onElegir?: (indice: number) => void
}

/** Fila de íconos de una pregunta de calificación (estrellitas, corazones o likes) */
export const IconosCalificacion = ({ pregunta: { cantidad_iconos = 5, icono = 'estrella' }, valor = 0, numerados = false, size = 24, debajo, onElegir }: IconosCalificacionProps) => {
  const { label, vacio, lleno, color } = ICONO_CALIFICACION[icono]

  return (
    <div className={`d-flex flex-wrap align-items-center ${numerados ? 'gap-3' : 'gap-1'}`} aria-label={`Calificación ${valor ? `${valor} ` : ''}de ${cantidad_iconos} (${label})`}>
      {Array.from({ length: cantidad_iconos }, (_, i) => (
        <div key={i} className="d-flex flex-column align-items-center small text-muted"
          {...(onElegir && { role: 'button', style: { cursor: 'pointer' }, title: String(i + 1), onClick: () => onElegir(i) })}>
          {numerados && i + 1}
          <IconCR name={i < valor ? lleno : vacio} size={size} className={color} />
          {debajo?.(i)}
        </div>
      ))}
    </div>
  )
}
