import type { ReactNode } from 'react'
import dayjs from 'dayjs'
import { Col, Row } from 'react-bootstrap'
import { useNavigate, useParams } from 'react-router-dom'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { CardResumen } from '@/components/CardResumen/CardResumen'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import IconCR from '@/components/Icons/IconCR'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { resumenDe, type AvisoRecordatorioProps, type ProximoAvisoProps, type RecordatorioProps } from './logicaRecordatorios'
import { LABEL_REPETICION, faltaPara, fechaHora, hora, iconoRecordatorio, tituloDiaAviso } from './recordatorioUi'
import { TituloRecordatorio } from './TituloRecordatorio'
import { useRecordatoriosStore } from './useRecordatoriosStore'
import { useCargarRecordatorios } from './hook/useRecordatorios'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'

/** Ya avisó: gris; todavía va a avisar: azul (los mismos del calendario de "Mis recordatorios") */
const COLOR_PASADO = '#868e96'
const COLOR_FUTURO = '#1c7ed6'

/** Card con título (y acción opcional a la derecha) */
const CardSeccion = ({ titulo, accion, children }: { titulo: string, accion?: ReactNode, children: ReactNode }) => (
  <Card1 className="h-100" radio={15}>
    <Card1.Body className="p-4">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <div className="fw-semibold fs-5">{titulo}</div>
        {accion}
      </div>
      {children}
    </Card1.Body>
  </Card1>
)

/** Categoría y cada cuánto se repite, como badges */
const BadgesRecordatorio = ({ recordatorio }: { recordatorio: RecordatorioProps }) => (
  <span className="d-inline-flex flex-wrap gap-1">
    <BadgeCR
      label={recordatorio.categoria}
      pastel="secondary"
      icon={iconoRecordatorio(recordatorio) === 'cumpleanos' ? <IconCR name="cumpleanos" size={11} /> : undefined}
    />
    <BadgeCR label={LABEL_REPETICION[recordatorio.repeticion]} pastel="primary" />
  </span>
)

/** El siguiente aviso, destacado arriba */
const ProximoAviso = ({ proximo }: { proximo: ProximoAvisoProps | null }) => (
  <Card1 radio={15} className="mb-3">
    <Card1.Body className="p-4 d-flex flex-wrap align-items-center gap-3">
      <span className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
        style={{ width: 52, height: 52, background: `${COLOR_FUTURO}1f` }}>
        <IconCR name={proximo ? iconoRecordatorio(proximo.recordatorio) : 'notificaciones'} size={24} />
      </span>
      {proximo ? (
        <>
          <div className="min-w-0 flex-grow-1">
            <div className="small text-muted text-uppercase fw-semibold">Próximo aviso</div>
            <div className="fs-5 fw-semibold"><TituloRecordatorio recordatorio={proximo.recordatorio} /></div>
            {proximo.recordatorio.nota && <div className="text-muted">{proximo.recordatorio.nota}</div>}
            <div className="mt-1"><BadgesRecordatorio recordatorio={proximo.recordatorio} /></div>
          </div>
          <div className="text-end ms-auto">
            <div className="fs-4 fw-bold" style={{ color: COLOR_FUTURO }}>{faltaPara(proximo.fecha)}</div>
            <div className="small text-muted">{tituloDiaAviso(proximo.fecha)}, {hora(proximo.fecha)}</div>
          </div>
        </>
      ) : (
        <div>
          <div className="fs-5 fw-semibold">No tienes avisos pendientes</div>
          <div className="text-muted">Activa un recordatorio pausado o crea uno nuevo.</div>
        </div>
      )}
    </Card1.Body>
  </Card1>
)

/** Línea de tiempo de hoy: los que ya avisaron en gris y los que faltan en azul, con la marca de "Ahora" entre ambos */
const LineaHoy = ({ avisos }: { avisos: AvisoRecordatorioProps[] }) => {
  const ahora = dayjs().format('YYYY-MM-DDTHH:mm')
  const indiceAhora = avisos.findIndex((a) => a.fecha > ahora)
  const posicionAhora = indiceAhora === -1 ? avisos.length : indiceAhora

  if (avisos.length === 0) return <p className="text-muted mb-0">Hoy no tienes avisos.</p>
  return (
    <div>
      {avisos.map((aviso, i) => {
        const paso = i < posicionAhora
        const color = paso ? COLOR_PASADO : COLOR_FUTURO
        return (
          <div key={aviso.id}>
            {i === posicionAhora && <MarcaAhora />}
            <div className="d-flex gap-3" style={{ opacity: paso ? 0.65 : 1 }}>
              <div className="text-end fw-semibold flex-shrink-0" style={{ width: 48, color }}>{hora(aviso.fecha)}</div>
              <div className="d-flex flex-column align-items-center flex-shrink-0">
                <span className="rounded-circle mt-1" style={{ width: 10, height: 10, background: color }} />
                {i < avisos.length - 1 && <span className="flex-grow-1" style={{ width: 2, background: 'var(--cr-border, #dee2e6)' }} />}
              </div>
              <div className="min-w-0 pb-3">
                <div className={`fw-semibold ${paso ? 'text-decoration-line-through' : ''}`}><TituloRecordatorio recordatorio={aviso.recordatorio} /></div>
                <div className="small text-muted">{paso ? 'Ya te avisó' : faltaPara(aviso.fecha)} · {LABEL_REPETICION[aviso.recordatorio.repeticion]}</div>
              </div>
            </div>
          </div>
        )
      })}
      {posicionAhora === avisos.length && <MarcaAhora />}
    </div>
  )
}

