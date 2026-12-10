import { useSearchParams } from 'react-router-dom'
import { TabsCR } from '@/components/Tabs/TabsCR'
import { TabCR } from '@/components/Tabs/TabCR'
import type { PerfilCuestionarioProps } from '../data/fakePerfilCuestionario'
import type { CifrasCuestionario } from '../hook/usePerfilCuestionario'
import type { EditorPreguntas } from '../hook/useEditorPreguntas'
import { TabResumen } from '../Tabs/TabResumen/TabResumen'
import { TabPreguntas } from '../Tabs/TabPreguntas/TabPreguntas'
import { TabRespuestas } from '../Tabs/TabRespuestas/TabRespuestas'
import { TabConfiguracion } from '../Tabs/TabConfiguracion/TabConfiguracion'

type InfoTabCuestionarioProps = {
  perfil: PerfilCuestionarioProps
  cifras: CifrasCuestionario
  /** Las preguntas editadas (y sus enlaces) se conservan al cambiar de pestaña */
  editor: EditorPreguntas
}

/** Pestañas del perfil en píldoras; la elegida queda en la URL (?view-tab=) como en los otros perfiles */
export const InfoTabCuestionario = ({ perfil, cifras, editor }: InfoTabCuestionarioProps) => {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('view-tab') || 'resumen'

  const onSelect = (key: string) => setSearchParams((prev) => {
    prev.set('view-tab', key)
    return prev
  })

  return (
    <TabsCR variant="pildora" activeKey={activeTab} onSelect={onSelect} mountOnEnter classNameLista="mb-3 d-flex flex-row flex-wrap gap-1">
      <TabCR eventKey="resumen" title="Resumen">
        <TabResumen perfil={perfil} cifras={cifras} />
      </TabCR>
      <TabCR eventKey="preguntas" title={`Preguntas (${editor.preguntas.length})`}>
        <TabPreguntas perfil={perfil} respondidasPorPregunta={cifras.respondidasPorPregunta} editor={editor} />
      </TabCR>
      <TabCR eventKey="respuestas" title={`Respuestas (${perfil.participantes.length})`}>
        <TabRespuestas perfil={perfil} preguntasEditadas={editor.preguntas} />
      </TabCR>
      <TabCR eventKey="configuracion" title="Configuración">
        <TabConfiguracion perfil={perfil} />
      </TabCR>
    </TabsCR>
  )
}
