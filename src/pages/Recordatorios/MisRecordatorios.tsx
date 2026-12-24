import { useState } from 'react'
import { addDays, addMonths, addWeeks, format, parseISO } from 'date-fns'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { ModalAgregarRecordatorio } from './ModalAgregarRecordatorio'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { CalendarioToolbar } from '@/pages/AgendaNutricionista/components/CalendarioToolbar'
import { VistaDia } from '@/pages/AgendaNutricionista/components/VistaDia'
import { VistaMes } from '@/pages/AgendaNutricionista/components/VistaMes'
import { VistaSemana } from '@/pages/AgendaNutricionista/components/VistaSemana'
import { diasDelMes, type VistaCalendario } from '@/pages/AgendaNutricionista/helpers/agendaHelpers'
import type { EventoAgendaProps } from '@/pages/AgendaNutricionista/store/agendaNutricionistaSlice'
import { avisosDelRango, type RecordatorioProps } from './logicaRecordatorios'
import { useRecordatoriosStore } from './useRecordatoriosStore'
import { useCargarRecordatorios } from './hook/useRecordatorios'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'

/** Ya avisó: gris; todavía va a avisar: azul */
const COLOR_PASADO = '#868e96'
const COLOR_FUTURO = '#1c7ed6'

/** Cuánto avanza/retrocede cada vista con las flechas */
const MOVER_FECHA: Record<VistaCalendario, (fecha: Date, cantidad: number) => Date> = {
  mes: addMonths,
  semana: addWeeks,
  dia: addDays,
}
/** Vista semana: cada fila de la grilla son 30 minutos */
const MINUTOS_POR_FILA = 30

/** Avisos de las semanas que se ven en el mes de `mes` (cubre también su semana y su día), como eventos del calendario de la agenda (sin duración: solo la hora) */
const avisosComoEventos = (lista: RecordatorioProps[], mes: Date): EventoAgendaProps[] => {
  const dias = diasDelMes(mes)
  const ahora = format(new Date(), "yyyy-MM-dd'T'HH:mm")
  return avisosDelRango(lista, `${format(dias[0], 'yyyy-MM-dd')}T00:00`, `${format(dias[dias.length - 1], 'yyyy-MM-dd')}T23:59`)
    .map(({ recordatorio, fecha }, i) => ({
      id: i + 1,
      id_cli: 0,
      id_nutricionista: 0,
      id_estado: 0,
      fecha: fecha.slice(0, 10),
      hora_inicio: fecha.slice(11),
      hora_fin: fecha.slice(11),
      label_cliente: recordatorio.titulo,
      color: fecha <= ahora ? COLOR_PASADO : COLOR_FUTURO,
    }))
}

/** Sin acción al hacer click (ej. en un horario libre de la vista semana) */
const sinAccion = () => {}

/** Sección "Mis recordatorios": calendario (mes, semana o día) con los avisos de los recordatorios */
const MisRecordatorios = () => {
  const cargando = useCargarRecordatorios()
  const lista = useRecordatoriosStore((s) => s.lista)
  const [vista, setVista] = useState<VistaCalendario>('mes')
  const [fecha, setFecha] = useState(new Date())
  const eventos = avisosComoEventos(lista, fecha)
  const verDia = (dia: Date) => { setFecha(dia); setVista('dia') }
  const [agregando, setAgregando] = useState(false)

  return (
    <div>
      <PageBreadCumb title="Mis recordatorios" />
      <LoadingOverlay texto="Cargando recordatorios" show={cargando} />
      {agregando && <ModalAgregarRecordatorio onHide={() => setAgregando(false)} />}
      <Card1 radio={15}>
        <Card1.Body className="p-4">
          <CalendarioToolbar
            vista={vista}
            fecha={fecha}
            onCambiarVista={setVista}
            onAnterior={() => setFecha(MOVER_FECHA[vista](fecha, -1))}
            onSiguiente={() => setFecha(MOVER_FECHA[vista](fecha, 1))}
            onHoy={() => setFecha(new Date())}
            centro={<ButtonCR label="Agregar recordatorio" icon={<IconCR name="plus" size={14} />} onClick={() => setAgregando(true)} />}
          />
          {/* Click en un número de día o en un aviso: abre ese día */}
          <div className="scroll-mode-actual overflow-x-hidden" style={{ maxHeight: 'calc(100vh - 160px)' }}>
            {vista === 'mes' && (
              <VistaMes
                fecha={fecha}
                eventos={eventos}
                tituloDia="Ver la semana de este día"
                onSeleccionarDia={(dia) => { setFecha(dia); setVista('semana') }}
                onVerDia={verDia}
                onSeleccionarEvento={(evento) => verDia(parseISO(evento.fecha))}
              />
            )}
            {vista === 'semana' && (
              <VistaSemana
                fecha={fecha}
                eventos={eventos}
                minutosxcli={MINUTOS_POR_FILA}
                onSeleccionarSlot={sinAccion}
                onVerDia={verDia}
                onSeleccionarEvento={(evento) => verDia(parseISO(evento.fecha))}
              />
            )}
            {vista === 'dia' && <VistaDia fecha={fecha} eventos={eventos} onSeleccionarEvento={sinAccion} />}
          </div>
        </Card1.Body>
      </Card1>
    </div>
  )
}

export default MisRecordatorios
