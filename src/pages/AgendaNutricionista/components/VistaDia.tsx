import classNames from 'classnames'
import { Link } from 'react-router-dom'
import IconCR from '@/components/Icons/IconCR'
import { SkeletonEventosCalendario } from '@/components/Calendario/SkeletonEventosCalendario'
import { useAppSelector } from '@/stores/Store'
import { duracionEvento, esEventoBloqueado, eventosDelDia, obtenerEstado, TEXTO_EVENTO_BLOQUEADO } from '../helpers/agendaHelpers'
import type { EventoAgendaProps } from '../store/agendaNutricionistaSlice'

type VistaDiaProps = {
  fecha: Date
  eventos: EventoAgendaProps[]
  /** Mientras se piden las citas: skeleton en lugar de la lista */
  cargando?: boolean
  onSeleccionarEvento: (evento: EventoAgendaProps) => void
  /** Cita con borde brillante (coincidencia actual del buscador) */
  idResaltado?: number
}

/** Lista de los eventos del día ordenados por hora */
export const VistaDia = ({ fecha, eventos, cargando = false, onSeleccionarEvento, idResaltado }: VistaDiaProps) => {
  const { estados } = useAppSelector((state) => state.AGENDA_NUTRICIONISTA)
  const esSuperUsuario = useAppSelector((state) => state.SESION.usuario?.is_super_user)
  const eventosDia = eventosDelDia(eventos, fecha)

  if (cargando) return <SkeletonEventosCalendario variante="dia" />

  if (eventosDia.length === 0) {
    return <div className="text-center py-5">No hay eventos para este día</div>
  }

  return (
    <div className="d-flex flex-column gap-2">
      {eventosDia.map((evento) => {
        const estado = obtenerEstado(estados, evento.id_estado)
        const bloqueado = esEventoBloqueado(estados, evento, esSuperUsuario)
        return (
          <div
            key={evento.id}
            className={classNames('agenda__dia-item card-mode-actual', { 'item-hover-actual': !bloqueado, 'agenda__dia-item--bloqueado': bloqueado, 'agenda__dia-item--resaltado': evento.id === idResaltado })}
            style={{ borderLeftColor: evento.color ?? estado.color }}
            onClick={() => onSeleccionarEvento(evento)}
          >
            <div className="fw-bold fs-5" style={{ minWidth: 120 }}>
              {/* Sin duración (ej. un recordatorio): solo la hora */}
              {duracionEvento(evento) > 0 ? <>
                {evento.hora_inicio} - {evento.hora_fin}
                <div className="small fw-normal opacity-75">{duracionEvento(evento)} min</div>
              </> : evento.hora_inicio}
            </div>
            {!evento.label_cliente ? (
              <div className="flex-grow-1 fw-bold d-flex align-items-center gap-2">
                {bloqueado && <IconCR name="lock" size={14} />} {TEXTO_EVENTO_BLOQUEADO}
              </div>
            ) : (
              <div className="flex-grow-1">
                {/* Con etiqueta (ej. recordatorio): el tipo arriba y el ícono delante del nombre */}
                {evento.etiqueta && <div className="small text-muted">{evento.etiqueta}</div>}
                <div className="fw-bold d-flex align-items-center gap-2">
                  {evento.icono && <IconCR name={evento.icono} size={16} />}
                  {evento.enlace ? (
                    // stopPropagation: no dispara el click del evento
                    <Link to={evento.enlace} className="text-azul-url text-decoration-underline" onClick={(e) => e.stopPropagation()}>{evento.label_cliente}</Link>
                  ) : evento.label_cliente}
                </div>
                {evento.label_nutricionista && <div className="small">Nutricionista: {evento.label_nutricionista}</div>}
              </div>
            )}
            {/* Con color propio (ej. recordatorio) no tiene estado de cita */}
            {!evento.color && (
              <span className="agenda__estado" style={{ backgroundColor: estado.color }}>
                {estado.label}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
