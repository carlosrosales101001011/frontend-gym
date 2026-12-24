import { useEffect, useMemo, useState } from 'react'
import { Button, ButtonGroup } from 'react-bootstrap'
import classNames from 'classnames'
import IconCR, { NOMBRES_ICONOS, type IconName } from '@/components/Icons/IconCR'
import { NubeCR } from '@/components/NubeCR/NubeCR'
import { formatDate } from '@/helpers/FormatDate'
import { useMisNotificaciones } from '@/components/TopBar/useMisNotificaciones'
import ModalCR from '@/components/Modal/ModalCR'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import { agruparPorDia } from '@/components/TopBar/agruparPorDia'
import { useNotificacionesTiempoReal } from '@/components/TopBar/useNotificacionesTiempoReal'

/** El ícono del tipo si existe en IconCR; si no, la campana */
const iconoDe = (icono: string | null): IconName => NOMBRES_ICONOS.find((nombre) => nombre === icono) ?? 'notificaciones'

/**
 * Campanita del Topbar: al hacer click abre una nube con las notificaciones que le llegaron al usuario
 * (notification_destinatario ya pasado a notification_envio). Se refresca en vivo por socket y al abrirla.
 * Las no leídas se marcan al hacerles click o con "Marcar todas como leídas".
 */
