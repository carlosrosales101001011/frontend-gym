import { Link } from 'react-router-dom'
import type { RecordatorioProps } from './logicaRecordatorios'

/**
 * Título de un recordatorio. Si tiene enlace (cumpleaños de alguien cuyo perfil el usuario puede ver),
 * va en azul y subrayado y abre ese perfil; si no, texto normal
 */
export const TituloRecordatorio = ({ recordatorio: { titulo, enlace } }: { recordatorio: RecordatorioProps }) => enlace ? (
  // stopPropagation: el click no llega a la fila o tarjeta de atrás
  <Link to={enlace} className="text-azul-url text-decoration-underline" onClick={(e) => e.stopPropagation()}>{titulo}</Link>
) : <>{titulo}</>
