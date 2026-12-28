import type { CSSProperties } from 'react'
import classNames from 'classnames'
import IconCR from '@/components/Icons/IconCR'
import { useAppSelector } from '@/stores/Store'
import { duracionEvento, esEventoBloqueado, obtenerEstado, TEXTO_EVENTO_BLOQUEADO } from '../helpers/agendaHelpers'
import type { EventoAgendaProps } from '../store/agendaNutricionistaSlice'

type EventoChipProps = {
  evento: EventoAgendaProps
  onClick: (evento: EventoAgendaProps) => void
  style?: CSSProperties
  /** Horario arriba y nombre del cliente abajo (vista semana); si no, todo en una línea (vista mes) */
  dosLineas?: boolean
  /** Borde brillante: es la coincidencia actual del buscador de clientes */
  resaltado?: boolean
}

/** Evento dentro del calendario, pintado con el color de su estado */
export const EventoChip = ({ evento, onClick, style, dosLineas = false, resaltado = false }: EventoChipProps) => {
  const { estados } = useAppSelector((state) => state.AGENDA_NUTRICIONISTA)
  const estado = obtenerEstado(estados, evento.id_estado)
  const esSuperUsuario = useAppSelector((state) => state.SESION.usuario?.is_super_user)
  const bloqueado = esEventoBloqueado(estados, evento, esSuperUsuario)
  // Con etiqueta (ej. recordatorio): en semana (dosLineas) hora, tipo y [ícono] nombre, uno debajo del otro;
  // en mes solo [ícono] tipo, en una línea (el resto se ve en el title y al abrir el día)
  if (evento.etiqueta) return (
    <button
      type="button"
      className={classNames('agenda__evento', { 'agenda__evento--dos-lineas': dosLineas, 'agenda__evento--resaltado': resaltado })}
      style={{ backgroundColor: evento.color ?? estado.color, ...style }}
      title={`${evento.hora_inicio} · ${evento.etiqueta} · ${evento.label_cliente ?? ''}`}
      onClick={(e) => {
        e.stopPropagation()
        onClick(evento)
      }}
    >
      {dosLineas ? <>
        <span className="agenda__evento-horario fw-bold">{evento.hora_inicio}</span>
        <span className="agenda__evento-horario opacity-75">{evento.etiqueta}</span>
        <span className="agenda__evento-nombre d-flex align-items-center gap-1">
          {evento.icono && <IconCR name={evento.icono} size={10} className="flex-shrink-0" />}
          <span className="text-truncate">{evento.label_cliente}</span>
        </span>
      </> : (
        <span className="d-flex align-items-center gap-1">
          {evento.icono && <IconCR name={evento.icono} size={10} className="flex-shrink-0" />}
          <span className="text-truncate">{evento.etiqueta}</span>
        </span>
      )}
    </button>
  )
  return (
    <button
      type="button"
      className={classNames('agenda__evento', { 'agenda__evento--bloqueado': bloqueado, 'agenda__evento--dos-lineas': dosLineas, 'agenda__evento--resaltado': resaltado })}
      style={{ backgroundColor: evento.color ?? estado.color, ...style }}
      title={bloqueado
        ? `${evento.hora_inicio} - ${evento.hora_fin} · ${TEXTO_EVENTO_BLOQUEADO} (no editable)`
        // Con color propio (ej. recordatorio) no tiene estado de cita
        : `${evento.hora_inicio} - ${evento.hora_fin} · ${evento.label_cliente || TEXTO_EVENTO_BLOQUEADO}${evento.label_nutricionista ? ` · ${evento.label_nutricionista}` : ''}${evento.color ? '' : ` · ${estado.label}`}`}
      onClick={(e) => {
        // Evita que el click llegue a la celda del día / slot de atrás
        e.stopPropagation()
        onClick(evento)
      }}
    >
      {bloqueado && <IconCR name="lock" size={9} className="me-1" />}
      {/* Inicio - fin · duración; el cliente al lado (mes) o abajo (semana) */}
      <span className="agenda__evento-horario">
        {/* Sin duración (ej. un recordatorio) solo la hora */}
        {duracionEvento(evento) > 0 ? <>
          <span className="fw-bold">{evento.hora_inicio} - {evento.hora_fin}</span>
          <span className="opacity-75"> · {duracionEvento(evento)} min</span>
        </> : <span className="fw-bold">{evento.hora_inicio}</span>}
      </span>{' '}
      <span className="agenda__evento-nombre">{evento.label_cliente || TEXTO_EVENTO_BLOQUEADO}</span>
    </button>
  )
}
