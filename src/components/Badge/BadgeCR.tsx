
import type { ReactNode } from 'react'

/** Tonos del fondo pastel (true = primario) */
type TonoPastel = 'primary' | 'success' | 'warning' | 'secondary' | 'danger'

type BadgeCRProps = {
  label: string
  /** Clases extra (ej. fs-6 para letra más grande) */
  className?: string
  /** Fondo pastel y letras negras (en vez del negro del sistema): true = primario, o el tono que se pase */
  pastel?: boolean | TonoPastel
  /** Ícono antes del texto */
  icon?: ReactNode
  /** Con pastel: letras del color fuerte del tono (ej. verde oscuro sobre verde pastel) en vez de negras */
  textoFuerte?: boolean
} & (
  /** Con onRemove sale la X para quitarlo; sin él es solo informativo */
  | { id: number, onRemove: (id: number) => void }
  | { id?: never, onRemove?: never }
)

/** Badge negro del sistema (o pastel con pastel): informativo, o con X para quitarlo si se pasa onRemove */
export const BadgeCR = ({ label, className = '', pastel = false, icon, textoFuerte = false, id, onRemove }: BadgeCRProps) => {
  const tono = pastel === true ? 'primary' : pastel
  const fondo = tono ? `bg-${tono}-subtle ${textoFuerte ? `text-${tono}-emphasis` : 'text-black'}` : 'bg-black text-white'
  return (
    <span className={`badge ${fondo} section-assignment__badge d-inline-flex align-items-center ${icon ? 'gap-1' : ''} ${className}`}>
      {icon}
      {label}
      {onRemove && (
        <button
          type="button"
          className={`btn-close ${pastel ? '' : 'btn-close-white'} ms-2 section-assignment__badge-close`}
          aria-label={`Quitar ${label}`}
          onClick={() => onRemove(id)}
        />
      )}
    </span>
  );
}
