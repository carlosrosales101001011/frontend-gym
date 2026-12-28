import dayjs from 'dayjs'
import 'dayjs/locale/es'
import type { IconName } from '@/components/Icons/IconCR'
import type { RecordatorioProps, RepeticionRecordatorio } from './logicaRecordatorios'
import { CATEGORIAS_CUMPLEANOS } from './hook/useRecordatorios'

export const LABEL_REPETICION: Record<RepeticionRecordatorio, string> = {
  una_vez: 'Una vez', diaria: 'Todos los días', semanal: 'Cada semana', mensual: 'Cada mes', anual: 'Cada año',
}

/** Ícono de un recordatorio: torta para los cumpleaños, campana para el resto */
export const iconoRecordatorio = (r: RecordatorioProps): IconName =>
  Object.values(CATEGORIAS_CUMPLEANOS).some(({ dia, vispera }) => r.categoria === dia || r.categoria === vispera) ? 'cumpleanos' : 'notificaciones'

/** "2026-12-21T10:00" → "21 dic 2026, 10:00" */
export const fechaHora = (fecha: string) => dayjs(fecha).locale('es').format('DD MMM YYYY, HH:mm')

/** "2026-12-21T10:00" → "10:00" */
export const hora = (fecha: string) => dayjs(fecha).format('HH:mm')

/** Título de un día respecto a hoy: "Hoy", "Mañana" o "jueves 25 dic" */
export const tituloDiaAviso = (fecha: string) => {
  const dias = dayjs(fecha).startOf('day').diff(dayjs().startOf('day'), 'day')
  if (dias === 0) return 'Hoy'
  if (dias === 1) return 'Mañana'
  return dayjs(fecha).locale('es').format('dddd D MMM')
}

/** Cuánto falta para una fecha futura: "en 5 min", "en 2 h 15 min", "en 3 días" */
export const faltaPara = (fecha: string) => {
  const minutos = Math.max(0, dayjs(fecha).diff(dayjs(), 'minute'))
  if (minutos < 1) return 'en menos de un minuto'
  if (minutos < 60) return `en ${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `en ${horas} h${minutos % 60 ? ` ${minutos % 60} min` : ''}`
  const dias = Math.round(horas / 24)
  return `en ${dias} ${dias === 1 ? 'día' : 'días'}`
}