export const Notificaciones = () => {
  // Avisa (sonido + notificación flotante) las que van llegando
  const { notificaciones, noLeidas, cargando, error, obtenerMisNotificaciones, marcarLeida } = useMisNotificaciones({ avisar: true })
  useNotificacionesTiempoReal(obtenerMisNotificaciones)

  return (
    <NubeCR
      abrirCon="click"
      titulo={
        <div className="d-flex justify-content-between align-items-center">
          <span>Notificaciones</span>
          {noLeidas > 0 && (
            <button type="button" className="btn btn-link btn-sm p-0 notificaciones__marcar" onClick={() => marcarLeida()}>
              Marcar todas como leídas
            </button>
          )}
        </div>
      }
      trigger={({ abierta, ariaProps, alternar }) => (
        <button
          type="button"
          className={classNames('topbar__icon me-2 notificaciones__campana', { 'notificaciones__campana--abierta': abierta })}
          title="Notificaciones"
          aria-label={noLeidas > 0 ? `Notificaciones (${noLeidas} sin leer)` : 'Notificaciones'}
          onClick={() => {
            // Al abrirla se trae lo último
            if (!abierta) obtenerMisNotificaciones()
            alternar()
          }}
          {...ariaProps}
        >
          <IconCR name='notificaciones' size={18} />
          {noLeidas > 0 && <span className="notificaciones__contador">{noLeidas > 99 ? '99+' : noLeidas}</span>}
        </button>
      )}
    >
      {error && notificaciones.length === 0 ? (
        <p className="small text-danger mb-0 text-center">No se pudieron cargar tus notificaciones.</p>
      ) : notificaciones.length === 0 ? (
        <p className="small opacity-75 mb-0 text-center">{cargando ? 'Cargando...' : 'No tienes notificaciones.'}</p>
      ) : (
        <ul className="notificaciones__lista">
          {notificaciones.map((n) => (
            <li key={n.id_destinatario}>
              <button
                type="button"
                className={classNames('notificaciones__item', { 'notificaciones__item--no-leida': !n.leido })}
                onClick={() => marcarLeida(n.id_destinatario)}
              >
                <span className="notificaciones__icono">
                  <IconCR name={iconoDe(n.icono)} size={16} />
                </span>
                <span className="notificaciones__texto">
                  <span className="notificaciones__titulo">{n.titulo}</span>
                  {n.mensaje && <span className="notificaciones__mensaje">{n.mensaje}</span>}
                  {n.fecha_programada && (
                    <span className="notificaciones__fecha">{formatDate(new Date(n.fecha_programada), 'yyyy-mm-dd', 'dd/mm/yyyy hh:mm')}</span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </NubeCR>
  )
}

/** Sin campanita (ej. /home, que no tiene Topbar): solo escucha el socket y avisa las que llegan */
export const VigiaNotificaciones = () => {
  const { obtenerMisNotificaciones } = useMisNotificaciones({ avisar: true })
  useNotificacionesTiempoReal(obtenerMisNotificaciones)
  return null
}

type FiltroNotificaciones = 'todas' | 'no-leidas'

const FILTROS: { value: FiltroNotificaciones, label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'no-leidas', label: 'No leídas' },
]

/** Estilos del modal: fila al pasar el mouse y punto de no leída (gris/primario: sirven en modo claro y nocturno) */
const estilosModal = `
.mis-notificaciones__item { cursor: pointer; transition: background 0.15s ease; border: none; background: transparent; width: 100%; text-align: left; color: inherit; }
.mis-notificaciones__item:hover, .mis-notificaciones__item:focus-visible { background: rgba(128, 128, 128, 0.08); outline: none; }
.mis-notificaciones__item--no-leida { background: rgba(var(--bs-primary-rgb), 0.06); }
.mis-notificaciones__punto { width: 8px; height: 8px; border-radius: 50%; background: var(--bs-primary); flex-shrink: 0; }
`

/**
 * Modal "Mis notificaciones": todas las que le llegaron al usuario, agrupadas por día, con filtro de no leídas.
 * Se monta al abrirse (ver el módulo Notificaciones del Home): así recarga cada vez.
 * Click en una no leída la marca como leída; "Marcar todas como leídas" marca el resto.
 */
export const ModalMisNotificaciones = ({ onHide }: { onHide: () => void }) => {
  const { notificaciones, noLeidas, cargando, error, obtenerMisNotificaciones, marcarLeida } = useMisNotificaciones()
  const [filtro, setFiltro] = useState<FiltroNotificaciones>('todas')

  useEffect(() => {
    obtenerMisNotificaciones()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const grupos = useMemo(() => {
    const filtradas = filtro === 'no-leidas' ? notificaciones.filter((n) => !n.leido) : notificaciones
    return agruparPorDia(filtradas, (n) => n.fecha_programada)
  }, [notificaciones, filtro])

  return (
    <ModalCR onHide={onHide} show size="md" position="center">
      <ModalCR.Header>
        <ModalCR.Title>
          Mis notificaciones
          {noLeidas > 0 && <BadgeCR label={`${noLeidas > 99 ? '99+' : noLeidas} sin leer`} pastel="primary" className="ms-2 align-middle" />}
        </ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        <style>{estilosModal}</style>
        {notificaciones.length > 0 && (
          <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
            <ButtonGroup size="sm" aria-label="Mostrar">
              {FILTROS.map((opcion) => (
                <Button
                  key={opcion.value}
                  variant={filtro === opcion.value ? 'primary' : 'outline-secondary'}
                  // El inactivo usa el texto/borde del tema (el gris de Bootstrap casi no se lee en modo nocturno)
                  style={filtro === opcion.value ? undefined : { color: 'var(--cr-color)', borderColor: 'var(--cr-border)' }}
                  onClick={() => setFiltro(opcion.value)}
                  aria-pressed={filtro === opcion.value}
                >
                  {opcion.label}
                </Button>
              ))}
            </ButtonGroup>
            {noLeidas > 0 && (
              <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={() => marcarLeida()}>
                Marcar todas como leídas
              </button>
            )}
          </div>
        )}
        <div className="position-relative scroll-mode-actual overflow-x-hidden pe-1" style={{ minHeight: 120, maxHeight: '60vh' }}>
          <LoadingOverlay show={cargando && !notificaciones.length} interno texto="Cargando notificaciones" />
          {error && !notificaciones.length && <p className="small text-danger mb-0 text-center py-4">No se pudieron cargar tus notificaciones.</p>}
          {/* Estado vacío: sin notificaciones, o ya leyó todas (filtro No leídas) */}
          {!error && !cargando && !grupos.length && (
            <div className="text-center py-4 opacity-75">
              <IconCR name="notificaciones" size={32} />
              <p className="small mb-0 mt-2">
                {notificaciones.length ? 'No tienes notificaciones sin leer.' : 'No tienes notificaciones.'}
              </p>
            </div>
          )}
          {grupos.map((grupo) => (
            <section key={grupo.dia} className="mb-3">
              <h6 className="small text-uppercase fw-bold opacity-50 mb-2">{grupo.dia}</h6>
              {grupo.items.map((n) => (
                <button
                  key={n.id_destinatario}
                  type="button"
                  className={classNames('mis-notificaciones__item d-flex gap-2 p-2 rounded-3', { 'mis-notificaciones__item--no-leida': !n.leido })}
                  title={n.leido ? undefined : 'Marcar como leída'}
                  onClick={() => marcarLeida(n.id_destinatario)}
                >
                  <span className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0 bg-body-secondary" style={{ width: 36, height: 36 }}>
                    <IconCR name={iconoDe(n.icono)} size={17} />
                  </span>
                  <span className="flex-grow-1" style={{ minWidth: 0 }}>
                    <span className="d-flex align-items-center gap-2">
                      <span className={classNames('small text-truncate', { 'fw-bold': !n.leido })}>{n.titulo}</span>
                      {n.nombre_tipo && <BadgeCR label={n.nombre_tipo} pastel="secondary" />}
                      {n.fecha_programada && (
                        <span className="small opacity-50 ms-auto text-nowrap" title={formatDate(new Date(n.fecha_programada), 'd MMMM yyyy, hh:mmam', 'd MMMM yyyy, hh:mmam')}>
                          {formatDate(new Date(n.fecha_programada), 'hh:mmam', 'hh:mmam')}
                        </span>
                      )}
                      {!n.leido && <span className="mis-notificaciones__punto" aria-label="No leída" />}
                    </span>
                    {n.mensaje && <span className="d-block small opacity-75 text-break" style={{ whiteSpace: 'pre-wrap' }}>{n.mensaje}</span>}
                  </span>
                </button>
              ))}
            </section>
          ))}
        </div>
      </ModalCR.Body>
    </ModalCR>
  )
}
