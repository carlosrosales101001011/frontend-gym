import { useState } from 'react'
import httpClient from '@/common/helpers/httpClient'

/** Fila de catalogo_entidades: las propiedades se usan como variables del mensaje ([@propiedad]) */
export type CatalogoEntidadProps = {
  id: number
  categoria: string
  propiedad: string
  descripcion: string | null
}

export const useCatalogoEntidades = () => {
  const [catalogo, setCatalogo] = useState<CatalogoEntidadProps[]>([])
  const [cargando, setCargando] = useState(false)

  const obtenerCatalogo = async () => {
    setCargando(true)
    try {
      const { data } = await httpClient.get('/catalogo-entidades')
      setCatalogo(data as CatalogoEntidadProps[])
    } catch {
      setCatalogo([])
    } finally {
      setCargando(false)
    }
  }

  return { catalogo, cargando, obtenerCatalogo }
}
