import { Card1 } from '@/components/Cards/Card1/Card1'
import IconCR from '@/components/Icons/IconCR'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { DIAS_HISTORIAL, historialDe } from './logicaRecordatorios'
import { LABEL_REPETICION, fechaHora } from './recordatorioUi'
import { useRecordatoriosStore } from './useRecordatoriosStore'
import { useCargarRecordatorios } from './hook/useRecordatorios'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'

/** Sección "Historial": las veces que te recordó algo, del aviso más reciente al más antiguo */
const HistorialRecordatorios = () => {
  const cargando = useCargarRecordatorios()
  const avisos = historialDe(useRecordatoriosStore((s) => s.lista))
  return (
    <div>
      <PageBreadCumb title="Historial de recordatorios" />
      <LoadingOverlay texto="Cargando recordatorios" show={cargando} />
      <p className="small text-muted">Lo que te recordó en los últimos {DIAS_HISTORIAL} días.</p>
      <Card1 radio={15}>
        <Card1.Body className="p-4">
          {avisos.length === 0 && <p className="text-center text-muted mb-0">Todavía no te ha recordado nada.</p>}
          {avisos.map(({ id, recordatorio: { titulo, nota, repeticion }, fecha }) => (
            <div key={id} className="d-flex align-items-center gap-3 border-bottom py-3">
              <IconCR name="notificaciones" size={18} />
              <div className="min-w-0">
                <div>Te recordó <span className="fw-semibold">{titulo}</span></div>
                {nota && <div className="small text-muted">{nota}</div>}
                <div className="small text-muted">{fechaHora(fecha)} · {LABEL_REPETICION[repeticion]}</div>
              </div>
            </div>
          ))}
        </Card1.Body>
      </Card1>
    </div>
  )
}

export default HistorialRecordatorios
