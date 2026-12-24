import { BadgeCR } from '@/components/Badge/BadgeCR'
import { completadaConRetraso, grupoDe, type TareaProps } from '../fakeTareas'
import { LABEL_PRIORIDAD, TONO_PRIORIDAD, fechaHoraTarea } from '../tareaUi'
import { useTareasStore } from '../useTareasStore'

type FilaTareaProps = {
  tarea: TareaProps
}

/** Una tarea en las listas del módulo: check para completarla, título, descripción, categoría, prioridad y fechas */
export const FilaTarea = ({ tarea }: FilaTareaProps) => {
  const alternarCompletada = useTareasStore((s) => s.alternarCompletada)
  const { id, titulo, descripcion, categoria, prioridad, fecha_limite, completada, fecha_completada } = tarea
  const vencida = !completada && grupoDe(tarea) === 'vencida'

  return (
    <div className="d-flex align-items-start gap-3 border-bottom py-3">
      <input
        type="checkbox"
        className="form-check-input m-0 mt-1 flex-shrink-0"
        checked={completada}
        onChange={() => alternarCompletada(id)}
        aria-label={completada ? `Marcar "${titulo}" como pendiente` : `Completar "${titulo}"`}
        title={completada ? 'Marcar como pendiente' : 'Completar'}
      />
      <div className="min-w-0 flex-grow-1">
        <div className={`fw-semibold ${completada ? 'text-decoration-line-through opacity-75' : ''}`}>{titulo}</div>
        {descripcion && <div className="small text-muted">{descripcion}</div>}
        <div className="d-flex flex-wrap align-items-center gap-2 mt-1 small">
          <BadgeCR label={categoria} pastel="secondary" />
          <BadgeCR label={`Prioridad ${LABEL_PRIORIDAD[prioridad].toLowerCase()}`} pastel={TONO_PRIORIDAD[prioridad]} textoFuerte />
          {completada && fecha_completada
            ? (
              <span className="text-muted">
                Completada el {fechaHoraTarea(fecha_completada)}
                {completadaConRetraso(tarea) && <span className="text-danger"> · con retraso</span>}
              </span>
            )
            : fecha_limite && (
              <span className={vencida ? 'text-danger fw-semibold' : 'text-muted'}>
                {vencida ? 'Venció el' : 'Vence el'} {fechaHoraTarea(fecha_limite)}
              </span>
            )}
        </div>
      </div>
    </div>
  )
}
