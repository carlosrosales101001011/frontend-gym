import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { Col, Row } from 'react-bootstrap'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { Card1 } from '@/components/Cards/Card1/Card1'
import IconCR, { NOMBRES_ICONOS, type IconName } from '@/components/Icons/IconCR'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import ModalCR from '@/components/Modal/ModalCR'
import { InputCR } from '@/components/TextFields/InputCR'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import InputSwitchCR from '@/components/TextFields/InputSwitchCR'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import { colorPorTexto } from '@/helpers/colorPorTexto'
import { useTiposNotificaciones, type TipoNotificacionProps } from './hook/useTiposNotificaciones'
import { ModalReglas } from './components/ModalReglas'

const TIPO_NUEVO: TipoNotificacionProps = { id: 0, codigo: '', nombre: '', categoria: null, prioridad_default: null, icono: null, is_active: true }

/** Opciones del select: los nombres de IconCR (value = posición + 1); 0 = sin ícono */
const OPCIONES_ICONO = [{ value: 0, label: 'Sin ícono' }, ...NOMBRES_ICONOS.map((nombre, i) => ({ value: i + 1, label: nombre }))]

/** El ícono guardado si existe en IconCR; si no, la campana */
const iconoDe = (icono: string | null): IconName => NOMBRES_ICONOS.find((nombre) => nombre === icono) ?? 'notificaciones'

type CardTipoProps = {
  tipo: TipoNotificacionProps
  onEditar: () => void
  onEliminar: () => void
  onCambiarActivo: (activo: boolean) => void
  onReglas: () => void
}

/** Un tipo de notificación: ícono, nombre, código, categoría y prioridad; abajo activo, editar y eliminar */
const CardTipo = ({ tipo: { id, codigo, nombre, categoria, prioridad_default, icono, is_active }, onEditar, onEliminar, onCambiarActivo, onReglas }: CardTipoProps) => {
  const acento = colorPorTexto(nombre)
  return (
    <Card1 className={`h-100 ${is_active ? '' : 'opacity-75'}`} radio={15}>
      <Card1.Body className="p-3 d-flex flex-column gap-3">
        <div className="d-flex align-items-start gap-3 min-w-0">
          <span className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 44, height: 44, background: acento.bg, '--cr-color': acento.fg } as CSSProperties}>
            <IconCR name={iconoDe(icono)} size={20} />
          </span>
          <div className="min-w-0 flex-grow-1">
            <div className="fw-semibold fs-6 text-truncate" title={nombre}>{nombre}</div>
            <div className="small text-muted text-truncate mt-1" title={codigo}>{codigo}</div>
          </div>
          <span className="small text-muted flex-shrink-0">#{id}</span>
        </div>
        {(categoria || prioridad_default) && (
          <div className="d-flex flex-wrap gap-2">
            {categoria && <BadgeCR label={categoria} pastel="primary" />}
            {prioridad_default && <BadgeCR label={`Prioridad: ${prioridad_default}`} pastel="secondary" />}
          </div>
        )}
        {/* Aviso importante: a quién llega la notificación */}
        <div className="small fw-semibold d-flex align-items-center gap-2 rounded-3 px-2 py-1 bg-warning-subtle text-warning-emphasis">
          <IconCR name="globoExclamacion" size={18} className="text-warning-emphasis flex-shrink-0" />
          Solo para colaboradores activos
        </div>
        <div className="d-flex align-items-center border-top pt-2 mt-auto">
          <InputSwitchCR key={`${id}-${is_active}`} name={`activo-${id}`} label={is_active ? 'Activo' : 'Inactivo'} defaultValue={is_active}
            wrapperClassName="mb-0 me-auto" onChange={(e) => onCambiarActivo(e.target.checked)} />
          <ButtonCR label="Reglas" variant="light" icon={<IconCR name="settings" size={14} />} onClick={onReglas} />
          <ButtonCR label="Editar" variant="primary" icon={<IconCR name="edit" size={14} />} onClick={onEditar} />
          <ButtonCR label="Eliminar" variant="danger" icon={<IconCR name="trash" size={14} />} onClick={onEliminar} />
        </div>
      </Card1.Body>
    </Card1>
  )
}

