import type { CSSProperties } from 'react'
import { Col, Row } from 'react-bootstrap'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card1 } from '@/components/Cards/Card1/Card1'
import IconCR from '@/components/Icons/IconCR'
import { useThemeStore } from '@/components/TopBar/useThemeStore'
import { formatDate } from '@/helpers/FormatDate'
import type { PerfilCuestionarioProps } from '../../data/fakePerfilCuestionario'
import type { CifrasCuestionario } from '../../hook/usePerfilCuestionario'

/** Color de la serie (paleta categórica validada) y su versión para modo oscuro */
const COLOR_SERIE = { claro: '#257de0', oscuro: '#338ced' }

type TabResumenProps = {
  perfil: PerfilCuestionarioProps
  cifras: CifrasCuestionario
}

/** Cifra con su ícono en un cuadro de color suave */
const Cifra = ({ icono, valor, label, detalle, tono }: { icono: 'question' | 'users' | 'comentarios' | 'check', valor: string | number, label: string, detalle?: string, tono: string }) => (
  <Card1 radio={15} className="h-100">
    <Card1.Body className="p-3 d-flex align-items-center gap-3">
      <span className={`rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0 bg-${tono}-subtle`}
        style={{ width: 44, height: 44, '--cr-color': `var(--bs-${tono}-text-emphasis)` } as CSSProperties}>
        <IconCR name={icono} size={20} className={`text-${tono}-emphasis`} />
      </span>
      <div className="min-w-0">
        <div className="fw-bold fs-4 lh-1">{valor}</div>
        <div className="small text-muted mt-1">{label}</div>
        {detalle && <div className="small text-muted">{detalle}</div>}
      </div>
    </Card1.Body>
  </Card1>
)

/** Resumen: cifras, participantes por día y cuánto se contestó cada pregunta */
export const TabResumen = ({ perfil: { preguntas, participantes, preguntas_contestadas }, cifras: { avance, completos, respondidasPorPregunta, porDia } }: TabResumenProps) => {
  const oscuro = useThemeStore((s) => s.theme) === 'dark'
  const color = oscuro ? COLOR_SERIE.oscuro : COLOR_SERIE.claro
  const datosDia = porDia.map(([dia, cantidad]) => ({ dia: formatDate(dia, 'yyyy-mm-dd', 'dd MMM yyyy'), cantidad }))
  const sinParticipantes = participantes.length === 0

  return (
    <>
      <Row className="g-3 mb-3">
        <Col xs={6} lg={3}><Cifra tono="primary" icono="question" valor={preguntas.length} label="Preguntas" /></Col>
        <Col xs={6} lg={3}><Cifra tono="info" icono="users" valor={participantes.length} label="Participantes" detalle={`${completos} lo completaron`} /></Col>
          <Col xs={6} lg={3}><Cifra tono="warning" icono="comentarios" valor={preguntas_contestadas} label="contestadas" /></Col>
        <Col xs={6} lg={3}><Cifra tono="success" icono="check" valor={`${avance}%`} label="Avance" detalle="de todo lo que se podía contestar" /></Col>
      </Row>

      {sinParticipantes ? (
        <Card1 radio={15}>
          <Card1.Body className="p-5 text-center text-muted">
            <IconCR name="users" size={32} />
            <div className="mt-2">Todavía nadie contestó este cuestionario.</div>
          </Card1.Body>
        </Card1>
      ) : (
        <Row className="g-3">
          {/* Participantes por día */}
          <Col lg={7}>
            <Card1 radio={15} className="h-100">
              <Card1.Body className="p-4">
                <div className="fw-semibold mb-1">Participantes por día</div>
                <div className="small text-muted mb-3">Cuántas personas contestaron cada día</div>
                <div style={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={datosDia} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="var(--bs-border-color)" strokeOpacity={0.6} />
                      <XAxis dataKey="dia" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--bs-secondary-color)' }} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--bs-secondary-color)' }} />
                      <Tooltip
                        cursor={{ fill: 'var(--bs-tertiary-bg)' }}
                        content={({ active, payload, label }) => active && payload?.length ? (
                          <div className="card-mode-actual rounded shadow-sm px-3 py-2 small">
                            <div className="fw-semibold">{label}</div>
                            <div>{payload[0].value} {payload[0].value === 1 ? 'participante' : 'participantes'}</div>
                          </div>
                        ) : null}
                      />
                      <Bar dataKey="cantidad" fill={color} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card1.Body>
            </Card1>
          </Col>

          {/* Avance por pregunta: barra + cifra por fila */}
          <Col lg={5}>
            <Card1 radio={15} className="h-100">
              <Card1.Body className="p-4" maxHeight={380}>
                <div className="fw-semibold mb-1">Avance por pregunta</div>
                <div className="small text-muted mb-3">Participantes que respondieron cada pregunta</div>
                <div className="d-flex flex-column gap-3">
                  {preguntas.map((pregunta, i) => {
                    const respondieron = respondidasPorPregunta[i]
                    const porcentaje = Math.round((respondieron / participantes.length) * 100)
                    return (
                      <div key={pregunta.id}>
                        <div className="d-flex justify-content-between gap-2 small mb-1">
                          <span className="text-truncate" title={pregunta.texto}><span className="text-muted me-1">{i + 1}.</span>{pregunta.texto}</span>
                          <span className="fw-semibold text-nowrap">{respondieron}/{participantes.length}</span>
                        </div>
                        <div className="rounded-pill bg-body-secondary overflow-hidden" style={{ height: 6 }} role="progressbar" aria-valuenow={porcentaje} aria-valuemin={0} aria-valuemax={100} aria-label={pregunta.texto}>
                          <div className="h-100 rounded-pill" style={{ width: `${porcentaje}%`, background: color }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </Card1.Body>
            </Card1>
          </Col>
        </Row>
      )}
    </>
  )
}
