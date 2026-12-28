import dayjs, { type Dayjs } from 'dayjs'

export const REPETICIONES_RECORDATORIO = ['una_vez', 'diaria', 'semanal', 'mensual', 'anual'] as const
export type RepeticionRecordatorio = typeof REPETICIONES_RECORDATORIO[number]

/** Recordatorio del usuario (GET /recordatorio/mios, ver hook/useRecordatorios). Solo avisa: no se completa como una tarea */
export type RecordatorioProps = {
  id: number,
  titulo: string,
  /** Texto que acompaña al aviso */
  nota: string,
  id_tipo: number,
  /** Nombre del tipo (terminología recordatorio / recordatorio / tipo) */
  categoria: string,
  repeticion: RepeticionRecordatorio,
  /** yyyy-MM-ddTHH:mm: primer aviso (si se repite, los siguientes parten de aquí) */
  fecha: string,
  /** Pausado: no avisa hasta que se vuelva a activar */
  activo: boolean,
  /** yyyy-MM-ddTHH:mm: desde cuándo está pausado; null si está activo */
  fecha_pausa: string | null,
  /** Avisa estos días antes de cada fecha de la repetición (ej. 1 = la víspera de cada cumpleaños) */
  diasAntes?: number,
  /** Ruta del perfil de la persona (cumpleaños): el título se muestra como enlace; sin acceso a su perfil, null */
  enlace?: string | null,
}

/** Una vez que el recordatorio avisó (sección "Historial") */
export type AvisoRecordatorioProps = {
  /** Único: id del recordatorio + fecha */
  id: string,
  recordatorio: RecordatorioProps,
  /** yyyy-MM-ddTHH:mm */
  fecha: string,
}

/** Recordatorio con la fecha de su siguiente aviso */
export type ProximoAvisoProps = { recordatorio: RecordatorioProps, fecha: string }

export type ResumenRecordatoriosProps = {
  activos: number,
  pausados: number,
  /** Avisos que quedan hoy, del más temprano al más tarde */
  hoy: ProximoAvisoProps[],
  /** Los 5 siguientes avisos (de cualquier día) */
  proximos: ProximoAvisoProps[],
  /** Cuántas veces avisó en los últimos 7 días */
  avisos_semana: number,
  /** Todos los avisos de hoy (los que ya pasaron y los que faltan), del más temprano al más tarde */
  avisos_hoy: AvisoRecordatorioProps[],
  /** El siguiente aviso de todos; null si no hay */
  proximo: ProximoAvisoProps | null,
  /** Recordatorios activos por categoría, de la que más tiene a la que menos */
  por_categoria: { categoria: string, cantidad: number }[],
  /** Los pausados, del pausado más recientemente al más antiguo */
  pausados_lista: RecordatorioProps[],
}

/** Hasta cuántos días atrás llega el historial */
export const DIAS_HISTORIAL = 30

const FORMATO = 'YYYY-MM-DDTHH:mm'
const UNIDAD = { diaria: 'day', semanal: 'week', mensual: 'month', anual: 'year' } as const

/**
 * Fechas en que avisa entre "desde" y "hasta" (incluidas). Un pausado no avisa desde su fecha_pausa.
 * Los que se repiten se calculan desde la primera fecha para no correrse (ej. mensual del 31).
 */
/**
 * Aviso número i (0 = el primero). Los días antes se restan después de repetir: así un cumpleaños del 29 feb
 * (que dayjs pasa al 28 en años no bisiestos) avisa la víspera el 27, y no el 28
 */
const avisoN = (r: RecordatorioProps, i: number): Dayjs => {
  const fecha = r.repeticion === 'una_vez' ? dayjs(r.fecha) : dayjs(r.fecha).add(i, UNIDAD[r.repeticion])
  return r.diasAntes ? fecha.subtract(r.diasAntes, 'day') : fecha
}

