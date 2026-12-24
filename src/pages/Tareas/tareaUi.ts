import dayjs from 'dayjs'
import 'dayjs/locale/es'
import type { GrupoTarea, PrioridadTarea } from './fakeTareas'

export const LABEL_PRIORIDAD: Record<PrioridadTarea, string> = { alta: 'Alta', media: 'Media', baja: 'Baja' }

/** Tono del BadgeCR de cada prioridad */
export const TONO_PRIORIDAD = { alta: 'danger', media: 'warning', baja: 'secondary' } as const satisfies Record<PrioridadTarea, string>

export const LABEL_GRUPO: Record<GrupoTarea, string> = {
  vencida: 'Vencidas', hoy: 'Para hoy', proxima: 'Próximas', sin_fecha: 'Sin fecha límite',
}

/** "2026-12-21T10:00" → "21 dic 2026, 10:00" */
export const fechaHoraTarea = (fecha: string) => dayjs(fecha).locale('es').format('DD MMM YYYY, HH:mm')
