import { useEffect, useState } from 'react'
import Swal from 'sweetalert2'
import { alertaError } from '@/components/Alerta/alertas'
import { CONTENEDOR_ARCHIVOS } from '@/components/Archivos/useArchivos'
import { nombreOriginal } from '@/components/Archivos/tipoArchivo'
import type { ArchivoGuardado } from '@/components/ImagesDropZone/DragAndDropAll/DragAndDropAll'
import { getBlobStorageUrl } from '@/helpers/blobUrl'
import { useBlobStorage, type BlobStorageProps } from '@/hook/useBlobStorage'
import { usePerfilNutricional } from './usePerfilNutricional'

/** Registro de blob_storage → lo que muestra DragAndDropAll */
const aGuardado = (blob: BlobStorageProps): ArchivoGuardado => ({
  id: blob.id,
  nombre: nombreOriginal(blob.name_image, blob.extension),
  extension: blob.extension,
  tamano: Number(blob.size) || 0,
  url: getBlobStorageUrl(blob),
})

/**
 * Archivo del plan nutricional de la fecha elegida, en Azure Blob Storage (contenedor de archivos de las personas).
 * Se agrupa por perfil_nutricional.uidfile_alimentacion (lo crea el back con la fecha); solo hay uno vigente:
 * al subir otro, el anterior se da de baja.
 */
export const useArchivoPlanNutricional = () => {
  const { registro } = usePerfilNutricional()
  const { post, getUltimoxUidLocation, delete: eliminar } = useBlobStorage()
  const uid = registro?.uidfile_alimentacion ?? null
  const [guardado, setGuardado] = useState<BlobStorageProps | null>(null)
  const [cargando, setCargando] = useState(false)
  /** Archivo que se está subiendo (se muestra mientras tanto) */
  const [subiendo, setSubiendo] = useState<File | null>(null)

  // Archivo vigente de la fecha elegida (se ignora la respuesta de otra fecha)
  useEffect(() => {
    setGuardado(null)
    if (!uid) return
    let vigente = true
    setCargando(true)
    getUltimoxUidLocation(uid)
      .then((blob) => vigente && setGuardado(blob))
      .catch(() => vigente && alertaError())
      .finally(() => vigente && setCargando(false))
    return () => { vigente = false }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid])

  /** Sube el archivo y, si había otro, lo da de baja */
  const subir = async (archivo: File) => {
    if (!uid) return
    const anterior = guardado
    setSubiendo(archivo)
    try {
      setGuardado(await post({ archivo, uid_location: uid, contenedor: CONTENEDOR_ARCHIVOS }))
      if (anterior) await eliminar(anterior.id)
    } catch {
      alertaError()
    } finally {
      setSubiendo(null)
    }
  }

  /** Pide confirmación y da de baja el archivo (sigue en Azure, pero ya no se muestra) */
  const quitar = async () => {
    if (!guardado) return
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: '¿Quitar el archivo del plan nutricional?',
      text: nombreOriginal(guardado.name_image, guardado.extension),
      showCancelButton: true,
      confirmButtonText: 'Quitar',
      cancelButtonText: 'Cancelar',
    })
    if (!isConfirmed) return
    try {
      await eliminar(guardado.id)
      setGuardado(null)
    } catch {
      alertaError()
    }
  }

  return {
    /** Hay una fecha elegida */
    hayFecha: !!registro,
    /** Sin uid (fecha sin elegir o back sin actualizar) no se puede subir */
    disponible: !!uid,
    guardados: guardado ? [aGuardado(guardado)] : [],
    cargando,
    subiendo,
    subir,
    quitar,
  }
}
