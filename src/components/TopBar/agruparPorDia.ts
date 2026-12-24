import dayjs from 'dayjs'
import { formatDate } from '@/helpers/FormatDate'

/** Título del grupo de un día: Hoy, Ayer o "14 diciembre 2026" (sin fecha: "Sin fecha") */
export const tituloDia = (fecha: string | null) => {
  if (!fecha) return 'Sin fecha'
  const dia = dayjs(fecha).startOf('day')
  const hoy = dayjs().startOf('day')
  if (dia.isSame(hoy)) return 'Hoy'
  if (dia.isSame(hoy.subtract(1, 'day'))) return 'Ayer'
  return formatDate(new Date(fecha), 'd MMMM yyyy', 'd MMMM yyyy')
}

/**
 * Agrupa por día una lista que ya viene ordenada por fecha (la más reciente primero), sin reordenarla.
 * Se usa en los modales "Mis comentarios" y "Mis notificaciones".
 */
export const agruparPorDia = <T,>(items: T[], fechaDe: (item: T) => string | null) =>
  items.reduce<{ dia: string, items: T[] }[]>((grupos, item) => {
    const dia = tituloDia(fechaDe(item))
    const ultimo = grupos[grupos.length - 1]
    if (ultimo?.dia === dia) ultimo.items.push(item)
    else grupos.push({ dia, items: [item] })
    return grupos
  }, [])

/** Para buscar sin importar mayúsculas ni tildes */
export const normalizar = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
