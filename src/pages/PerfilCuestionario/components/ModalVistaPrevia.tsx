import { useState } from 'react'
import ModalCR from '@/components/Modal/ModalCR'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { InputCR } from '@/components/TextFields/InputCR'
import type { PreguntaProps } from '../data/fakePerfilCuestionario'
import { ESCALA, opcionesDe } from '../Tabs/TabPreguntas/tiposPregunta'
import { IconosCalificacion } from '../Tabs/TabPreguntas/IconosCalificacion'
import { Marca } from '../Tabs/TabPreguntas/PreguntaEditable'

/** Respuesta de la vista previa: posiciones elegidas (opciones, escala, calificación) o texto */
type Respuesta = number[] | string

const estaRespondida = (respuesta?: Respuesta) => (Array.isArray(respuesta) ? respuesta.length > 0 : !!respuesta?.trim())

type CampoRespuestaProps = {
  pregunta: PreguntaProps
  respuesta?: Respuesta
  onResponder: (respuesta: Respuesta) => void
}

/** Lo que se contesta de una pregunta, como lo verá quien responda */
const CampoRespuesta = ({ pregunta, respuesta, onResponder }: CampoRespuestaProps) => {
  const { tipo } = pregunta
  if (tipo === 'texto') {
    return <InputCR type="text-area" label="Tu respuesta" value={typeof respuesta === 'string' ? respuesta : ''} onChange={(e) => onResponder(e.target.value)} />
  }

  const elegidas = Array.isArray(respuesta) ? respuesta : []
  /** Varias opciones: marca o desmarca; los demás: una sola */
  const elegir = (i: number) => onResponder(tipo === 'multiple'
    ? (elegidas.includes(i) ? elegidas.filter((e) => e !== i) : [...elegidas, i])
    : [i])

  if (tipo === 'calificacion') return <IconosCalificacion pregunta={pregunta} valor={(elegidas[0] ?? -1) + 1} numerados size={32} onElegir={elegir} />
  if (tipo === 'escala') {
    return (
      <div className="d-flex flex-wrap align-items-end justify-content-center gap-3 small text-muted">
        {pregunta.etiqueta_inicio && <span className="pb-1">{pregunta.etiqueta_inicio}</span>}
        {ESCALA.map((n, i) => (
          <div key={n} role="button" className="d-flex flex-column align-items-center gap-1" onClick={() => elegir(i)}>
            {n}<Marca cuadrada={false} marcada={elegidas.includes(i)} />
          </div>
        ))}
        {pregunta.etiqueta_fin && <span className="pb-1">{pregunta.etiqueta_fin}</span>}
      </div>
    )
  }
  // Una opción, varias opciones y sí / no
  return (
    <div className="d-flex flex-column gap-2">
      {opcionesDe(pregunta).map((opcion, i) => (
        <Card1 key={i} radio={12} seleccionado={elegidas.includes(i)} onClick={() => elegir(i)}>
          <Card1.Body className="d-flex align-items-center gap-3 py-2">
            <Marca cuadrada={tipo === 'multiple'} marcada={elegidas.includes(i)} />
            <span>{opcion || `Opción ${i + 1}`}</span>
          </Card1.Body>
        </Card1>
      ))}
    </div>
  )
}

type ModalVistaPreviaProps = {
  nombre: string
  preguntas: PreguntaProps[]
  onHide: () => void
}

/**
 * Vista previa del cuestionario, una pregunta a la vez (Anterior / Siguiente). Si la opción elegida está
 * enlazada a otra pregunta, Siguiente va a esa; si no, a la que sigue. Las preguntas enlazadas solo
 * aparecen al elegir su opción: en el orden normal se saltan. No guarda nada.
 */
