import ModalCR from '@/components/Modal/ModalCR'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import type { PreguntaProps } from '../../data/fakePerfilCuestionario'
import { TIPO_PREGUNTA } from './tiposPregunta'

type ModalEnlacePreguntaProps = {
  preguntas: PreguntaProps[]
  /** La pregunta de la opción: no se puede enlazar a sí misma */
  idActual: number
  /** Texto de la opción que se enlaza (para el título) */
  opcion: string
  /** Id de la pregunta enlazada ahora; null = sin enlace */
  destino: number | null
  /** Al elegir una pregunta (o null para quitar el enlace) */
  onElegir: (destino: number | null) => void
  onHide: () => void
}

/** Modal con las preguntas del cuestionario: al elegir una, la opción queda enlazada a ella */
export const ModalEnlacePregunta = ({ preguntas, idActual, opcion, destino, onElegir, onHide }: ModalEnlacePreguntaProps) => (
  <ModalCR show onHide={onHide} size="lg" position="center">
    <ModalCR.Header>
      <ModalCR.Title>Enlazar «{opcion || 'Opción'}» a una pregunta</ModalCR.Title>
    </ModalCR.Header>
    <ModalCR.Body>
      <div className="d-flex flex-column gap-2">
        {preguntas.map((pregunta, i) => pregunta.id !== idActual && (
          <Card1 key={pregunta.id} radio={12} seleccionado={pregunta.id === destino} onClick={() => onElegir(pregunta.id)}>
            <Card1.Body className="d-flex align-items-center gap-3 py-2">
              <span className="fw-semibold text-muted" style={{ minWidth: 24 }}>{i + 1}.</span>
              <span className="flex-grow-1">{pregunta.texto || <span className="text-muted fst-italic">Pregunta sin título</span>}</span>
              <BadgeCR pastel={TIPO_PREGUNTA[pregunta.tipo].tono} textoFuerte label={TIPO_PREGUNTA[pregunta.tipo].label} className="rounded-pill px-2 py-1 flex-shrink-0" />
            </Card1.Body>
          </Card1>
        ))}
        {preguntas.length < 2 && <p className="text-muted mb-0">No hay otras preguntas para enlazar.</p>}
      </div>
    </ModalCR.Body>
    <ModalCR.Footer>
      <div className="d-flex justify-content-end">
        {destino !== null && <ButtonCR label="Quitar enlace" variant="outline-danger" onClick={() => onElegir(null)} />}
        <ButtonCR label="Cerrar" variant="secondary" onClick={onHide} />
      </div>
    </ModalCR.Footer>
  </ModalCR>
)
