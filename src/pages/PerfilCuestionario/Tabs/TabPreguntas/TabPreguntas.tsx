import IconCR from '@/components/Icons/IconCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import type { PerfilCuestionarioProps } from '../../data/fakePerfilCuestionario'
import type { EditorPreguntas } from '../../hook/useEditorPreguntas'
import { PreguntaEditable } from './PreguntaEditable'

type TabPreguntasProps = {
  perfil: PerfilCuestionarioProps
  /** Cuántos contestaron cada pregunta (mismo orden que perfil.preguntas) */
  respondidasPorPregunta: number[]
  /** Estado del editor: vive en las pestañas para que Respuestas vea los enlaces */
  editor: EditorPreguntas
}

/**
 * Preguntas al estilo Google Forms: click en una para editarla (texto, tipo, opciones, obligatoria),
 * moverla, duplicarla o eliminarla; abajo se agrega otra (queda debajo de la que se está editando).
 */
export const TabPreguntas = ({ perfil: { preguntas: iniciales, participantes }, respondidasPorPregunta, editor }: TabPreguntasProps) => {
  // Respondieron por id: las preguntas nuevas no tienen respuestas
  const respondieronPorId = new Map(iniciales.map((p, i) => [p.id, respondidasPorPregunta[i]]))

  return (
    <div className="mx-auto d-flex flex-column gap-3" style={{ maxWidth: 820 }}>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 small text-muted">
        <span>{editor.preguntas.length} {editor.preguntas.length === 1 ? 'pregunta' : 'preguntas'} · haz click en una para editarla</span>
        <span>Datos de ejemplo: los cambios no se guardan todavía</span>
      </div>

      {editor.preguntas.map((pregunta, i) => (
        <PreguntaEditable
          key={pregunta.id}
          pregunta={pregunta}
          indice={i}
          total={editor.preguntas.length}
          activa={editor.activa === pregunta.id}
          respondieron={participantes.length ? respondieronPorId.get(pregunta.id) : undefined}
          editor={editor}
        />
      ))}

      {editor.preguntas.length === 0 && <p className="text-center text-muted my-4">Sin preguntas: agrega la primera.</p>}

      {/* Agregar: queda debajo de la que se está editando */}
      <ButtonCR
        variant="outline-primary"
        className="w-100 rounded-3"
        style={{ borderStyle: 'dashed', borderWidth: 2, padding: '20px 16px' }}
        icon={<IconCR name="plus" size={20} />}
        label="Agregar pregunta"
        onClick={editor.agregarPregunta}
      />
    </div>
  )
}
