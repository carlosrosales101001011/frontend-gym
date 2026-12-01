import { useEffect, useState } from 'react'
import { getBlobStorageUrl } from '@/helpers/blobUrl'
import { useBlobStorage } from '@/hook/useBlobStorage'

/** Contenedor de Azure Blob Storage de las fotos de recetas */
export const CONTENEDOR_RECETAS = 'recetas'

/** Url de la foto vigente de cada uid ya consultado (null = no tiene): así las cards no la piden de nuevo */
const urls = new Map<string, string | null>()

/** Borra la url guardada de un uid (al subir una foto nueva) */
export const olvidarImagenReceta = (uid: string) => urls.delete(uid)

/** Url de la foto de una receta (su uid_image en blob_storage); null si no tiene o no se pudo traer */
export const useImagenReceta = (uid?: string | null) => {
  const { getUltimoxUidLocation } = useBlobStorage()
  const [url, setUrl] = useState<string | null>(() => (uid ? urls.get(uid) ?? null : null))

  useEffect(() => {
    if (!uid) {
      setUrl(null)
      return
    }
    if (urls.has(uid)) {
      setUrl(urls.get(uid) ?? null)
      return
    }
    let cancelado = false
    getUltimoxUidLocation(uid)
      .then((imagen) => getBlobStorageUrl(imagen) ?? null)
      .catch(() => null)
      .then((nueva) => {
        urls.set(uid, nueva)
        if (!cancelado) setUrl(nueva)
      })
    return () => {
      cancelado = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid])

  return url
}