export const ModalVistaPrevia = ({ nombre, preguntas, onHide }: ModalVistaPreviaProps) => {
  /** Ids de las preguntas a las que enlaza alguna opción */
  const enlazadas = new Set(preguntas.flatMap((p) => p.enlaces ?? []))
  /** Siguiente pregunta en orden que no sea enlazada, desde la posición `desde`; preguntas.length = no hay más */
  const siguienteEnOrden = (desde: number) => {
    const i = preguntas.findIndex((p, n) => n >= desde && !enlazadas.has(p.id))
    return i === -1 ? preguntas.length : i
  }
  const inicio = siguienteEnOrden(0)

  /** Posiciones visitadas: Anterior vuelve por el mismo camino */
  const [camino, setCamino] = useState<number[]>([inicio])
  const [respuestas, setRespuestas] = useState<Record<number, Respuesta>>({})
  const [terminado, setTerminado] = useState(false)
  /** Se intentó seguir sin contestar una obligatoria */
  const [falta, setFalta] = useState(false)

  const posicion = camino[camino.length - 1]
  const pregunta = preguntas[posicion]
  const respuesta = pregunta ? respuestas[pregunta.id] : undefined

  const responder = (valor: Respuesta) => {
    setFalta(false)
    setRespuestas((actual) => ({ ...actual, [pregunta.id]: valor }))
  }

  /** A dónde lleva Siguiente: la pregunta enlazada a la opción elegida o la que sigue en orden */
  const destino = (() => {
    if (!pregunta) return preguntas.length
    const enlace = Array.isArray(respuesta) ? respuesta.map((i) => pregunta.enlaces?.[i]).find((d) => d != null) : undefined
    const enlazada = preguntas.findIndex((p) => p.id === enlace)
    return enlazada === -1 ? siguienteEnOrden(posicion + 1) : enlazada
  })()
  const esUltima = destino >= preguntas.length

  const siguiente = () => {
    if (pregunta.obligatoria && !estaRespondida(respuesta)) return setFalta(true)
    if (esUltima) setTerminado(true)
    else setCamino((actual) => [...actual, destino])
  }

  const anterior = () => {
    setFalta(false)
    if (terminado) setTerminado(false)
    else setCamino((actual) => actual.slice(0, -1))
  }

  const reiniciar = () => {
    setCamino([inicio])
    setRespuestas({})
    setTerminado(false)
    setFalta(false)
  }

  return (
    <ModalCR show onHide={onHide} size="lg" position="center">
      <ModalCR.Header>
        <ModalCR.Title>Vista previa · {nombre}</ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        {!pregunta && <p className="text-center text-muted my-4">Este cuestionario todavía no tiene preguntas.</p>}

        {pregunta && terminado && (
          <div className="text-center my-4">
            <IconCR name="check" size={36} className="text-success" />
            <h5 className="mt-3 mb-1">¡Gracias por responder!</h5>
            <div className="small text-muted">Es la vista previa: no se guardó ninguna respuesta.</div>
          </div>
        )}

        {pregunta && !terminado && (
          <>
            {/* Avance */}
            <div className="d-flex justify-content-between small text-muted mb-1">
              <span>Pregunta {posicion + 1} de {preguntas.length}</span>
              <span>Vista previa: no se guarda nada</span>
            </div>
            <div className="rounded-pill bg-secondary-subtle mb-4" style={{ height: 6 }}>
              <div className="rounded-pill bg-primary h-100" style={{ width: `${((posicion + 1) / preguntas.length) * 100}%` }} />
            </div>

            <h5 className="mb-3">
              {pregunta.texto || <span className="text-muted fst-italic">Pregunta sin título</span>}
              {pregunta.obligatoria && <span className="text-danger ms-1" title="Obligatoria">*</span>}
            </h5>
            {/* key: cada pregunta arranca su propio campo */}
            <CampoRespuesta key={pregunta.id} pregunta={pregunta} respuesta={respuesta} onResponder={responder} />
            {falta && <div className="small text-danger mt-3">Esta pregunta es obligatoria.</div>}
          </>
        )}
      </ModalCR.Body>
      <ModalCR.Footer>
        <div className="d-flex justify-content-end">
          {pregunta && (camino.length > 1 || terminado) && (
            <ButtonCR label="Anterior" variant="secondary" icon={<IconCR name="arrowLeft" size={16} />} onClick={anterior} />
          )}
          {pregunta && !terminado && (
            <ButtonCR label={esUltima ? 'Enviar' : 'Siguiente'} variant="primary" icon={<IconCR name="arrowRight" size={16} />} iconPosition="right" onClick={siguiente} />
          )}
          {terminado && <ButtonCR label="Volver a empezar" variant="primary" icon={<IconCR name="rotateLeft" size={16} />} onClick={reiniciar} />}
          {(!pregunta || terminado) && <ButtonCR label="Cerrar" variant="secondary" onClick={onHide} />}
        </div>
      </ModalCR.Footer>
    </ModalCR>
  )
}
