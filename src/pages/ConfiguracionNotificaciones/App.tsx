import { useEffect, useState, type CSSProperties } from 'react'
import { Col, Row } from 'react-bootstrap'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import { Card1 } from '@/components/Cards/Card1/Card1'
import IconCR, { NOMBRES_ICONOS, type IconName } from '@/components/Icons/IconCR'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import { InputCR } from '@/components/TextFields/InputCR'
import { colorPorTexto } from '@/helpers/colorPorTexto'
import { formatDate } from '@/helpers/FormatDate'
import { normalizeText } from '@/helpers/strings'
import { useTiposNotificaciones, type TipoNotificacionProps } from '@/pages/GestionTiposNotificaciones/hook/useTiposNotificaciones'
import { useNotificaciones, type NotificacionProps } from './hook/useNotificaciones'
import { ModalNotificacion } from './components/ModalNotificacion'
import { MensajeConVariables } from './components/MensajeConVariables'
import { ModalDestinatarios } from './components/ModalDestinatarios'

const NOTIFICACION_NUEVA: NotificacionProps = {
  id: 0, id_tipo_notification: 0, id_regla: null, titulo: '', mensaje: null, prioridad: null, referencia_tipo: null, id_referencia: null, fecha_programada: null,
}

/** El ícono del tipo si existe en IconCR; si no, la campana */
const iconoDe = (icono: string | null | undefined): IconName => NOMBRES_ICONOS.find((nombre) => nombre === icono) ?? 'notificaciones'

type CardNotificacionProps = {
  notificacion: NotificacionProps
  tipo: TipoNotificacionProps | undefined
  onEditar: () => void
  onEliminar: () => void
  onDestinatarios: () => void
}

/** Una notificación: ícono y nombre de su tipo, título y mensaje; abajo prioridad, origen, referencia y fecha */
const CardNotificacion = ({ notificacion: n, tipo, onEditar, onEliminar, onDestinatarios }: CardNotificacionProps) => {
  const nombreTipo = tipo?.nombre ?? `Tipo #${n.id_tipo_notification}`
  const acento = colorPorTexto(nombreTipo)
  return (
    <Card1 className="h-100" radio={15}>
      <Card1.Body className="p-3 d-flex flex-column gap-3">
        <div className="d-flex align-items-start gap-3 min-w-0">
          <span className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 44, height: 44, background: acento.bg, '--cr-color': acento.fg } as CSSProperties}>
            <IconCR name={iconoDe(tipo?.icono)} size={20} />
          </span>
          <div className="min-w-0 flex-grow-1">
            <div className="small text-muted text-truncate" title={nombreTipo}>{nombreTipo}</div>
            <div className="fw-semibold fs-6 text-truncate" title={n.titulo}>{n.titulo}</div>
          </div>
          <span className="small text-muted flex-shrink-0">#{n.id}</span>
        </div>
        {n.mensaje
          // Respeta espacios y saltos de línea; las variables [@propiedad] van en azul
          ? <MensajeConVariables mensaje={n.mensaje} className="small mb-0" title={n.mensaje}
            style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }} />
          : <p className="small text-muted fst-italic mb-0">Sin mensaje</p>}
        <div className="d-flex flex-wrap gap-2">
          {n.prioridad && <BadgeCR label={`Prioridad: ${n.prioridad}`} pastel="secondary" />}
          <BadgeCR label={n.id_regla ? `Regla #${n.id_regla}` : 'Manual'} pastel="primary" />
          {n.referencia_tipo && <BadgeCR label={`${n.referencia_tipo}${n.id_referencia ? ` #${n.id_referencia}` : ''}`} pastel="warning" />}
        </div>
        <div className="d-flex align-items-center border-top pt-2 mt-auto">
          <span className="small text-muted d-inline-flex align-items-center gap-1 me-auto">
            <IconCR name="calendar" size={14} />
            {n.fecha_programada ? formatDate(new Date(n.fecha_programada), 'yyyy-mm-dd', 'dd/mm/yyyy hh:mm') : 'Sin programar'}
          </span>
          <ButtonCR label="Destinatarios" title="A quiénes les llega" variant="link" className="m-0" icon={<IconCR name="users" size={14} />} onClick={onDestinatarios} />
          <ButtonCR title="Editar" aria-label={`Editar ${n.titulo}`} variant="link" className="m-0" icon={<IconCR name="edit" size={16} />} onClick={onEditar} />
          <ButtonCR title="Eliminar" aria-label={`Eliminar ${n.titulo}`} variant="link" className="m-0 text-danger"
            icon={<IconCR name="trash" size={16} className="text-danger" />} onClick={onEliminar} />
        </div>
      </Card1.Body>
    </Card1>
  )
}

