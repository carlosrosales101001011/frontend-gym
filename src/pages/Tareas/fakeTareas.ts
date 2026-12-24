import dayjs from 'dayjs'

export const PRIORIDADES_TAREA = ['alta', 'media', 'baja'] as const
export type PrioridadTarea = typeof PRIORIDADES_TAREA[number]

/** Tarea (de ejemplo: el backend todavía no las guarda). A diferencia de un recordatorio, se completa */
export type TareaProps = {
  id: number,
  titulo: string,
  descripcion: string,
  /** Una de CATEGORIAS_TAREA */
  categoria: string,
  prioridad: PrioridadTarea,
  /** yyyy-MM-ddTHH:mm; null si no tiene fecha límite */
  fecha_limite: string | null,
  completada: boolean,
  /** yyyy-MM-ddTHH:mm; null si está pendiente */
  fecha_completada: string | null,
}

/** En qué grupo de "Mis tareas" va una tarea pendiente */
export type GrupoTarea = 'vencida' | 'hoy' | 'proxima' | 'sin_fecha'

export type ResumenTareasProps = {
  pendientes: number,
  vencidas: number,
  /** Pendientes que vencen hoy (y todavía no vencieron), de la más temprana a la más tarde */
  hoy: TareaProps[],
  /** Las 5 siguientes pendientes con fecha (después de hoy) */
  proximas: TareaProps[],
  /** Completadas en los últimos 7 días */
  completadas_semana: number,
}

/** Categorías de ejemplo (todavía no hay terminología en el backend) */
export const CATEGORIAS_TAREA = ['Pacientes', 'Citas', 'Pagos', 'Inventario', 'Reuniones', 'Personal']

/** Hasta cuántos días atrás llega el historial */
export const DIAS_HISTORIAL_TAREAS = 30

export const FORMATO_FECHA_TAREA = 'YYYY-MM-DDTHH:mm'

/** Fecha relativa a hoy, para que los datos de ejemplo no envejezcan: enDias(-1, '09:00') = ayer a las 9 */
const enDias = (dias: number, hora: string) => `${dayjs().add(dias, 'day').format('YYYY-MM-DD')}T${hora}`

/** Sección "Mis tareas" */
export const FAKE_TAREAS: TareaProps[] = [
  { id: 1, titulo: 'Enviar plan nutricional a Ana Torres', descripcion: 'Plan de la semana con las porciones ajustadas.', categoria: 'Pacientes', prioridad: 'alta', fecha_limite: enDias(-2, '18:00'), completada: false, fecha_completada: null },
  { id: 2, titulo: 'Confirmar citas de mañana', descripcion: 'Llamar o escribir a los pacientes sin confirmar.', categoria: 'Citas', prioridad: 'media', fecha_limite: enDias(-1, '17:00'), completada: false, fecha_completada: null },
  { id: 3, titulo: 'Registrar pagos pendientes', descripcion: 'Ventas de la tarde sin comprobante.', categoria: 'Pagos', prioridad: 'alta', fecha_limite: enDias(0, '19:00'), completada: false, fecha_completada: null },
  { id: 4, titulo: 'Revisar evaluación de Diego Salas', descripcion: 'Comparar medidas con la evaluación anterior.', categoria: 'Pacientes', prioridad: 'media', fecha_limite: enDias(0, '23:00'), completada: false, fecha_completada: null },
  { id: 5, titulo: 'Preparar presentación para la reunión', descripcion: 'Resultados del mes y metas.', categoria: 'Reuniones', prioridad: 'media', fecha_limite: enDias(2, '09:00'), completada: false, fecha_completada: null },
  { id: 6, titulo: 'Pedir suplementos al proveedor', descripcion: 'Proteína y creatina por debajo del stock mínimo.', categoria: 'Inventario', prioridad: 'baja', fecha_limite: enDias(4, '12:00'), completada: false, fecha_completada: null },
  { id: 7, titulo: 'Actualizar mi foto de perfil', descripcion: '', categoria: 'Personal', prioridad: 'baja', fecha_limite: null, completada: false, fecha_completada: null },
  { id: 8, titulo: 'Llamar a Rosa Medina', descripcion: 'Seguimiento después de su primera semana.', categoria: 'Pacientes', prioridad: 'media', fecha_limite: enDias(-1, '10:00'), completada: true, fecha_completada: enDias(-1, '09:40') },
  { id: 9, titulo: 'Cerrar caja del día', descripcion: '', categoria: 'Pagos', prioridad: 'alta', fecha_limite: enDias(-3, '21:00'), completada: true, fecha_completada: enDias(-3, '20:15') },
  { id: 10, titulo: 'Inventario de vitrinas', descripcion: 'Contar productos y comparar con el sistema.', categoria: 'Inventario', prioridad: 'media', fecha_limite: enDias(-8, '12:00'), completada: true, fecha_completada: enDias(-6, '16:30') },
  { id: 11, titulo: 'Reunión con el área de ventas', descripcion: 'Promociones del mes.', categoria: 'Reuniones', prioridad: 'baja', fecha_limite: enDias(-12, '11:00'), completada: true, fecha_completada: enDias(-12, '11:45') },
]

/** Grupo de una tarea pendiente según su fecha límite */
export const grupoDe = (t: TareaProps): GrupoTarea => {
  if (!t.fecha_limite) return 'sin_fecha'
  const limite = dayjs(t.fecha_limite)
  if (limite.isBefore(dayjs())) return 'vencida'
  return limite.isSame(dayjs(), 'day') ? 'hoy' : 'proxima'
}

/** Se completó después de su fecha límite */
export const completadaConRetraso = (t: TareaProps) =>
  !!t.fecha_limite && !!t.fecha_completada && t.fecha_completada > t.fecha_limite

/** Pendientes, de la fecha límite más cercana a la más lejana (las sin fecha al final) */
export const pendientesDe = (lista: TareaProps[]): TareaProps[] =>
  lista
    .filter((t) => !t.completada)
    .sort((a, b) => (a.fecha_limite ?? '9999').localeCompare(b.fecha_limite ?? '9999'))

/** Sección "Historial": completadas en los últimos DIAS_HISTORIAL_TAREAS días, de la más reciente a la más antigua */
export const historialTareasDe = (lista: TareaProps[]): TareaProps[] => {
  const desde = dayjs().subtract(DIAS_HISTORIAL_TAREAS, 'day').format(FORMATO_FECHA_TAREA)
  return lista
    .filter((t): t is TareaProps & { fecha_completada: string } => t.completada && !!t.fecha_completada && t.fecha_completada >= desde)
    .sort((a, b) => b.fecha_completada.localeCompare(a.fecha_completada))
}

/** Sección "Resumen": se calcula de la lista para que siempre coincida con las otras dos */
export const resumenTareasDe = (lista: TareaProps[]): ResumenTareasProps => {
  const pendientes = pendientesDe(lista)
  const haceUnaSemana = dayjs().subtract(7, 'day').format(FORMATO_FECHA_TAREA)
  return {
    pendientes: pendientes.length,
    vencidas: pendientes.filter((t) => grupoDe(t) === 'vencida').length,
    hoy: pendientes.filter((t) => grupoDe(t) === 'hoy'),
    proximas: pendientes.filter((t) => grupoDe(t) === 'proxima').slice(0, 5),
    completadas_semana: historialTareasDe(lista).filter((t) => t.fecha_completada! >= haceUnaSemana).length,
  }
}