const avisosEntre = (r: RecordatorioProps, desde: Dayjs, hasta: Dayjs): Dayjs[] => {
  const inicio = avisoN(r, 0)
  const fin = !r.activo && r.fecha_pausa && dayjs(r.fecha_pausa).isBefore(hasta) ? dayjs(r.fecha_pausa) : hasta
  if (r.repeticion === 'una_vez') return inicio.isBefore(desde) || inicio.isAfter(fin) ? [] : [inicio]
  const avisos: Dayjs[] = []
  for (let i = 0; ; i++) {
    const fecha = avisoN(r, i)
    if (fecha.isAfter(fin)) return avisos
    if (!fecha.isBefore(desde)) avisos.push(fecha)
  }
}

/** Siguiente aviso (después de ahora); null si está pausado o si era de una vez y ya avisó */
export const proximoAviso = (r: RecordatorioProps): string | null => {
  if (!r.activo) return null
  const ahora = dayjs()
  const inicio = avisoN(r, 0)
  if (inicio.isAfter(ahora)) return inicio.format(FORMATO)
  if (r.repeticion === 'una_vez') return null
  for (let i = 1; ; i++) {
    const fecha = avisoN(r, i)
    if (fecha.isAfter(ahora)) return fecha.format(FORMATO)
  }
}

/** Siguientes avisos de todos los activos, del más cercano al más lejano */
const proximosAvisos = (lista: RecordatorioProps[]): ProximoAvisoProps[] =>
  lista
    .map((recordatorio) => ({ recordatorio, fecha: proximoAviso(recordatorio) }))
    .filter((p): p is ProximoAvisoProps => p.fecha !== null)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))

/** Avisos entre dos fechas (yyyy-MM-ddTHH:mm, incluidas), pasados y futuros, del más temprano al más tarde */
export const avisosDelRango = (lista: RecordatorioProps[], desde: string, hasta: string): AvisoRecordatorioProps[] =>
  lista
    .flatMap((recordatorio) => avisosEntre(recordatorio, dayjs(desde), dayjs(hasta)).map((fecha) => ({
      id: `${recordatorio.id}-${fecha.format(FORMATO)}`, recordatorio, fecha: fecha.format(FORMATO),
    })))
    .sort((a, b) => a.fecha.localeCompare(b.fecha))

/** Sección "Historial": las veces que avisó en los últimos DIAS_HISTORIAL días, del más reciente al más antiguo */
export const historialDe = (lista: RecordatorioProps[]): AvisoRecordatorioProps[] => {
  const ahora = dayjs()
  return avisosDelRango(lista, ahora.subtract(DIAS_HISTORIAL, 'day').format(FORMATO), ahora.format(FORMATO)).reverse()
}

/** Sección "Resumen": se calcula de la lista para que siempre coincida con las otras dos */
export const resumenDe = (lista: RecordatorioProps[]): ResumenRecordatoriosProps => {
  const proximos = proximosAvisos(lista)
  const haceUnaSemana = dayjs().subtract(7, 'day').format(FORMATO)
  return {
    activos: lista.filter((r) => r.activo).length,
    pausados: lista.filter((r) => !r.activo).length,
    hoy: proximos.filter((p) => dayjs(p.fecha).isSame(dayjs(), 'day')),
    proximos: proximos.slice(0, 5),
    avisos_semana: historialDe(lista).filter((a) => a.fecha >= haceUnaSemana).length,
    avisos_hoy: avisosDelRango(lista, dayjs().startOf('day').format(FORMATO), dayjs().endOf('day').format(FORMATO)),
    proximo: proximos[0] ?? null,
    por_categoria: Object.entries(
      lista.filter((r) => r.activo).reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.categoria]: (acc[r.categoria] ?? 0) + 1 }), {}),
    )
      .map(([categoria, cantidad]) => ({ categoria, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad || a.categoria.localeCompare(b.categoria)),
    pausados_lista: lista
      .filter((r) => !r.activo)
      .sort((a, b) => (b.fecha_pausa ?? '').localeCompare(a.fecha_pausa ?? '')),
  }
}
