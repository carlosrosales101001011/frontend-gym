import { useState, type CSSProperties } from 'react'
import { Col, Row } from 'react-bootstrap'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { InputCR } from '@/components/TextFields/InputCR'
import IconCR from '@/components/Icons/IconCR'
import { formatDate } from '@/helpers/FormatDate'
import { colorPorTexto } from '@/helpers/colorPorTexto'
import { getInitials, normalizeText } from '@/helpers/strings'
import type { ParticipanteProps, PerfilCuestionarioProps, PreguntaProps } from '../../data/fakePerfilCuestionario'
import { IconosCalificacion } from '../TabPreguntas/IconosCalificacion'
import { enlazadoDesde } from '../TabPreguntas/tiposPregunta'

/** Círculo con las iniciales del participante, en su color estable */
const Iniciales = ({ nombre, tamano = 38 }: { nombre: string, tamano?: number }) => {
  const { bg, fg } = colorPorTexto(nombre)
  return (
    <span className="rounded-circle d-inline-flex align-items-center justify-content-center fw-semibold flex-shrink-0"
      style={{ width: tamano, height: tamano, fontSize: tamano * 0.36, background: bg, '--cr-color': fg } as CSSProperties}>
      {getInitials(nombre)}
    </span>
  )
}

const contestadas = (participante: ParticipanteProps) => participante.respuestas.filter((r) => r !== null).length
/** Respuesta de escala lineal: "5 de 5" y, si es el primer o último número, su etiqueta */
const textoEscala = ({ etiqueta_inicio, etiqueta_fin }: PreguntaProps, respuesta: string) => {
  const etiqueta = respuesta === '1' ? etiqueta_inicio : respuesta === '5' ? etiqueta_fin : undefined
  return `${respuesta} de 5${etiqueta ? ` · ${etiqueta}` : ''}`
}
const fechaHora = (fecha: string) => formatDate(fecha, 'yyyy-mm-dd hh:mm', 'd MMMM yyyy, hh:mmam')

/** Respuestas: a la izquierda los participantes con su avance; a la derecha lo que contestó el elegido */
type TabRespuestasProps = {
  perfil: PerfilCuestionarioProps
  /** Preguntas del editor: de ahí salen los enlaces entre preguntas */
  preguntasEditadas: PreguntaProps[]
}

export const TabRespuestas = ({ perfil: { preguntas, participantes, anonimo }, preguntasEditadas }: TabRespuestasProps) => {
  const [elegido, setElegido] = useState(participantes[0]?.usuario ?? null)
  const [buscar, setBuscar] = useState('')
  const termino = normalizeText(buscar)
  // Si es anónimo, el nombre se reemplaza por "Participante N"
  const nombreDe = (participante: ParticipanteProps) => (anonimo ? `Participante ${participantes.indexOf(participante) + 1}` : participante.usuario)
  const visibles = participantes.filter((p) => !termino || normalizeText(nombreDe(p)).includes(termino))
  const actual = participantes.find((p) => p.usuario === elegido)

  if (participantes.length === 0) {
    return (
      <Card1 radio={15}>
        <Card1.Body className="p-5 text-center text-muted">
          <IconCR name="comentarios" size={32} />
          <div className="mt-2">Todavía no hay respuestas.</div>
        </Card1.Body>
      </Card1>
    )
  }

  return (
    <Row className="g-3">
      {/* Participantes */}
      <Col lg={4}>
        <Card1 radio={15} className="h-100">
          <Card1.Body className="p-3" maxHeight={560}>
            <InputCR label="Buscar participante" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
            {anonimo && <div className="small text-muted mt-2">Cuestionario anónimo: no se muestran los nombres.</div>}
            <div className="d-flex flex-column gap-1 mt-2" role="listbox" aria-label="Participantes">
              {visibles.map((participante) => {
                const n = contestadas(participante)
                const porcentaje = Math.round((n / preguntas.length) * 100)
                const seleccionado = participante.usuario === elegido
                return (
                  <button
                    key={participante.usuario}
                    type="button"
                    role="option"
                    aria-selected={seleccionado}
                    className={`btn text-start border-0 rounded-3 p-2 d-flex align-items-center gap-2 ${seleccionado ? 'bg-primary-subtle' : 'bg-transparent'}`}
                    onClick={() => setElegido(participante.usuario)}
                  >
                    <Iniciales nombre={nombreDe(participante)} />
                    <div className="min-w-0 flex-grow-1">
                      <div className="fw-semibold text-truncate">{nombreDe(participante)}</div>
                      <div className="d-flex align-items-center gap-2 small text-muted">
                        <div className="rounded-pill bg-body-secondary overflow-hidden flex-grow-1" style={{ height: 4 }}>
                          <div className="h-100 bg-primary" style={{ width: `${porcentaje}%` }} />
                        </div>
                        <span className="text-nowrap">{n}/{preguntas.length}</span>
                      </div>
                    </div>
                  </button>
                )
              })}
              {visibles.length === 0 && <div className="small text-muted text-center py-3">Sin coincidencias.</div>}
            </div>
          </Card1.Body>
        </Card1>
      </Col>

      {/* Respuestas del elegido */}
      <Col lg={8}>
        <Card1 radio={15} className="h-100">
          <Card1.Body className="p-4" maxHeight={560}>
            {!actual ? (
              <div className="text-center text-muted py-5">Elige un participante para ver sus respuestas.</div>
            ) : (
              <>
                <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
                  <Iniciales nombre={nombreDe(actual)} tamano={48} />
                  <div className="min-w-0 flex-grow-1">
                    <div className="fw-semibold fs-5">{nombreDe(actual)}</div>
                    <div className="small text-muted">Contestó el {fechaHora(actual.fecha)}</div>
                  </div>
                  <span className="small fw-semibold bg-body-tertiary rounded-pill px-3 py-1">
                    {contestadas(actual)} de {preguntas.length} respondidas
                  </span>
                </div>
                <ol className="list-unstyled mb-0 d-flex flex-column gap-3">
                  {preguntas.map((pregunta, i) => {
                    const respuesta = actual.respuestas[i]
                    return (
                      <li key={pregunta.id} className="d-flex gap-3">
                        <span className="text-muted small fw-semibold pt-1" style={{ minWidth: 22 }}>{i + 1}.</span>
                        <div className="min-w-0">
                          <div className="small text-muted">{pregunta.texto}</div>
                          {enlazadoDesde(preguntasEditadas, pregunta.id).map((texto) => <div key={texto} className="small text-azul-url">{texto}</div>)}
                          {respuesta === null
                            ? <div className="fst-italic text-muted">Sin responder</div>
                            : pregunta.tipo === 'calificacion'
                              ? <div className="d-flex flex-wrap align-items-center gap-2"><IconosCalificacion pregunta={pregunta} valor={Number(respuesta)} size={18} /><span className="fw-semibold small">{respuesta} de {pregunta.cantidad_iconos ?? 5}</span></div>
                              : <div className="fw-semibold">{pregunta.tipo === 'escala' ? textoEscala(pregunta, respuesta) : respuesta}</div>}
                        </div>
                      </li>
                    )
                  })}
                </ol>
              </>
            )}
          </Card1.Body>
        </Card1>
      </Col>
    </Row>
  )
}
