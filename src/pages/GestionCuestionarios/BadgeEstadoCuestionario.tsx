import { BadgeCR } from '@/components/Badge/BadgeCR'
import { ESTADO_CUESTIONARIO } from './cuestionarioUi'
import type { EstadoCuestionario } from './fakeCuestionarios'

/** Estado del cuestionario: fondo pastel, punto y letras del color fuerte del tono */
export const BadgeEstadoCuestionario = ({ estado, className = '' }: { estado: EstadoCuestionario, className?: string }) => {
  const { label, tono } = ESTADO_CUESTIONARIO[estado]
  const punto = <span className="rounded-circle d-inline-block flex-shrink-0" style={{ width: 7, height: 7, background: `var(--bs-${tono}-text-emphasis)` }} />
  return <BadgeCR pastel={tono} textoFuerte icon={punto} label={label} className={`rounded-pill px-2 py-1 ${className}`} />
}