/** Configuración de notificaciones: CRUD de la tabla notification (empresa del usuario logueado), en cards */
export const App = () => {
  const { notificaciones, cargando, guardando, error, obtenerNotificaciones, guardarNotificacion, eliminarNotificacion } = useNotificaciones()
  const { tipos, obtenerTipos } = useTiposNotificaciones()
  /** Notificación del modal (id 0 = nueva); null = cerrado */
  const [notificacion, setNotificacion] = useState<NotificacionProps | null>(null)
  /** Notificación cuyos destinatarios se eligen; null = cerrado */
  const [destinatariosDe, setDestinatariosDe] = useState<NotificacionProps | null>(null)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    obtenerNotificaciones()
    obtenerTipos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const tipoDe = (id: number) => tipos.find((t) => t.id === id)
  /** Busca en título, mensaje, tipo, prioridad y referencia */
  const texto = normalizeText(busqueda.trim())
  const visibles = texto
    ? notificaciones.filter((n) => normalizeText([n.titulo, n.mensaje, tipoDe(n.id_tipo_notification)?.nombre, n.prioridad, n.referencia_tipo].join(' ')).includes(texto))
    : notificaciones

  return (
    <div>
      <PageBreadCumb title="Configuración de notificaciones" />
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <div className="fw-semibold me-auto">
          {texto ? `${visibles.length} de ${notificaciones.length}` : notificaciones.length} notificaciones
        </div>
        <div style={{ width: 260 }}>
          <InputCR label="Buscar" name="buscar" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
            iconos={[{ icon: <IconCR name="search" size={14} /> }]} />
        </div>
        <ButtonCR label="Agregar Nuevo" onClick={() => setNotificacion(NOTIFICACION_NUEVA)} icon={<IconCR name="plus" size={14} />} />
      </div>
      <div className="position-relative" style={{ minHeight: 120 }}>
        <LoadingOverlay show={cargando} interno texto="Cargando notificaciones" />
        {error && <p className="small text-danger text-center mb-0">{error}</p>}
        {!error && !cargando && visibles.length === 0 && (
          <p className="text-center text-muted mt-4">{texto ? 'Ninguna notificación coincide con la búsqueda.' : 'No hay notificaciones.'}</p>
        )}
        {!error && (
          <Row className="g-3">
            {visibles.map((n) => (
              <Col key={n.id} xs={12} md={6} xl={4}>
                <CardNotificacion notificacion={n} tipo={tipoDe(n.id_tipo_notification)} onEditar={() => setNotificacion(n)} onEliminar={() => eliminarNotificacion(n)}
                  onDestinatarios={() => setDestinatariosDe(n)} />
              </Col>
            ))}
          </Row>
        )}
      </div>
      {notificacion && (
        <ModalNotificacion notificacion={notificacion} tipos={tipos} guardando={guardando}
          onGuardar={guardarNotificacion} onHide={() => setNotificacion(null)} />
      )}
      {destinatariosDe && <ModalDestinatarios notificacion={destinatariosDe} onHide={() => setDestinatariosDe(null)} />}
    </div>
  )
}
