import { Col, Row } from 'react-bootstrap'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { CardResumen } from '@/components/CardResumen/CardResumen'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { FilaTarea } from './components/FilaTarea'
import { resumenTareasDe, type TareaProps } from './fakeTareas'
import { useTareasStore } from './useTareasStore'

const ListaTareas = ({ titulo, tareas, vacio }: { titulo: string, tareas: TareaProps[], vacio: string }) => (
  <Card1 className="h-100" radio={15}>
    <Card1.Body className="p-4">
      <div className="fw-semibold fs-5">{titulo}</div>
      {tareas.length === 0 && <p className="text-muted mt-3 mb-0">{vacio}</p>}
      {tareas.map((tarea) => <FilaTarea key={tarea.id} tarea={tarea} />)}
    </Card1.Body>
  </Card1>
)

/** Sección "Resumen" del módulo Tareas (datos de ejemplo) */
const ResumenTareas = () => {
  const lista = useTareasStore((s) => s.lista)
  const { pendientes, vencidas, hoy, proximas, completadas_semana } = resumenTareasDe(lista)
  return (
    <div>
      <PageBreadCumb title="Resumen de tareas" />
      <div className="card-resumen-grupo mb-3">
        <CardResumen icono="task" titulo="Pendientes" valor={pendientes} />
        <CardResumen icono="warning" titulo="Vencidas" valor={vencidas} detalle="Pendientes fuera de fecha" />
        <CardResumen icono="calendar" titulo="Para hoy" valor={hoy.length} detalle="Las que vencen hoy" />
        <CardResumen icono="check" titulo="Completadas" valor={completadas_semana} detalle="Últimos 7 días" />
      </div>
      <Row className="g-3">
        <Col xs={12} xl={6}><ListaTareas titulo="Para hoy" tareas={hoy} vacio="No tienes tareas para hoy." /></Col>
        <Col xs={12} xl={6}><ListaTareas titulo="Próximas" tareas={proximas} vacio="No tienes tareas próximas." /></Col>
      </Row>
    </div>
  )
}

export default ResumenTareas
