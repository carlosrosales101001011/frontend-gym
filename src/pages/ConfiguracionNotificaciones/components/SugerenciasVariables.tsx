import { useEffect, useRef } from 'react'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import type { CatalogoEntidadProps } from '../hook/useCatalogoEntidades'

type SugerenciasVariablesProps = {
  /** Propiedades que coinciden con lo escrito después de "[@" */
  opciones: CatalogoEntidadProps[]
  busqueda: string
  /** Posición resaltada (flechas) */
  activa: number
  /** -1 = anterior, 1 = siguiente */
  onMover: (paso: number) => void
  onElegir: (propiedad: string) => void
}

/** mousedown sin acción por defecto: los clicks no le quitan el foco al textarea */
const sinPerderFoco = (e: React.MouseEvent) => e.preventDefault()

/** Propiedades de catalogo_entidades en una fila horizontal, con flechas a los lados; va debajo del textarea del mensaje */
export const SugerenciasVariables = ({ opciones, busqueda, activa, onMover, onElegir }: SugerenciasVariablesProps) => {
  const fila = useRef<HTMLDivElement>(null)

  // La opción resaltada siempre queda a la vista dentro de la fila
  useEffect(() => {
    fila.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
  }, [activa, opciones.length])

  if (opciones.length === 0) {
    return <div className="small text-muted border rounded-3 px-3 py-2 mb-3">Ninguna propiedad coincide con "{busqueda}".</div>
  }

  return (
    <div className="d-flex align-items-center border rounded-3 mb-3">
      <ButtonCR title="Anterior" aria-label="Variable anterior" variant="link" className="flex-shrink-0 m-0"
        icon={<IconCR name="arrowLeft" size={18} />} onMouseDown={sinPerderFoco} onClick={() => onMover(-1)} />
      <div ref={fila} className="d-flex gap-2 py-2 flex-grow-1 overflow-auto" style={{ scrollbarWidth: 'none' }}
        role="listbox" aria-label="Variables del mensaje" aria-orientation="horizontal">
        {opciones.map((c, i) => (
          <span key={c.id} role="option" aria-selected={i === activa}
            className={`small text-nowrap border rounded-pill px-3 py-1 ${i === activa ? 'bg-primary-subtle border-primary fw-semibold' : ''}`}
            style={{ cursor: 'pointer' }} onMouseDown={sinPerderFoco} onClick={() => onElegir(c.propiedad)}>
            {c.propiedad}
          </span>
        ))}
      </div>
      <ButtonCR title="Siguiente" aria-label="Variable siguiente" variant="link" className="flex-shrink-0 m-0"
        icon={<IconCR name="arrowRight" size={18} />} onMouseDown={sinPerderFoco} onClick={() => onMover(1)} />
    </div>
  )
}
