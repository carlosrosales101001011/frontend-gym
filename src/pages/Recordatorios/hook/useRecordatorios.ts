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

/** Alguien de la sucursal que cumple años, como lo devuelve GET /recordatorio/cumpleanos */
type CumpleanosApi = {
  id_persona: number
  uid: string
  nombre: string
  tipo: 'CLIENTE' | 'COLABORADOR'
  /** yyyy-MM-dd */
  fecha_nacimiento: string
  /** Es el propio usuario */
  es_usuario: boolean
}

/** Tipo de los cumpleaños según el tipo de persona (no es un tipo guardado: se arman en el front) */
export const CATEGORIAS_CUMPLEANOS: Record<CumpleanosApi['tipo'], { dia: string, vispera: string }> = {
  CLIENTE: { dia: 'Cumpleaños del cliente', vispera: 'Mañana cumpleaños clientes' },
  COLABORADOR: { dia: 'Cumpleaños del colaborador', vispera: 'Mañana cumpleaños colaboradores' },
}
/** Hora de los avisos de cumpleaños */
const HORA_CUMPLEANOS = '08:00'
const MENSAJE_ERROR_CUMPLEANOS = 'Ocurrió un error, vuelve a intentarlo más tarde o llama a soporte.'

/** Perfil de cada tipo de persona: la sección de gestión que da acceso y la ruta del perfil (como en el buscador global) */
const PERFIL_POR_TIPO: Record<CumpleanosApi['tipo'], { seccion: string, perfil: string }> = {
  CLIENTE: { seccion: 'gestion-clientes', perfil: 'perfil-cliente' },
  COLABORADOR: { seccion: 'gestion-empleados', perfil: 'perfil-colaborador' },
}

/** Fila de GET /modulo-x-user/user/secciones (solo lo que se usa aquí) */
type FilaSeccionUsuario = { seccion?: { url: string }, moduloUser?: { modulo?: { url: string } } }

/** Módulo (url) donde el usuario tiene cada sección de gestión de perfiles; sin la sección, no está */
const obtenerModulosPerfil = async (): Promise<Partial<Record<CumpleanosApi['tipo'], string>>> => {
  const { data } = await httpClient.get('/modulo-x-user/user/secciones')
  const modulos: Partial<Record<CumpleanosApi['tipo'], string>> = {}
  for (const tipo of Object.keys(PERFIL_POR_TIPO) as CumpleanosApi['tipo'][]) {
    const fila = (data as FilaSeccionUsuario[]).find((f) => f.seccion?.url === PERFIL_POR_TIPO[tipo].seccion && f.moduloUser?.modulo?.url)
    if (fila) modulos[tipo] = fila.moduloUser!.modulo!.url
  }
  return modulos
}

/**
 * Cada cumpleaños da dos recordatorios anuales de solo lectura: la víspera y el mismo día.
 * Parten de la fecha de nacimiento: un 29 feb avisa el 28 en años no bisiestos (dayjs) y la víspera el 27.
 * Ids negativos: no chocan con los recordatorios guardados
 */
const aCumpleanos = ({ id_persona, uid, nombre, tipo, fecha_nacimiento, es_usuario }: CumpleanosApi, modulos: Partial<Record<CumpleanosApi['tipo'], string>>): RecordatorioProps[] => {
  const modulo = modulos[tipo]
  const base = {
    enlace: modulo && uid ? `/${modulo}/${PERFIL_POR_TIPO[tipo].perfil}/${uid}` : null,
    id_tipo: 0,
    repeticion: 'anual' as const,
    fecha: `${fecha_nacimiento}T${HORA_CUMPLEANOS}`,
    activo: true,
    fecha_pausa: null,
    nota: es_usuario ? '¡Que tengas un gran día!' : `${tipo === 'CLIENTE' ? 'Cliente' : 'Colaborador'} de tu sucursal`,
  }
  return [
    { ...base, id: -(id_persona * 2), categoria: CATEGORIAS_CUMPLEANOS[tipo].dia, titulo: es_usuario ? 'Hoy es tu cumpleaños' : `Hoy es el cumpleaños de ${nombre}` },
    // La víspera tiene su propio tipo ("Mañana cumpleaños clientes / colaboradores")
    { ...base, id: -(id_persona * 2 + 1), categoria: CATEGORIAS_CUMPLEANOS[tipo].vispera, titulo: es_usuario ? 'Mañana es tu cumpleaños' : `Mañana es el cumpleaños de ${nombre}`, diasAntes: 1 },
  ]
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
      // Los cumpleaños van aparte: si fallan (ej. usuario sin sucursal o empresa) igual se ven los recordatorios propios
      const [{ data }, cumpleanos, modulos] = await Promise.all([
        httpClient.get('/recordatorio/mios'),
        httpClient.get('/recordatorio/cumpleanos').then(({ data }) => data as CumpleanosApi[]).catch((error) => {
          console.log(error)
          Swal.fire({ icon: 'error', title: 'No se pudieron cargar los cumpleaños', text: MENSAJE_ERROR_CUMPLEANOS })
          return [] as CumpleanosApi[]
        }),
        // Si falla, los cumpleaños se ven igual pero sin enlace al perfil
        obtenerModulosPerfil().catch((error) => {
          console.log(error)
          return {}
        }),
      ])
      // Sin programación no hay cuándo avisar: no se muestran
      setLista([
        ...(data as MiRecordatorioApi[]).map(aRecordatorio).filter((r): r is RecordatorioProps => r !== null),
        ...cumpleanos.flatMap((c) => aCumpleanos(c, modulos)),
      ])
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
