import type { CSSProperties } from 'react'
import { mostrarAlerta } from '@/components/Alerta/alertas'
import { normalizeText } from '@/helpers/strings'
import type { EstadoCuestionario } from './fakeCuestionarios'

/** Cómo se ve cada estado: nombre y tono del badge (fondo pastel, punto y letras del color fuerte) */
export const ESTADO_CUESTIONARIO: Record<EstadoCuestionario, { label: string, plural: string, tono: 'success' | 'danger' }> = {
  publicado: { label: 'Publicado', plural: 'Publicados', tono: 'success' },
  no_publicado: { label: 'No publicado', plural: 'No publicados', tono: 'danger' },
}

/** Botón blanco con sombra arriba y abajo (acciones de los cuestionarios); el texto sigue el color del botón */
export const BOTON_BLANCO = {
  variant: 'light',
  className: 'flex-fill bg-white border-0 rounded-3 text-dark',
  style: { padding: '6px 10px', '--cr-color': 'currentColor', boxShadow: '0 -2px 4px rgba(0, 0, 0, 0.06), 0 2px 4px rgba(0, 0, 0, 0.12)' } as CSSProperties,
} as const

/** Nombre a slug para el link: "Calidad de sueño" → "calidad-de-sueno" */
export const slugDe = (nombre: string) => normalizeText(nombre).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/** Link sin el protocolo, más corto para leer */
export const linkCorto = (link: string) => link.replace(/^https?:\/\//, '')

/** Copia el link al portapapeles y avisa */
export const copiarLink = async (link: string) => {
  try {
    await navigator.clipboard.writeText(link)
    mostrarAlerta({ variante: 'success', concepto: 'Link copiado' })
  } catch {
    mostrarAlerta({ variante: 'error', concepto: 'No se pudo copiar el link' })
  }
}

/** Abre el link público del cuestionario en otra pestaña */
export const abrirLink = (link: string) => window.open(link, '_blank', 'noopener,noreferrer')