/** Tipos de notificaciones en cards: CRUD de la tabla notification_tipo */
export const App = () => {
  const { tipos, cargando, guardando, error, obtenerTipos, guardarTipo, cambiarActivo, eliminarTipo } = useTiposNotificaciones()
  /** Tipo del modal (id 0 = nuevo); null = cerrado */
  const [tipo, setTipo] = useState<TipoNotificacionProps | null>(null)
  /** Tipo cuyas reglas se ven en el modal; null = cerrado */
  const [tipoReglas, setTipoReglas] = useState<TipoNotificacionProps | null>(null)

  useEffect(() => {
    obtenerTipos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const cerrar = () => setTipo(null)

  const onGuardar = async (e: FormEvent) => {
    e.preventDefault()
    if (tipo && await guardarTipo(tipo)) cerrar()
  }

  return (
    <div>
      <PageBreadCumb title="Tipos de notificaciones" />
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div className="fw-semibold">{tipos.length} tipos de notificaciones</div>
        <ButtonCR label="Agregar Nuevo" onClick={() => setTipo(TIPO_NUEVO)} icon={<IconCR name="plus" size={14} />} />
      </div>
      <div className="position-relative" style={{ minHeight: 120 }}>
        <LoadingOverlay show={cargando} interno texto="Cargando tipos" />
        {error && <p className="small text-danger text-center mb-0">No se pudieron cargar los tipos de notificaciones.</p>}
        {!error && !cargando && tipos.length === 0 && <p className="text-center text-muted mt-4">No hay tipos de notificaciones.</p>}
        {!error && (
          <Row className="g-3">
            {tipos.map((t) => (
              <Col key={t.id} xs={12} md={6} xl={4}>
                <CardTipo tipo={t} onEditar={() => setTipo(t)} onEliminar={() => eliminarTipo(t)} onCambiarActivo={(activo) => cambiarActivo(t, activo)} onReglas={() => setTipoReglas(t)} />
              </Col>
            ))}
          </Row>
        )}
      </div>
      {tipoReglas && <ModalReglas tipo={tipoReglas} onHide={() => setTipoReglas(null)} />}
      {tipo && (
        <ModalCR show onHide={cerrar} size="sm" position="center">
          <ModalCR.Header>
            <ModalCR.Title>{tipo.id ? `Editar tipo #${tipo.id}` : 'Agregar tipo de notificacion'}</ModalCR.Title>
          </ModalCR.Header>
          <ModalCR.Body>
            <form onSubmit={onGuardar}>
              <InputCR label="Código" name="codigo" required maxLength={50} value={tipo.codigo} onChange={(e) => setTipo({ ...tipo, codigo: e.target.value })} />
              <InputCR label="Nombre de la notificación" name="nombre" required maxLength={150} value={tipo.nombre} onChange={(e) => setTipo({ ...tipo, nombre: e.target.value })} />
              <InputCR label="Categoría" name="categoria" maxLength={100} value={tipo.categoria ?? ''} onChange={(e) => setTipo({ ...tipo, categoria: e.target.value })} />
              <InputCR label="Prioridad por defecto" name="prioridad_default" maxLength={20} value={tipo.prioridad_default ?? ''}
                onChange={(e) => setTipo({ ...tipo, prioridad_default: e.target.value })} />
              <InputSelectCR label="Ícono" options={OPCIONES_ICONO}
                defaultValue={String(NOMBRES_ICONOS.findIndex((nombre) => nombre === tipo.icono) + 1)}
                onChange={(e) => setTipo({ ...tipo, icono: NOMBRES_ICONOS[Number(e.target.value) - 1] ?? null })} />
              <InputSwitchCR name="is_active" label={tipo.is_active ? 'Activo' : 'Inactivo'} defaultValue={tipo.is_active} wrapperClassName="m-2"
                onChange={(e) => setTipo({ ...tipo, is_active: e.target.checked })} />
              <div className="d-flex align-items-center mt-3">
                <ButtonCR type="submit" label={guardando ? 'Guardando...' : 'Guardar'} disabled={guardando || !tipo.codigo.trim() || !tipo.nombre.trim()} />
                <ButtonCR label="Cancelar" variant="link" onClick={cerrar} disabled={guardando} />
              </div>
            </form>
          </ModalCR.Body>
        </ModalCR>
      )}
    </div>
  )
}
