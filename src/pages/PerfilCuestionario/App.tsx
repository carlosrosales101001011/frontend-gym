import { useParams } from 'react-router-dom'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { usePerfilCuestionario } from './hook/usePerfilCuestionario'
import { useEditorPreguntas } from './hook/useEditorPreguntas'
import { CabeceraCuestionario } from './components/CabeceraCuestionario'
import { InfoTabCuestionario } from './components/InfoTabCuestionario'

/** Perfil de un cuestionario: cabecera y pestañas (resumen, preguntas, respuestas y configuración) */
export const App = () => {
  const { id } = useParams<{ id: string }>()
  const { perfil, cifras } = usePerfilCuestionario(Number(id))
  // Las preguntas editadas (y sus enlaces): las ven las pestañas y la vista previa de la cabecera
  const editor = useEditorPreguntas(perfil?.preguntas ?? [])

  if (!perfil || !cifras) {
    return (
      <>
        <PageBreadCumb title="Gestión de cuestionarios" />
        <p className="text-center text-muted mt-5">No se encontró el cuestionario.</p>
      </>
    )
  }

  return (
    <>
      <PageBreadCumb title={`Gestión de cuestionarios > ${perfil.nombre}`} />
      <div className="view-h-100 overflow-auto p-3">
        <CabeceraCuestionario perfil={perfil} preguntas={editor.preguntas} />
        <InfoTabCuestionario perfil={perfil} cifras={cifras} editor={editor} />
      </div>
    </>
  )
}
