import { useState } from 'react'
import { addDays, addMonths, addWeeks, format, parseISO } from 'date-fns'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR, { type IconName } from '@/components/Icons/IconCR'
import { ModalAgregarRecordatorio } from './ModalAgregarRecordatorio'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { CalendarioToolbar } from '@/pages/AgendaNutricionista/components/CalendarioToolbar'
import { VistaDia } from '@/pages/AgendaNutricionista/components/VistaDia'
import { VistaMes } from '@/pages/AgendaNutricionista/components/VistaMes'
import { VistaSemana } from '@/pages/AgendaNutricionista/components/VistaSemana'
import { MiniCalendario } from '@/pages/AgendaNutricionista/components/MiniCalendario'
import { diasDelMes, type VistaCalendario } from '@/pages/AgendaNutricionista/helpers/agendaHelpers'
import type { EventoAgendaProps } from '@/pages/AgendaNutricionista/store/agendaNutricionistaSlice'
import { avisosDelRango, type RecordatorioProps } from './logicaRecordatorios'
import { useRecordatoriosStore } from './useRecordatoriosStore'
import { useCargarRecordatorios } from './hook/useRecordatorios'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import { iconoRecordatorio } from './recordatorioUi'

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
      etiqueta: recordatorio.categoria,
      icono: iconoRecordatorio(recordatorio),
      enlace: recordatorio.enlace,
      color: fecha <= ahora ? COLOR_PASADO : COLOR_FUTURO,
    }))
}

/** Avisos por día entre dos fechas (yyyy-MM-dd): el conteo del minicalendario */
const contarAvisos = (lista: RecordatorioProps[]) => (desde: string, hasta: string) =>
  avisosDelRango(lista, `${desde}T00:00`, `${hasta}T23:59`).reduce<Record<string, number>>((conteo, { fecha }) => {
    const dia = fecha.slice(0, 10)
    conteo[dia] = (conteo[dia] ?? 0) + 1
    return conteo
  }, {})

const textoAvisos = (cantidad: number) => cantidad === 1 ? 'aviso' : 'avisos'

/** Tipos (categorías) que hay en la lista, con cuántos recordatorios tiene cada uno, por nombre */
const tiposDe = (lista: RecordatorioProps[]) =>
  Object.values(lista.reduce<Record<string, { categoria: string, cantidad: number, ejemplo: RecordatorioProps }>>((tipos, r) => {
    tipos[r.categoria] = { categoria: r.categoria, cantidad: (tipos[r.categoria]?.cantidad ?? 0) + 1, ejemplo: r }
    return tipos
  }, {})).sort((a, b) => a.categoria.localeCompare(b.categoria))

type FilaTipoProps = { label: string, cantidad: number | string, icono: IconName, activo: boolean, onClick: () => void }

/** Un tipo de la columna: click para filtrar por él (el activo queda resaltado) */
const FilaTipo = ({ label, cantidad, icono, activo, onClick }: FilaTipoProps) => (
  <button
    type="button"
    className={`btn btn-sm w-100 d-flex align-items-center gap-2 text-start border-0 rounded-2 ${activo ? 'bg-primary-subtle fw-semibold' : 'item-hover-actual'}`}
    style={{ fontSize: 13 }}
    aria-pressed={activo}
    onClick={onClick}
  >
    <IconCR name={icono} size={14} className="" />
    <span className="flex-grow-1 text-truncate">{label}</span>
    <span className="small opacity-75">{cantidad}</span>
  </button>
)

/** Sin acción al hacer click (ej. en un horario libre de la vista semana) */
const sinAccion = () => {}

/** Sección "Mis recordatorios": calendario (mes, semana o día) con los avisos de los recordatorios */
const MisRecordatorios = () => {
  const cargando = useCargarRecordatorios()
  const todos = useRecordatoriosStore((s) => s.lista)
  // Tipo elegido en la columna (null = todos): filtra el calendario grande y los conteos del chico
  const [tipo, setTipo] = useState<string | null>(null)
  const tipos = tiposDe(todos)
  const lista = tipo ? todos.filter((r) => r.categoria === tipo) : todos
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
        <Card1.Body className="p-4 d-flex gap-3">
          {/* Columna como en la agenda de nutrición: minicalendario con los avisos de cada día (en pantallas chicas se oculta) */}
          <div className="d-none d-lg-block flex-shrink-0">
            <MiniCalendario fecha={fecha} vista={vista} onSeleccionarDia={setFecha} contar={contarAvisos(lista)} textoConteo={textoAvisos} />
            {/* Tipos de recordatorio: click filtra por ese tipo; otro click (o "Todos") lo quita */}
            <div className="mt-4">
              <div className="small fw-semibold text-uppercase text-muted mb-2">Tipos</div>
              <div className="d-flex flex-column gap-1">
                <FilaTipo label="Todos" cantidad={todos.length} icono="notificaciones" activo={tipo === null} onClick={() => setTipo(null)} />
                {tipos.map(({ categoria, cantidad, ejemplo }) => (
                  <FilaTipo
                    key={categoria}
                    label={categoria}
                    // Los cumpleaños se repiten cada año sin fin: ∞ en vez de la cantidad
                    cantidad={iconoRecordatorio(ejemplo) === 'cumpleanos' ? '∞' : cantidad}
                    icono={iconoRecordatorio(ejemplo)}
                    activo={tipo === categoria}
                    onClick={() => setTipo(tipo === categoria ? null : categoria)}
                  />
                ))}
              </div>
            </div>
            {/* Colores de los avisos del calendario grande */}
            <div className="mt-4 d-flex flex-column gap-2 small">
              <span className="d-flex align-items-center gap-2"><span className="rounded-circle" style={{ width: 10, height: 10, backgroundColor: COLOR_FUTURO }} /> Por avisar</span>
              <span className="d-flex align-items-center gap-2"><span className="rounded-circle" style={{ width: 10, height: 10, backgroundColor: COLOR_PASADO }} /> Ya avisó</span>
            </div>
          </div>
          <div className="flex-grow-1" style={{ minWidth: 0 }}>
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
          </div>
        </Card1.Body>
      </Card1>
    </div>
  )
}

export default MisRecordatorios
