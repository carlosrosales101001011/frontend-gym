import Swal from "sweetalert2"
import httpClient from "@/common/helpers/httpClient"
import { useCrudhook } from "@/hook/usecrudhook"
import { mensajeError } from "@/helpers/mensajeError"
import { useAppSelector } from "@/stores/Store"
import { useBlobStorage } from "@/hook/useBlobStorage"
import { CONTENEDOR_RECETAS, olvidarImagenReceta } from "@/pages/GestionRecetas/useImagenReceta"
import { onSetDataRecetas, type NutricionProps, type RecetaIngredienteProps, type RecetaProps } from "@/pages/GestionRecetas/store/recetaSlice"
import type { IngredienteProps } from "@/pages/GestionIngredientes/store/ingredienteSlice"

/** Texto de un paso sin su número (lo pone la lista) */
const limpiarPaso = (paso: unknown) => String(paso ?? '').replace(/^\d+\.\s*/, '').trim()

/**
 * Pasos de la preparación. En la BD se guarda como arreglo JSON: ["paso 1","paso 2",...];
 * las recetas antiguas (un paso por línea) también se leen.
 */
export const pasosDe = (preparacion?: string | string[] | null): string[] => {
  if (Array.isArray(preparacion)) return preparacion.map(limpiarPaso).filter(Boolean)
  const texto = (preparacion ?? '').trim()
  if (texto.startsWith('[')) {
    try {
      const pasos: unknown = JSON.parse(texto)
      if (Array.isArray(pasos)) return pasos.map(limpiarPaso).filter(Boolean)
    } catch { /* no es JSON: se lee como texto */ }
  }
  return texto.split('\n').map(limpiarPaso).filter(Boolean)
}

/** Pasos -> lo que se guarda en la BD: ["paso 1","paso 2",...] (null si no hay pasos) */
export const preparacionDe = (pasos: string[]) => {
  const limpios = pasos.map(limpiarPaso).filter(Boolean)
  return limpios.length ? JSON.stringify(limpios) : null
}

/**
 * Nutrición aproximada para mostrar mientras se arma la receta (la oficial la calcula el backend):
 * por cada ingrediente, (gramos / 100) × valor por 100 g; gramos = cantidad × gramos de su unidad.
 */
export const calcularNutricion = (items: RecetaIngredienteProps[], opciones: IngredienteProps[]): NutricionProps => {
  const total: NutricionProps = { kcal: 0, proteinas_g: 0, carbohidratos_g: 0, grasas_g: 0 }
  for (const item of items) {
    const ingrediente = opciones.find((o) => o.id === item.id_ingrediente)
    const unidad = ingrediente?.unidades.find((u) => u.id_unidad === item.id_unidad)
    if (!ingrediente || !unidad) continue
    const factor = (Number(item.cantidad) * Number(unidad.gramos)) / 100
    total.kcal += factor * Number(ingrediente.kcal)
    total.proteinas_g += factor * Number(ingrediente.proteinas_g)
    total.carbohidratos_g += factor * Number(ingrediente.carbohidratos_g)
    total.grasas_g += factor * Number(ingrediente.grasas_g)
  }
  return total
}

export const useRecetaStore = () => {
    const { recetas } = useAppSelector((state) => state.RECETA)
    const { post, remove, patch, searcher } = useCrudhook<RecetaProps>('/recetas', onSetDataRecetas)
    const { post: subirImagen } = useBlobStorage()

    /** Receta completa (con sus ingredientes) para editarla */
    const obtenerReceta = async (id: number, signal?: AbortSignal): Promise<RecetaProps | null> => {
      try {
        const { data } = await httpClient.get(`/recetas/id/${id}`, { signal })
        return data
      } catch (error) {
        if (!signal?.aborted) console.log(error)
        return null
      }
    }

    /** Ingredientes activos con sus unidades y nutrición, para elegirlos en la receta */
    const obtenerOpcionesIngredientes = async (signal?: AbortSignal): Promise<IngredienteProps[]> => {
      try {
        const { data } = await httpClient.get('/ingredientes/opciones', { signal })
        return data
      } catch (error) {
        if (!signal?.aborted) console.log(error)
        return []
      }
    }

    /**
     * Crea o edita según el id. Se envían todos los ingredientes: el backend reemplaza los anteriores
     * y calcula gramos, labels y slug. Con foto nueva, primero la sube a Azure (con el uid de la receta o uno nuevo).
     * Devuelve true si se guardó.
     */
    const guardarReceta = async (receta: RecetaProps, foto?: File | null) => {
      const { id, titulo, porciones, dificultad, ingredientes = [] } = receta
      let uid_image = receta.uid_image ?? null
      const valores = () => ({
        titulo: titulo.trim(),
        porciones: Number(porciones),
        dificultad,
        // 0 o vacío = sin registrar
        minutos_preparacion: Number(receta.minutos_preparacion) || null,
        // ["paso 1","paso 2",...]; sin pasos = sin registrar
        preparacion: preparacionDe(pasosDe(receta.preparacion)),
        ingredientes: ingredientes.map((i) => ({
          id_ingrediente: i.id_ingrediente,
          id_unidad: i.id_unidad,
          cantidad: Number(i.cantidad),
        })),
        uid_image,
      })
      try {
        if (foto) {
          uid_image = uid_image ?? crypto.randomUUID().toUpperCase()
          await subirImagen({ archivo: foto, uid_location: uid_image, contenedor: CONTENEDOR_RECETAS })
          olvidarImagenReceta(uid_image)
        }
        if (id !== 0) await patch(valores(), id)
        else await post(valores())
        return true
      } catch (e) {
        await Swal.fire({ icon: 'error', title: 'No se pudo guardar', html: mensajeError(e) })
        return false
      }
    }

    /** Pide confirmación y elimina (borrado lógico). */
    const eliminarReceta = async (id: number) => {
      const { isConfirmed } = await Swal.fire({
        icon: 'warning',
        title: '¿Eliminar?',
        text: 'Se eliminará la receta.',
        showCancelButton: true,
        confirmButtonText: 'Eliminar',
        cancelButtonText: 'Cancelar',
      })
      if (!isConfirmed) return
      try {
        await remove(id)
      } catch (e) {
        await Swal.fire({ icon: 'error', title: 'No se pudo eliminar', html: mensajeError(e) })
      }
    }

  return {
    recetas,
    searcher,
    obtenerReceta,
    obtenerOpcionesIngredientes,
    guardarReceta,
    eliminarReceta,
  }
}
