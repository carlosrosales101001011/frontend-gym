import { Card1 } from '@/components/Cards/Card1/Card1'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { FilaTarea } from './components/FilaTarea'
import { DIAS_HISTORIAL_TAREAS, historialTareasDe } from './fakeTareas'
import { useTareasStore } from './useTareasStore'

/** Sección "Historial": tareas completadas, de la más reciente a la más antigua (datos de ejemplo) */
const HistorialTareas = () => {
  const tareas = historialTareasDe(useTareasStore((s) => s.lista))
  return (
    <div>
      <PageBreadCumb title="Historial de tareas" />
      <p className="small text-muted">Lo que completaste en los últimos {DIAS_HISTORIAL_TAREAS} días. Quita el check para volverla a pendiente.</p>
      <Card1 radio={15}>
        <Card1.Body className="p-4">
          {tareas.length === 0 && <p className="text-center text-muted mb-0">Todavía no completaste ninguna tarea.</p>}
          {tareas.map((tarea) => <FilaTarea key={tarea.id} tarea={tarea} />)}
        </Card1.Body>
      </Card1>
    </div>
  )
}

export default HistorialTareas
