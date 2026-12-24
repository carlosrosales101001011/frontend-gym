import { Card1 } from '@/components/Cards/Card1/Card1'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { FilaTarea } from './components/FilaTarea'
import { grupoDe, pendientesDe, type GrupoTarea } from './fakeTareas'
import { LABEL_GRUPO } from './tareaUi'
import { useTareasStore } from './useTareasStore'

/** Orden de los grupos en la pantalla */
const GRUPOS: GrupoTarea[] = ['vencida', 'hoy', 'proxima', 'sin_fecha']

/** Sección "Mis tareas": pendientes agrupadas por fecha límite; al completarlas pasan al historial (datos de ejemplo) */
const MisTareas = () => {
  const pendientes = pendientesDe(useTareasStore((s) => s.lista))
  return (
    <div>
      <PageBreadCumb title="Mis tareas" />
      <p className="small text-muted">Marca el check cuando termines una tarea: pasa al historial.</p>
      {pendientes.length === 0 && (
        <Card1 radio={15}>
          <Card1.Body className="p-4 text-center text-muted">No tienes tareas pendientes.</Card1.Body>
        </Card1>
      )}
      {GRUPOS.map((grupo) => {
        const tareas = pendientes.filter((t) => grupoDe(t) === grupo)
        if (tareas.length === 0) return null
        return (
          <Card1 key={grupo} radio={15} className="mb-3">
            <Card1.Body className="p-4">
              <div className={`fw-semibold fs-5 ${grupo === 'vencida' ? 'text-danger' : ''}`}>
                {LABEL_GRUPO[grupo]} <span className="small text-muted fw-normal">({tareas.length})</span>
              </div>
              {tareas.map((tarea) => <FilaTarea key={tarea.id} tarea={tarea} />)}
            </Card1.Body>
          </Card1>
        )
      })}
    </div>
  )
}

export default MisTareas
