import ModalCR from '@/components/Modal/ModalCR'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import IconCR from '@/components/Icons/IconCR'
import { agruparPorDia } from '@/components/TopBar/agruparPorDia'
import { formatDate } from '@/helpers/FormatDate'
import { getInitials } from '@/helpers/strings'
import { colorPorTexto } from '@/helpers/colorPorTexto'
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
            <section key={dia} className="mb-4">
              {/* Día con una línea que separa los grupos */}
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="small fw-semibold text-uppercase text-muted flex-shrink-0" style={{ letterSpacing: '.04em' }}>{dia}</span>
                <span className="flex-grow-1 border-top opacity-50" />
              </div>
              {items.map(({ id, titulo, contenido, autor, area, fecha, importante }) => {
                // El área le da color al avatar y a su etiqueta: cada área se reconoce de un vistazo
                const acento = colorPorTexto(area)
                return (
                  <article
                    key={id}
                    className="card-mode-actual rounded-3 p-3 mb-2"
                    // Importantes: franja roja a la izquierda y un tinte rojo suave (sombra interior: card-mode-actual fija el borde con !important)
                    style={importante ? { boxShadow: 'inset 4px 0 0 var(--bs-danger)', backgroundImage: 'linear-gradient(rgba(var(--bs-danger-rgb), .025), rgba(var(--bs-danger-rgb), .025))' } : undefined}
                  >
                    {/* Quién lo publica, desde qué área y a qué hora */}
                    <header className="d-flex align-items-center gap-2 mb-2">
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-circle fw-bold flex-shrink-0"
                        style={{ width: 36, height: 36, fontSize: 13, backgroundColor: acento.bg, color: acento.fg }}
                        aria-hidden
                      >
                        {getInitials(autor)}
                      </span>
                      <div className="flex-grow-1" style={{ minWidth: 0, lineHeight: 1.3 }}>
                        <div className="fw-semibold text-truncate" style={{ fontSize: 13 }}>{autor}</div>
                        <div className="d-flex align-items-center gap-1 text-muted" style={{ fontSize: 12 }}>
                          <span className="rounded-pill px-2 fw-semibold" style={{ fontSize: 11, backgroundColor: acento.bg, color: acento.fg }}>{area}</span>
                          <span>· {formatDate(new Date(fecha), 'hh:mm', 'hh:mmam')}</span>
                        </div>
                      </div>
                      {importante && <BadgeCR label="Importante" icon={<span className="d-inline-flex" style={{ '--cr-color': 'var(--bs-danger)' } as React.CSSProperties}><IconCR name="warning" size={12} className="" /></span>} pastel="danger" textoFuerte className="flex-shrink-0" />}
                    </header>
                    <h3 className="fw-bold mb-1" style={{ fontSize: 15 }}>{titulo}</h3>
                    <p className="mb-0 opacity-75" style={{ fontSize: 13, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{contenido}</p>
                  </article>
                )
              })}
            </section>
          ))}
        </div>
      </ModalCR.Body>
    </ModalCR>
  )
}
