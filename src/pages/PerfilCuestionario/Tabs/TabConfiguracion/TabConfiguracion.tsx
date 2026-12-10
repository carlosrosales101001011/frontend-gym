import type { ReactNode } from 'react'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { formatDate } from '@/helpers/FormatDate'
import { BadgeEstadoCuestionario } from '@/pages/GestionCuestionarios/BadgeEstadoCuestionario'
import { copiarLink, linkCorto } from '@/pages/GestionCuestionarios/cuestionarioUi'
import type { PerfilCuestionarioProps } from '../../data/fakePerfilCuestionario'

const fechaLarga = (fecha: string) => formatDate(fecha, 'yyyy-mm-dd', 'dd [de] MMMM [del] yyyy')

/** Fila de la configuración: nombre a la izquierda, valor a la derecha */
const Fila = ({ label, ayuda, children }: { label: string, ayuda?: string, children: ReactNode }) => (
  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 py-3 border-bottom">
    <div>
      <div className="fw-semibold">{label}</div>
      {ayuda && <div className="small text-muted">{ayuda}</div>}
    </div>
    <div className="text-end">{children}</div>
  </div>
)

const SiNo = ({ valor }: { valor: boolean }) => <span className={valor ? 'fw-semibold' : 'text-muted'}>{valor ? 'Sí' : 'No'}</span>

/** Configuración del cuestionario (solo lectura por ahora) */
export const TabConfiguracion = ({ perfil: { estado, link, fecha, ultima_actualizacion, fecha_cierre, anonimo, una_respuesta_por_persona } }: { perfil: PerfilCuestionarioProps }) => {
  const sinPublicar = estado === 'no_publicado'
  return (
    <Card1 radio={15}>
      <Card1.Body className="px-4 pt-2 pb-3">
        <Fila label="Estado" ayuda="Publicado recibe respuestas por su link; no publicado, no">
          <BadgeEstadoCuestionario estado={estado} />
        </Fila>
        <Fila label="Link público">
          {sinPublicar ? <span className="text-muted">Sin publicar</span> : (
            <span className="d-inline-flex align-items-center">
              <span className="small bg-body-tertiary rounded-pill px-3 py-1">{linkCorto(link)}</span>
              <ButtonCR title="Copiar link" aria-label="Copiar link" variant="link" icon={<IconCR name="copy" size={16} />} onClick={() => copiarLink(link)} />
            </span>
          )}
        </Fila>
        <Fila label="Creado">{fechaLarga(fecha)}</Fila>
        <Fila label="Última actualización">{fechaLarga(ultima_actualizacion)}</Fila>
        <Fila label="Cierre" ayuda="Desde esa fecha ya no recibe respuestas">
          {fecha_cierre ? fechaLarga(fecha_cierre) : <span className="text-muted">Sin fecha de cierre</span>}
        </Fila>
        <Fila label="Respuestas anónimas" ayuda="No se guarda quién contestó"><SiNo valor={anonimo} /></Fila>
        <Fila label="Una respuesta por persona"><SiNo valor={una_respuesta_por_persona} /></Fila>
        <div className="small text-muted pt-3">Solo lectura: la configuración se podrá editar cuando se registren cuestionarios.</div>
      </Card1.Body>
    </Card1>
  )
}
