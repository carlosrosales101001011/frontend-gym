import { useEffect, useRef, useState } from 'react'
import classNames from 'classnames'
import { addMonths, format, isSameDay, isSameMonth, isToday } from 'date-fns'
import { es } from 'date-fns/locale'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import { aFechaISO, DIAS_SEMANA, diasDelMes, diasDeLaSemana, esConfirmado, obtenerEstado, rangoDeVista, type DiaSemana, type VistaCalendario } from '../helpers/agendaHelpers'
import { useAgendaNutricionistaStore, type CitaConfirmada } from '../hook/useAgendaNutricionistaStore'
import type { CambioAgenda } from '../hook/useAgendaTiempoReal'

type MiniCalendarioProps = {
  /** Fecha en la que está el calendario grande */
  fecha: Date
  vista: VistaCalendario
  /** Click en un número: el calendario grande va a ese día (sin cambiar de vista) */
  onSeleccionarDia: (dia: Date) => void
  /**
   * Aviso de recarga de la agenda (socket): n cambia en cada aviso y se vuelven a contar las confirmadas;
   * cambio es la cita que cambió (null al reconectarse). Si toca una confirmada, se muestra el loading.
   */
  aviso?: { n: number, cambio: CambioAgenda | null }
  /** Días que se muestran (default: toda la semana) */
  diasSemana?: DiaSemana[]
  /**
   * Conteo propio por día para los días que se ven (desde/hasta yyyy-MM-dd → { yyyy-MM-dd: cantidad }), ej. los avisos
   * de los recordatorios. Con él no se piden las citas confirmadas
   */
  contar?: (desde: string, hasta: string) => Record<string, number>
  /** Texto del conteo en el title del día (default: "cita(s) confirmada(s)") */
  textoConteo?: (cantidad: number) => string
}

const textoConfirmadas = (cantidad: number) => cantidad === 1 ? 'cita confirmada' : 'citas confirmadas'

/**
 * Mes chico (lunes a sábado) para saltar a una fecha; marca lo que se ve en el calendario grande
 * y debajo de cada día, en azul, cuántas citas confirmadas tiene
 */
export const MiniCalendario = ({ fecha, vista, onSeleccionarDia, aviso = { n: 0, cambio: null }, diasSemana = DIAS_SEMANA, contar, textoConteo = textoConfirmadas }: MiniCalendarioProps) => {
  const { estados, obtenerConfirmadas } = useAgendaNutricionistaStore()
  // Mes que se muestra: sus flechas lo mueven sin tocar el calendario grande; si este cambia de fecha, lo sigue
  const [mes, setMes] = useState(fecha)
  const [fechaAnterior, setFechaAnterior] = useState(fecha)
  if (fechaAnterior !== fecha) {
    setFechaAnterior(fecha)
    setMes(fecha)
  }

  // Confirmadas de los días que se ven en el mes chico (de su primer lunes a su último sábado)
  const dias = diasDelMes(mes, diasSemana)
  const desde = aFechaISO(dias[0])
  const hasta = aFechaISO(dias[dias.length - 1])
  const [citasConfirmadas, setCitasConfirmadas] = useState<CitaConfirmada[]>([])
  /** Se está recontando porque el socket avisó un cambio en una cita confirmada */
  const [actualizando, setActualizando] = useState(false)
  /** Último aviso atendido: el loading es solo para un aviso nuevo (no al cambiar de mes) */
  const ultimoAviso = useRef(aviso.n)

  /**
   * El cambio toca el conteo: la cita era confirmada de este mes (cambió de estado, de fecha o se eliminó)
   * o quedó confirmada en un día de este mes. Si el backend no manda estado o fecha, por si acaso sí.
   */
  const tocaConfirmadas = ({ id, id_estado, fecha: fechaCita }: CambioAgenda) => {
    if (citasConfirmadas.some((cita) => cita.id === id)) return true
    if (id_estado === undefined || !fechaCita) return true
    return esConfirmado(obtenerEstado(estados, id_estado)) && fechaCita >= desde && fechaCita <= hasta
  }

  useEffect(() => {
    // Con conteo propio no hay citas que pedir; sin estados no se sabe cuál es Confirmado
    if (contar || !estados.length) return
    const ctrl = new AbortController()
    const avisoNuevo = aviso.n !== ultimoAviso.current
    ultimoAviso.current = aviso.n
    // Si se canceló una carga anterior, este valor reemplaza al suyo
    setActualizando(avisoNuevo && !!aviso.cambio && tocaConfirmadas(aviso.cambio))
    obtenerConfirmadas({ fecha_inicio: desde, fecha_fin: hasta }, ctrl.signal).then((lista) => {
      if (ctrl.signal.aborted) return
      if (lista) setCitasConfirmadas(lista)
      setActualizando(false)
    })
    return () => ctrl.abort()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desde, hasta, estados, aviso.n])

  /** Confirmadas (o el conteo propio) por día: yyyy-MM-dd → cantidad */
  const confirmadas = contar ? contar(desde, hasta) : citasConfirmadas.reduce<Record<string, number>>((conteo, { fecha: dia }) => {
    conteo[dia] = (conteo[dia] ?? 0) + 1
    return conteo
  }, {})

  // Semana o día que se ve en el calendario grande (en la vista mes no se marca nada)
  const rango = rangoDeVista(vista, fecha, diasSemana)
  const enRango = (dia: Date) => vista !== 'mes' && aFechaISO(dia) >= rango.fecha_inicio && aFechaISO(dia) <= rango.fecha_fin

  return (
    <div className="agenda__mini">
      <LoadingOverlay texto="Actualizando" show={actualizando} interno />
      <div className="d-flex align-items-center justify-content-between mb-2">
        <ButtonCR variant="link" className="p-0 text-reset" onClick={() => setMes(addMonths(mes, -1))} icon={<IconCR name="arrowLeft" size={14} />} title="Mes anterior" aria-label="Mes anterior" />
        <span className="fw-bold text-capitalize">{format(mes, 'MMMM yyyy', { locale: es })}</span>
        <ButtonCR variant="link" className="p-0 text-reset" onClick={() => setMes(addMonths(mes, 1))} icon={<IconCR name="arrowRight" size={14} />} title="Mes siguiente" aria-label="Mes siguiente" />
      </div>
      <div className="agenda__mini-grilla" style={{ gridTemplateColumns: `repeat(${diasSemana.length}, 1fr)` }}>
        {diasDeLaSemana(mes, diasSemana).map((dia) => (
          <span key={dia.toISOString()} className="agenda__mini-cabecera text-uppercase">
            {format(dia, 'EEEEE', { locale: es })}
          </span>
        ))}
        {dias.map((dia) => {
          const cantidad = confirmadas[aFechaISO(dia)] ?? 0
          return (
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
              title={`${format(dia, "EEEE d 'de' MMMM", { locale: es })}${cantidad ? ` · ${cantidad} ${textoConteo(cantidad)}` : ''}`}
            >
              {format(dia, 'd')}
              {/* Citas confirmadas (o el conteo propio) del día, dentro del rectángulo (vacío si no tiene; el alto no cambia) */}
              <span className="agenda__mini-confirmadas text-azul-url">{cantidad || ''}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
