import { useState } from 'react'
import Swal from 'sweetalert2'
import httpClient from '@/common/helpers/httpClient'
import { mensajeError } from '@/helpers/mensajeError'

/** Almacén o sucursal de la empresa (GET /empresa-almacen o /empresa-sucursal) */
export type UbicacionEmpresaProps = {
  id: number
  codigo: string
  nombre: string
  direccion: string
  /** Tipo (terminología entidad · sucursal · tipo) */
  id_tipo: number
  label_tipo: string
  /** Estado (terminología estado · entidad · estado) */
  id_estado: number
  /** Si el estado es "Activo" */
  activo: boolean
  /** El principal de su lista (solo uno) */
  principal: boolean
  /** Solo almacenes: sucursal a la que pertenece */
  id_sucursal: number
  label_sucursal: string
}

export type TipoUbicacion = 'almacen' | 'sucursal'

/** Ids de estado "Activo" e "Inactivo" en la terminología; null si todavía no cargó */
export type EstadosUbicacion = { activo: number, inactivo: number } | null

type UbicacionApi = {
  id: number
  codigo?: string | null
  nombre?: string | null
  direccion?: string | null
  id_tipo?: number | null
  label_tipo?: string | null
  id_estado?: number | null
  is_principal?: boolean | null
  id_sucursal?: number | null
  label_sucursal?: string | null
}

const ENDPOINT: Record<TipoUbicacion, string> = { almacen: '/empresa-almacen', sucursal: '/empresa-sucursal' }

/** Lista, crea, edita, activa/desactiva, marca como principal y elimina almacenes o sucursales en el backend */
export const useUbicacionesEmpresa = (tipo: TipoUbicacion, estados: EstadosUbicacion) => {
  const [datos, setDatos] = useState<UbicacionApi[]>([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const endpoint = ENDPOINT[tipo]

  // "activo" sale del id de estado comparado con la terminología (el label guardado puede estar desactualizado)
  const lista: UbicacionEmpresaProps[] = datos.map((u) => ({
    id: u.id,
    codigo: u.codigo ?? '',
    nombre: u.nombre ?? '',
    direccion: u.direccion ?? '',
    id_tipo: u.id_tipo ?? 0,
    label_tipo: u.label_tipo ?? '',
    id_estado: u.id_estado ?? 0,
    activo: !!estados && u.id_estado === estados.activo,
    principal: !!u.is_principal,
    id_sucursal: u.id_sucursal ?? 0,
    label_sucursal: u.label_sucursal ?? '',
  }))

  const obtener = async () => {
    setCargando(true)
    setError(false)
    try {
      const { data } = await httpClient.get(endpoint)
      setDatos(data.lista as UbicacionApi[])
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }

  /** Cambios parciales (estado, principal) sin abrir el modal; el aviso de éxito lo da httpClient */
  const actualizar = async (id: number, cambios: Record<string, unknown>) => {
    try {
      await httpClient.patch(`${endpoint}/id/${id}`, cambios)
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo guardar el cambio', html: mensajeError(e) })
      return
    }
    await obtener()
  }

  /** id 0 = crear. Devuelve si se guardó */
  const guardar = async (u: UbicacionEmpresaProps): Promise<boolean> => {
    if (!estados) return false
    const cuerpo = {
      codigo: u.codigo.trim(),
      nombre: u.nombre.trim(),
      direccion: u.direccion.trim(),
      id_tipo: u.id_tipo,
      id_estado: u.activo ? estados.activo : estados.inactivo,
      is_principal: u.principal,
      ...(tipo === 'almacen' ? { id_sucursal: u.id_sucursal } : {}),
    }
    setGuardando(true)
    try {
      if (u.id) await httpClient.patch(`${endpoint}/id/${u.id}`, cuerpo)
      else await httpClient.post(endpoint, cuerpo)
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo guardar', html: mensajeError(e) })
      return false
    } finally {
      setGuardando(false)
    }
    await obtener()
    return true
  }

  const cambiarEstado = (u: UbicacionEmpresaProps, activo: boolean) => {
    if (!estados) return
    return actualizar(u.id, { id_estado: activo ? estados.activo : estados.inactivo })
  }

  /** Al marcar uno, el backend desmarca a los demás */
  const cambiarPrincipal = (u: UbicacionEmpresaProps, principal: boolean) => actualizar(u.id, { is_principal: principal })

  /** Borrado lógico (flag = false), con confirmación */
  const eliminar = async ({ id, nombre }: UbicacionEmpresaProps) => {
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar?',
      text: `Se eliminará "${nombre}". Si solo deja de usarse, mejor desactívalo.`,
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    })
    if (!isConfirmed) return
    try {
      await httpClient.delete(`${endpoint}/id/${id}`)
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudo eliminar', html: mensajeError(e) })
      return
    }
    await obtener()
  }

  return { lista, cargando, error, guardando, obtener, guardar, cambiarEstado, cambiarPrincipal, eliminar }
}
