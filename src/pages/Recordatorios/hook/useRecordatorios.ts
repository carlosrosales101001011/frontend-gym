import { useCallback, useEffect } from 'react'
import dayjs from 'dayjs'
import Swal from 'sweetalert2'
import httpClient from '@/common/helpers/httpClient'
import { mensajeError } from '@/helpers/mensajeError'
import type { RecordatorioProps, RepeticionRecordatorio } from '../logicaRecordatorios'
import { useRecordatoriosStore } from '../useRecordatoriosStore'

/** Recurrencia como la guarda el backend (recordatorio_programacion.recurrencia) */
type RecurrenciaApi = 'UNA_VEZ' | 'DIARIA' | 'SEMANAL' | 'MENSUAL' | 'ANUAL'

/** Un recordatorio como lo devuelve GET /recordatorio/mios */
type MiRecordatorioApi = {
  id: number
  titulo: string
  descripcion: string | null
  id_tipo: number
  label_tipo: string
  estado: 'ACTIVO' | 'PAUSADO' | 'FINALIZADO' | 'CANCELADO'
  fecha_programada: string | null
  recurrencia: RecurrenciaApi
  fecha_pausa: string | null
}

/** Lo que se llena al agregar un recordatorio */
export type NuevoRecordatorio = {
  titulo: string
  id_tipo: number
  descripcion: string
  /** yyyy-MM-ddTHH:mm (hora local) */
  fecha: string
  repeticion?: RepeticionRecordatorio
  /** Id del registro al que se refiere (ej. el cliente recién creado) */
  referencia_id?: number
}

const A_REPETICION: Record<RecurrenciaApi, RepeticionRecordatorio> = { UNA_VEZ: 'una_vez', DIARIA: 'diaria', SEMANAL: 'semanal', MENSUAL: 'mensual', ANUAL: 'anual' }
const A_RECURRENCIA: Record<RepeticionRecordatorio, RecurrenciaApi> = { una_vez: 'UNA_VEZ', diaria: 'DIARIA', semanal: 'SEMANAL', mensual: 'MENSUAL', anual: 'ANUAL' }

/** Fecha del backend (ISO, UTC) a la hora local de la pantalla (yyyy-MM-ddTHH:mm) */
const aLocal = (fecha: string) => dayjs(fecha).format('YYYY-MM-DDTHH:mm')

const aRecordatorio = (r: MiRecordatorioApi): RecordatorioProps | null => r.fecha_programada ? {
  id: r.id,
  titulo: r.titulo,
  nota: r.descripcion ?? '',
  id_tipo: r.id_tipo,
  categoria: r.label_tipo || 'Sin tipo',
  repeticion: A_REPETICION[r.recurrencia] ?? 'una_vez',
  fecha: aLocal(r.fecha_programada),
  activo: r.estado !== 'PAUSADO',
  fecha_pausa: r.fecha_pausa ? aLocal(r.fecha_pausa) : null,
} : null

/** Recordatorios del usuario logueado (donde es destinatario): los pide y crea nuevos */
export const useRecordatorios = () => {
  const { setLista, setCargando, setError } = useRecordatoriosStore()

  const obtenerRecordatorios = useCallback(async () => {
    try {
      setError(false)
      const { data } = await httpClient.get('/recordatorio/mios')
      // Sin programación no hay cuándo avisar: no se muestran
      setLista((data as MiRecordatorioApi[]).map(aRecordatorio).filter((r): r is RecordatorioProps => r !== null))
    } catch (error) {
      console.log(error)
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [setLista, setCargando, setError])

  /** Devuelve si se guardó (si no, avisa el error) */
  const crearRecordatorio = async ({ titulo, id_tipo, descripcion, fecha, repeticion = 'una_vez', referencia_id }: NuevoRecordatorio) => {
    try {
      await httpClient.post('/recordatorio/mios', {
        titulo: titulo.trim(),
        id_tipo,
        descripcion: descripcion.trim() || null,
        fecha_programada: dayjs(fecha).toISOString(),
        recurrencia: A_RECURRENCIA[repeticion],
        ...(referencia_id ? { referencia_id } : {}),
      })
      await obtenerRecordatorios()
      return true
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'No se pudo guardar el recordatorio', html: mensajeError(error) })
      return false
    }
  }

  return { obtenerRecordatorios, crearRecordatorio }
}

/** Pide los recordatorios al entrar a una sección del módulo y devuelve si siguen cargando */
export const useCargarRecordatorios = () => {
  const { obtenerRecordatorios } = useRecordatorios()
  const cargando = useRecordatoriosStore((s) => s.cargando)
  useEffect(() => { obtenerRecordatorios() }, [obtenerRecordatorios])
  return cargando
}
