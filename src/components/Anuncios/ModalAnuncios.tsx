import ModalCR from '@/components/Modal/ModalCR'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import { PersonaConAvatar } from '@/components/Avatar/PersonaConAvatar'
import { agruparPorDia } from '@/components/TopBar/agruparPorDia'
import { formatDate } from '@/helpers/FormatDate'
import { FAKE_ANUNCIOS } from './fakeAnuncios'

/** Módulo "Anuncios": los anuncios de la empresa agrupados por día, del más reciente al más antiguo. Solo lectura (datos de ejemplo) */
export const ModalAnuncios = ({ onHide }: { onHide: () => void }) => {
  const grupos = agruparPorDia(FAKE_ANUNCIOS, (a) => a.fecha)
  const importantes = FAKE_ANUNCIOS.filter((a) => a.importante).length

  return (
    <ModalCR onHide={onHide} show size="lg" position="center">
      <ModalCR.Header>
        <ModalCR.Title>
          Anuncios
          {importantes > 0 && <BadgeCR label={`${importantes} importantes`} pastel="danger" textoFuerte className="ms-2 align-middle" />}
        </ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        <div className="scroll-mode-actual overflow-x-hidden pe-1" style={{ maxHeight: '70vh' }}>
          {FAKE_ANUNCIOS.length === 0 && <p className="text-center text-muted my-4">No hay anuncios por ahora.</p>}
          {grupos.map(({ dia, items }) => (
            <section key={dia} className="mb-3">
              <div className="small fw-semibold text-uppercase text-muted mb-2">{dia}</div>
              {items.map(({ id, titulo, contenido, autor, area, fecha, importante }) => (
                <article
                  key={id}
                  className="card-mode-actual rounded p-3 mb-2"
                  // Los importantes llevan una franja roja a la izquierda (sombra interior: card-mode-actual fija el borde con !important)
                  style={importante ? { boxShadow: 'inset 4px 0 0 var(--bs-danger)' } : undefined}
                >
                  <div className="d-flex align-items-start justify-content-between gap-2">
                    <h3 className="fs-6 fw-semibold mb-1">{titulo}</h3>
                    {importante && <BadgeCR label="Importante" pastel="danger" textoFuerte className="flex-shrink-0" />}
                  </div>
                  <p className="mb-2" style={{ whiteSpace: 'pre-wrap' }}>{contenido}</p>
                  <div className="d-flex flex-wrap align-items-center gap-2 small text-muted">
                    <PersonaConAvatar nombre={<span className="fw-semibold">{autor}</span>} tamano={24} />
                    <span>· {area} · {formatDate(new Date(fecha), 'hh:mm', 'hh:mmam')}</span>
                  </div>
                </article>
              ))}
            </section>
          ))}
        </div>
      </ModalCR.Body>
    </ModalCR>
  )
}
