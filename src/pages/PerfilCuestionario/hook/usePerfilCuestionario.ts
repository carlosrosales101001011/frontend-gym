import { useMemo } from 'react'
import { useCuestionariosStore } from '@/pages/GestionCuestionarios/useCuestionariosStore'
import { fakePerfilCuestionario } from '../data/fakePerfilCuestionario'

/**
 * Perfil del cuestionario y sus cifras. Por ahora sale de los datos de ejemplo:
 * cuando exista el backend, aquí va la llamada (httpClient) y el resto de la pantalla no cambia.
 */
export const usePerfilCuestionario = (id: number) => {
  // Se busca en la lista de la gestión: así aparecen también los recién agregados
  const lista = useCuestionariosStore((estado) => estado.lista)
  const perfil = useMemo(() => fakePerfilCuestionario(id, lista), [id, lista])

  const cifras = useMemo(() => {
    if (!perfil) return null
    const { preguntas, participantes, preguntas_contestadas } = perfil
    const posibles = preguntas.length * participantes.length
    return {
      /** % de preguntas contestadas sobre todas las que se podían contestar */
      avance: posibles ? Math.round((preguntas_contestadas / posibles) * 100) : 0,
      /** Participantes que contestaron todo */
      completos: participantes.filter((p) => p.respuestas.every((r) => r !== null)).length,
      /** Cuántos contestaron cada pregunta (mismo orden que preguntas) */
      respondidasPorPregunta: preguntas.map((_, i) => participantes.filter((p) => p.respuestas[i] !== null).length),
      /** Participantes por día (yyyy-MM-dd), en orden */
      porDia: Object.entries(
        participantes.reduce<Record<string, number>>((acc, { fecha }) => {
          const dia = fecha.slice(0, 10)
          return { ...acc, [dia]: (acc[dia] ?? 0) + 1 }
        }, {}),
      ).sort(([a], [b]) => a.localeCompare(b)),
    }
  }, [perfil])

  return { perfil, cifras }
}

/** Cifras del perfil (avance, completos, respondidas por pregunta y participantes por día) */
export type CifrasCuestionario = NonNullable<ReturnType<typeof usePerfilCuestionario>['cifras']>
