/** Tipos de archivo que acepta DragAndDropAll */
export type TypeStorage = 'images' | 'video' | 'audio' | 'pdf' | 'word' | 'excel' | 'files'

/** Lo que va en el `accept` del input por cada tipo ('files' = cualquier archivo) */
const ACCEPT: Record<TypeStorage, string> = {
  images: 'image/*',
  video: 'video/*',
  audio: 'audio/*',
  pdf: '.pdf,application/pdf',
  word: '.doc,.docx',
  excel: '.xls,.xlsx,.csv',
  files: '*',
}

/** Nombre para el usuario de cada tipo */
export const NOMBRE_TYPE_STORAGE: Record<TypeStorage, string> = {
  images: 'imágenes',
  video: 'videos',
  audio: 'audios',
  pdf: 'PDF',
  word: 'Word',
  excel: 'Excel',
  files: 'archivos',
}

/** `accept` del input para los tipos elegidos ('' si acepta cualquiera) */
export const acceptDe = (tipos: TypeStorage[]) => (tipos.includes('files') ? '' : tipos.map((t) => ACCEPT[t]).join(','))

const extension = (archivo: File) => archivo.name.split('.').pop()?.toLowerCase() ?? ''

/** Extensiones de imagen, video y audio (para archivos ya guardados, que no traen su tipo) */
const EXT_MEDIA = {
  images: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'],
  video: ['mp4', 'webm', 'mov', 'avi', 'mkv'],
  audio: ['mp3', 'wav', 'ogg', 'm4a', 'aac'],
} as const

/** Tipo por la extensión ("pdf" o ".pdf"); null si no es de ninguno */
export const tipoDeExtension = (ext: string): Exclude<TypeStorage, 'files'> | null => {
  const limpia = ext.replace(/^\./, '').toLowerCase()
  const media = (Object.keys(EXT_MEDIA) as (keyof typeof EXT_MEDIA)[]).find((tipo) => (EXT_MEDIA[tipo] as readonly string[]).includes(limpia))
  if (media) return media
  if (limpia === 'pdf') return 'pdf'
  if (['doc', 'docx'].includes(limpia)) return 'word'
  if (['xls', 'xlsx', 'csv'].includes(limpia)) return 'excel'
  return null
}

/** A qué tipo pertenece el archivo (sin 'files': ese acepta todo) */
export const tipoDeArchivo = (archivo: File): Exclude<TypeStorage, 'files'> | null => {
  if (archivo.type.startsWith('image/')) return 'images'
  if (archivo.type.startsWith('video/')) return 'video'
  if (archivo.type.startsWith('audio/')) return 'audio'
  return tipoDeExtension(extension(archivo))
}

/** Si el archivo es de alguno de los tipos elegidos */
export const archivoPermitido = (archivo: File, tipos: TypeStorage[]) => {
  if (tipos.includes('files')) return true
  const tipo = tipoDeArchivo(archivo)
  return !!tipo && tipos.includes(tipo)
}

/** Mismo archivo elegido dos veces (nombre, tamaño y fecha de modificación) */
export const mismoArchivo = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
