import { useState } from 'react'
import Swal from 'sweetalert2'
import httpClient from '@/common/helpers/httpClient'
import { alertaError } from '@/components/Alerta/alertas'
import { mostrarNotificacion } from '@/components/Notification/notificaciones'
import { getBlobStorageUrl } from '@/helpers/blobUrl'
import { mensajeError } from '@/helpers/mensajeError'
import { useBlobStorage, type BlobStorageProps } from '@/hook/useBlobStorage'

/** Contenedor de Azure del logo (el general del backend) */
const CONTENEDOR_LOGO = 'imagenes-generales'

/** Datos de la empresa que se editan en la configuración */
export type DatosEmpresaProps = {
  razon_social: string
  ruc: string
  nombre_comercial: string
}

type EmpresaApi = {
  id: number
  razon_social?: string | null
  ruc?: string | null
  nombre_comercial?: string | null
  /** uid_location del logo en blob_storage (lo crea el backend) */
  uidimagen_avatar?: string | null
}

/**
 * Empresa del usuario logueado (GET/PATCH /empresa/id/:id) y su logo en Azure Blob Storage.
 * El logo se agrupa por empresa.uidimagen_avatar; solo hay uno vigente: al subir otro, el anterior se da de baja.
 */
export const useEmpresaConfig = () => {
  const { post, getUltimoxUidLocation, delete: eliminar } = useBlobStorage()
  const [empresa, setEmpresa] = useState<EmpresaApi | null>(null)
  const [logo, setLogo] = useState<BlobStorageProps | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(false)
  const [subiendoLogo, setSubiendoLogo] = useState(false)

  const datos: DatosEmpresaProps = {
    razon_social: empresa?.razon_social ?? '',
    ruc: empresa?.ruc ?? '',
    nombre_comercial: empresa?.nombre_comercial ?? '',
  }

  /** Trae la empresa y su logo vigente */
  const obtener = async (idEmpresa: number) => {
    setCargando(true)
    setError(false)
    try {
      const { data } = await httpClient.get(`/empresa/id/${idEmpresa}`)
      const encontrada = data as EmpresaApi | null
      setEmpresa(encontrada)
      setLogo(encontrada?.uidimagen_avatar ? await getUltimoxUidLocation(encontrada.uidimagen_avatar) : null)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }

  /** Guarda razón social, RUC y nombre comercial. Devuelve si se guardó (el aviso de éxito lo da httpClient) */
  const guardarDatos = async (cambios: DatosEmpresaProps): Promise<boolean> => {
    if (!empresa) return false
    try {
      await httpClient.patch(`/empresa/id/${empresa.id}`, cambios)
    } catch (e) {
      await Swal.fire({ icon: 'error', title: 'No se pudieron guardar los datos de la empresa', html: mensajeError(e) })
      return false
    }
    setEmpresa({ ...empresa, ...cambios })
    return true
  }

  /** Sube el logo nuevo y, si había otro, lo da de baja */
  const subirLogo = async (archivo: File) => {
    const uid = empresa?.uidimagen_avatar
    if (!uid) return
    const anterior = logo
    setSubiendoLogo(true)
    try {
      setLogo(await post({ archivo, uid_location: uid, contenedor: CONTENEDOR_LOGO }))
      if (anterior) await eliminar(anterior.id)
      // Las subidas a blob-storage no avisan solas (ver httpClient)
      mostrarNotificacion({ header: '¡Listo!', concepto: 'Logo actualizado correctamente.', resaltar: 'actualizado' })
    } catch {
      alertaError()
    } finally {
      setSubiendoLogo(false)
    }
  }

  return {
    empresa,
    datos,
    /** URL del logo vigente; undefined si no tiene */
    urlLogo: getBlobStorageUrl(logo),
    /** Se puede subir logo (la empresa ya tiene su uid) */
    puedeSubirLogo: !!empresa?.uidimagen_avatar,
    cargando,
    error,
    subiendoLogo,
    obtener,
    guardarDatos,
    subirLogo,
  }
}
