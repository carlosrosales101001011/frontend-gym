import { useState } from 'react'
import classNames from 'classnames'
import { addMonths, format, isSameDay, isSameMonth, isToday } from 'date-fns'
import { es } from 'date-fns/locale'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { aFechaISO, diasDelMes, diasDeLaSemana, rangoDeVista, type VistaCalendario } from '../helpers/agendaHelpers'

type MiniCalendarioProps = {
  /** Fecha en la que está el calendario grande */
  fecha: Date
  vista: VistaCalendario
  /** Click en un número: el calendario grande va a ese día (sin cambiar de vista) */
  onSeleccionarDia: (dia: Date) => void
}

/** Mes chico (lunes a sábado) para saltar a una fecha; marca lo que se ve en el calendario grande */
export const MiniCalendario = ({ fecha, vista, onSeleccionarDia }: MiniCalendarioProps) => {
  // Mes que se muestra: sus flechas lo mueven sin tocar el calendario grande; si este cambia de fecha, lo sigue
  const [mes, setMes] = useState(fecha)
  const [fechaAnterior, setFechaAnterior] = useState(fecha)
  if (fechaAnterior !== fecha) {
    setFechaAnterior(fecha)
    setMes(fecha)
  }

  // Semana o día que se ve en el calendario grande (en la vista mes no se marca nada)
  const rango = rangoDeVista(vista, fecha)
  const enRango = (dia: Date) => vista !== 'mes' && aFechaISO(dia) >= rango.fecha_inicio && aFechaISO(dia) <= rango.fecha_fin

  return (
    <div className="agenda__mini">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <ButtonCR variant="link" className="p-0 text-reset" onClick={() => setMes(addMonths(mes, -1))} icon={<IconCR name="arrowLeft" size={14} />} title="Mes anterior" aria-label="Mes anterior" />
        <span className="fw-bold text-capitalize">{format(mes, 'MMMM yyyy', { locale: es })}</span>
        <ButtonCR variant="link" className="p-0 text-reset" onClick={() => setMes(addMonths(mes, 1))} icon={<IconCR name="arrowRight" size={14} />} title="Mes siguiente" aria-label="Mes siguiente" />
      </div>
      <div className="agenda__mini-grilla">
        {diasDeLaSemana(mes).map((dia) => (
          <span key={dia.toISOString()} className="agenda__mini-cabecera text-uppercase">
            {format(dia, 'EEEEE', { locale: es })}
          </span>
        ))}
        {diasDelMes(mes).map((dia) => (
          <button
            key={dia.toISOString()}
            type="button"
            className={classNames('agenda__numero-dia agenda__mini-dia', {
              'agenda__numero-dia--hoy': isToday(dia),
              'agenda__mini-dia--fuera': !isSameMonth(dia, mes),
              'agenda__mini-dia--rango': enRango(dia),
              'agenda__mini-dia--seleccionado': vista !== 'mes' && isSameDay(dia, fecha),
            })}
            onClick={() => onSeleccionarDia(dia)}
            title={format(dia, "EEEE d 'de' MMMM", { locale: es })}
          >
            {format(dia, 'd')}
          </button>
        ))}
      </div>
    </div>
  )
}