const MarcaAhora = () => (
  <div className="d-flex align-items-center gap-2 mb-3 small fw-semibold text-danger">
    <span style={{ width: 48 }} className="text-end">Ahora</span>
    <span className="flex-grow-1 border-top border-danger" />
  </div>
)

/** Próximos avisos agrupados por día ("Mañana", "jueves 25 dic") */
const ProximosPorDia = ({ proximos }: { proximos: ProximoAvisoProps[] }) => {
  if (proximos.length === 0) return <p className="text-muted mb-0">No tienes avisos próximos.</p>
  const grupos = proximos.reduce<{ dia: string, avisos: ProximoAvisoProps[] }[]>((acc, p) => {
    const dia = tituloDiaAviso(p.fecha)
    const ultimo = acc[acc.length - 1]
    if (ultimo?.dia === dia) ultimo.avisos.push(p)
    else acc.push({ dia, avisos: [p] })
    return acc
  }, [])
  return (
    <div>
      {grupos.map(({ dia, avisos }) => (
        <div key={dia} className="mb-2">
          <div className="small text-muted text-uppercase fw-semibold mt-2">{dia}</div>
          {avisos.map(({ recordatorio, fecha }) => (
            <div key={recordatorio.id} className="d-flex align-items-start gap-3 border-bottom py-2">
              <span className="fw-semibold flex-shrink-0" style={{ width: 48, color: COLOR_FUTURO }}>{hora(fecha)}</span>
              <div className="min-w-0 flex-grow-1">
                <div className="fw-semibold"><TituloRecordatorio recordatorio={recordatorio} /></div>
                {recordatorio.nota && <div className="small text-muted">{recordatorio.nota}</div>}
              </div>
              <BadgesRecordatorio recordatorio={recordatorio} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/** Sección "Resumen" del módulo Recordatorios */
const ResumenRecordatorios = () => {
  const cargando = useCargarRecordatorios()
  const lista = useRecordatoriosStore((s) => s.lista)
  const { activos, pausados, hoy, proximos, avisos_semana, avisos_hoy, proximo, por_categoria, pausados_lista } = resumenDe(lista)
  const navigate = useNavigate()
  const { url_modulo } = useParams()
  const irA = (seccion: string) => () => navigate(`/${url_modulo}/${seccion}`)
  const maxCategoria = Math.max(1, ...por_categoria.map((c) => c.cantidad))

  return (
    <div>
      <PageBreadCumb title="Resumen de recordatorios" />
      <LoadingOverlay texto="Cargando recordatorios" show={cargando} />
      <div className="card-resumen-grupo mb-3">
        <CardResumen icono="reloj" titulo="Activos" valor={activos} detalle="Ver en el calendario" onClick={irA('mis-recordatorios')} />
        <CardResumen icono="lock" titulo="Pausados" valor={pausados} detalle="No avisan hasta activarlos" />
        <CardResumen icono="calendar" titulo="Faltan hoy" valor={hoy.length} detalle={`De ${avisos_hoy.length} avisos de hoy`} />
        <CardResumen icono="notificaciones" titulo="Avisos de la semana" valor={avisos_semana} detalle="Últimos 7 días · ver historial" onClick={irA('historial-recordatorios')} />
      </div>

      <ProximoAviso proximo={proximo} />

      <Row className="g-3">
        <Col xs={12} xl={5}>
          <CardSeccion titulo="Hoy" accion={<span className="small text-muted">{avisos_hoy.length} avisos</span>}>
            <LineaHoy avisos={avisos_hoy} />
          </CardSeccion>
        </Col>
        <Col xs={12} xl={7}>
          <CardSeccion titulo="Próximos avisos"
            accion={<button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={irA('mis-recordatorios')}>Ver calendario</button>}>
            <ProximosPorDia proximos={proximos} />
          </CardSeccion>
        </Col>
        <Col xs={12} xl={5}>
          <CardSeccion titulo="Activos por categoría">
            {por_categoria.length === 0 && <p className="text-muted mb-0">No tienes recordatorios activos.</p>}
            {por_categoria.map(({ categoria, cantidad }) => (
              <div key={categoria} className="mb-2">
                <div className="d-flex justify-content-between small">
                  <span>{categoria}</span>
                  <span className="fw-semibold">{cantidad}</span>
                </div>
                <div className="rounded-pill" style={{ height: 6, background: 'rgba(128,128,128,0.15)' }}>
                  <div className="rounded-pill h-100" style={{ width: `${(cantidad / maxCategoria) * 100}%`, background: COLOR_FUTURO }} />
                </div>
              </div>
            ))}
          </CardSeccion>
        </Col>
        <Col xs={12} xl={7}>
          <CardSeccion titulo="Pausados">
            {pausados_lista.length === 0 && <p className="text-muted mb-0">No tienes recordatorios pausados.</p>}
            {pausados_lista.map((r) => (
              <div key={r.id} className="d-flex align-items-start gap-3 border-bottom py-2">
                <IconCR name="lock" size={16} />
                <div className="min-w-0 flex-grow-1">
                  <div className="fw-semibold"><TituloRecordatorio recordatorio={r} /></div>
                  <div className="small text-muted">{r.fecha_pausa ? `Pausado desde el ${fechaHora(r.fecha_pausa)}` : 'Pausado'}</div>
                </div>
                <BadgesRecordatorio recordatorio={r} />
              </div>
            ))}
          </CardSeccion>
        </Col>
      </Row>
    </div>
  )
}

export default ResumenRecordatorios
