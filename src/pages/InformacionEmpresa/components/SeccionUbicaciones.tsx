import { useState, type FormEvent } from 'react'
import { Col, Row } from 'react-bootstrap'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { Card1 } from '@/components/Cards/Card1/Card1'
import IconCR, { type IconName } from '@/components/Icons/IconCR'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import ModalCR from '@/components/Modal/ModalCR'
import { InputCR } from '@/components/TextFields/InputCR'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import InputSwitchCR from '@/components/TextFields/InputSwitchCR'
import { normalizeText } from '@/helpers/strings'
import type { OpcionesSelect } from '@/types/props'
import type { UbicacionEmpresaProps } from '../hook/useUbicacionesEmpresa'

type SeccionUbicacionesProps = {
  /** Prefijo único de la sección (para los nombres de sus campos) */
  id: string
  icono: IconName
  /** Título de la sección (ej. "Almacenes") */
  titulo: string
  /** Un registro en minúscula (ej. "almacén"), para botones y mensajes */
  singular: string
  /** Concuerda los textos en femenino (ej. "sucursal": "activas", "Nueva") */
  femenino?: boolean
  lista: UbicacionEmpresaProps[]
  cargando: boolean
  error: boolean
  guardando: boolean
  /** false mientras no cargan los estados de la terminología: no se puede guardar ni activar */
  listo: boolean
  /** Tipos (terminología) para el select */
  opcionesTipo: OpcionesSelect[]
  /** Solo almacenes: sucursales para el select (pertenece a una) */
  opcionesSucursal?: OpcionesSelect[]
  onGuardar: (ubicacion: UbicacionEmpresaProps) => Promise<boolean>
  onEliminar: (ubicacion: UbicacionEmpresaProps) => void
  onCambiarEstado: (ubicacion: UbicacionEmpresaProps, activo: boolean) => void
  onCambiarPrincipal: (ubicacion: UbicacionEmpresaProps, principal: boolean) => void
}

type Filtro = 'todos' | 'activos' | 'inactivos'

const NUEVO: UbicacionEmpresaProps = {
  id: 0, codigo: '', nombre: '', direccion: '', id_tipo: 0, label_tipo: '', id_estado: 0, activo: true, principal: false, id_sucursal: 0, label_sucursal: '',
}

type CardUbicacionProps = {
  ubicacion: UbicacionEmpresaProps
  icono: IconName
  /** Terminación del género: 'o' o 'a' (Activo / Activa) */
  a: string
  listo: boolean
  onEditar: () => void
  onEliminar: () => void
  onCambiarEstado: (activo: boolean) => void
  onCambiarPrincipal: (principal: boolean) => void
}

/** Un almacén o sucursal: nombre, código y estado arriba; tipo, sucursal y dirección al medio; switches y acciones abajo */
const CardUbicacion = ({ ubicacion: { id, codigo, nombre, direccion, label_tipo, label_sucursal, activo, principal }, icono, a, listo, onEditar, onEliminar, onCambiarEstado, onCambiarPrincipal }: CardUbicacionProps) => (
  <Card1 className="h-100" radio={14} seleccionado={principal}>
    <Card1.Body className="p-3 d-flex flex-column gap-3">
      <div className="d-flex align-items-start gap-3 min-w-0" style={{ opacity: activo ? 1 : 0.6 }}>
        <span className={`rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0 ${activo ? 'bg-black' : 'bg-secondary'}`}
          style={{ width: 42, height: 42 }}>
          <IconCR name={icono} size={20} className="text-white" />
        </span>
        <div className="min-w-0 flex-grow-1">
          <div className="fw-semibold fs-6 text-truncate" title={nombre}>{nombre}</div>
          <div className="d-flex align-items-center flex-wrap gap-2 mt-1">
            <span className="small text-muted" title="Código">{codigo || `#${id}`}</span>
            {principal && <BadgeCR label="Principal" pastel textoFuerte icon={<IconCR name="estrella" size={12} className="text-primary-emphasis" />} />}
          </div>
        </div>
        <BadgeCR label={activo ? `Activ${a}` : `Inactiv${a}`} pastel={activo ? 'success' : 'secondary'} textoFuerte className="flex-shrink-0" />
      </div>

      <div className="d-flex flex-column gap-2 flex-grow-1 small" style={{ opacity: activo ? 1 : 0.6 }}>
        {label_tipo && (
          <div className="d-flex align-items-center gap-2">
            <IconCR name="secciones" size={16} className="text-muted flex-shrink-0" />
            <span>{label_tipo}</span>
          </div>
        )}
        {label_sucursal && (
          <div className="d-flex align-items-center gap-2" title="Sucursal">
            <IconCR name="tienda" size={16} className="text-muted flex-shrink-0" />
            <span>{label_sucursal}</span>
          </div>
        )}
        <div className="d-flex align-items-start gap-2">
          <IconCR name="ubicacion" size={16} className="text-muted flex-shrink-0 mt-1" />
          <span className={direccion ? '' : 'text-muted fst-italic'}>{direccion || 'Sin dirección'}</span>
        </div>
      </div>

      <div className="d-flex align-items-center flex-wrap gap-3 border-top pt-2">
        <InputSwitchCR key={`${id}-${activo}`} name={`activo-${id}`} label={activo ? `Activ${a}` : `Inactiv${a}`} defaultValue={activo}
          disabled={!listo} wrapperClassName="mb-0" onChange={(e) => onCambiarEstado(e.target.checked)} />
        <InputSwitchCR key={`${id}-principal-${principal}`} name={`principal-${id}`} label="Principal" defaultValue={principal}
          wrapperClassName="mb-0" onChange={(e) => onCambiarPrincipal(e.target.checked)} />
        <div className="ms-auto d-flex">
          <ButtonCR title="Editar" aria-label={`Editar ${nombre}`} variant="link" className="m-0" icon={<IconCR name="edit" size={16} />} onClick={onEditar} />
          <ButtonCR title="Eliminar" aria-label={`Eliminar ${nombre}`} variant="link" className="m-0 text-danger"
            icon={<IconCR name="trash" size={16} className="text-danger" />} onClick={onEliminar} />
        </div>
      </div>
    </Card1.Body>
  </Card1>
)

/** Almacenes o sucursales en cards: buscar, filtrar por estado, agregar, editar, activar/desactivar, marcar principal y eliminar */
export const SeccionUbicaciones = ({
  id: idSeccion, icono, titulo, singular, femenino = false, lista, cargando, error, guardando, listo, opcionesTipo, opcionesSucursal,
  onGuardar, onEliminar, onCambiarEstado, onCambiarPrincipal,
}: SeccionUbicacionesProps) => {
  /** Registro del modal (id 0 = nuevo); null = cerrado */
  const [editando, setEditando] = useState<UbicacionEmpresaProps | null>(null)
  const [buscar, setBuscar] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const conSucursal = !!opcionesSucursal
  const actualPrincipal = lista.find((u) => u.principal)
  const activos = lista.filter((u) => u.activo).length
  const a = femenino ? 'a' : 'o'
  const termino = normalizeText(buscar)
  /** El principal va primero */
  const visibles = [...lista]
    .sort((x, y) => Number(y.principal) - Number(x.principal))
    .filter((u) => filtro === 'todos' || u.activo === (filtro === 'activos'))
    .filter((u) => !termino || normalizeText(`${u.codigo} ${u.nombre} ${u.direccion} ${u.label_tipo} ${u.label_sucursal}`).includes(termino))
  const filtros: { valor: Filtro, label: string }[] = [
    { valor: 'todos', label: `Todos (${lista.length})` },
    { valor: 'activos', label: `Activ${a}s (${activos})` },
    { valor: 'inactivos', label: `Inactiv${a}s (${lista.length - activos})` },
  ]
  const completo = !!editando && !!editando.codigo.trim() && !!editando.nombre.trim() && !!editando.id_tipo && (!conSucursal || !!editando.id_sucursal)

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    if (editando && completo && await onGuardar(editando)) setEditando(null)
  }

  return (
    <div className="position-relative" style={{ minHeight: 160 }}>
      <LoadingOverlay show={cargando} interno texto={`Cargando ${titulo.toLowerCase()}`} />
      {/* Barra: cifra, buscador, filtro por estado y agregar (el título lo da la pestaña) */}
      <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
        <div className="small text-muted me-auto">
          <span className="fw-bold fs-5 text-body">{activos}</span> activ{a}s de {lista.length}
        </div>
        <div style={{ minWidth: 240 }}>
          <InputCR label={`Buscar ${singular}`} name={`buscar-${idSeccion}`} value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        </div>
        <div className="d-flex" role="group" aria-label={`Filtrar ${titulo.toLowerCase()} por estado`}>
          {filtros.map(({ valor, label }) => (
            <ButtonCR key={valor} label={label} variant={filtro === valor ? 'primary' : 'outline-primary'} aria-pressed={filtro === valor} onClick={() => setFiltro(valor)} />
          ))}
        </div>
        <ButtonCR label={`${femenino ? 'Nueva' : 'Nuevo'} ${singular}`} variant="primary" disabled={!listo} icon={<IconCR name="plus" size={14} />} onClick={() => setEditando(NUEVO)} />
      </div>

      {error && <p className="small text-danger text-center my-4">No se pudieron cargar {femenino ? 'las' : 'los'} {titulo.toLowerCase()}.</p>}
      {!error && !cargando && visibles.length === 0 && lista.length > 0 && (
        <p className="text-center text-muted my-4">No hay {titulo.toLowerCase()} que coincidan con la búsqueda o el filtro.</p>
      )}
      {!error && (
        <Row className="g-3">
          {visibles.map((u) => (
            <Col key={u.id} xs={12} md={6} xl={4}>
              <CardUbicacion ubicacion={u} icono={icono} a={a} listo={listo} onEditar={() => setEditando(u)} onEliminar={() => onEliminar(u)}
                onCambiarEstado={(activo) => onCambiarEstado(u, activo)} onCambiarPrincipal={(principal) => onCambiarPrincipal(u, principal)} />
            </Col>
          ))}
          {/* Agregar como card: siempre al final y fácil de encontrar */}
          {!cargando && listo && !termino && filtro !== 'inactivos' && (
            <Col xs={12} md={6} xl={4}>
              <button type="button" className="w-100 h-100 rounded-4 bg-transparent d-flex flex-column align-items-center justify-content-center gap-2 text-muted p-4"
                style={{ border: '2px dashed var(--bs-border-color)', minHeight: 180 }} onClick={() => setEditando(NUEVO)}>
                <IconCR name="plus" size={24} />
                <span className="fw-semibold">Agregar {singular}</span>
              </button>
            </Col>
          )}
        </Row>
      )}

      {editando && (
        <ModalCR show onHide={() => setEditando(null)} size="sm" position="center">
          <ModalCR.Header>
            <ModalCR.Title>{editando.id ? `Editar ${singular}` : `${femenino ? 'Nueva' : 'Nuevo'} ${singular}`}</ModalCR.Title>
          </ModalCR.Header>
          <ModalCR.Body>
            <form onSubmit={guardar}>
              <InputCR label="Código" name="codigo" required autoFocus maxLength={20} value={editando.codigo}
                onChange={(e) => setEditando({ ...editando, codigo: e.target.value })} />
              <InputCR label="Nombre" name="nombre" required maxLength={150} value={editando.nombre}
                onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} />
              <InputSelectCR label="Tipo" required options={opcionesTipo} defaultValue={String(editando.id_tipo)}
                onChange={(e) => setEditando({ ...editando, id_tipo: Number(e.target.value) })} />
              {conSucursal && (
                <InputSelectCR label="Sucursal" required options={opcionesSucursal} defaultValue={String(editando.id_sucursal)}
                  onChange={(e) => setEditando({ ...editando, id_sucursal: Number(e.target.value) })} />
              )}
              <InputCR label="Dirección" name="direccion" maxLength={250} value={editando.direccion}
                onChange={(e) => setEditando({ ...editando, direccion: e.target.value })} />
              <InputSwitchCR name="activo" label={editando.activo ? `Activ${a}` : `Inactiv${a}`} defaultValue={editando.activo} wrapperClassName="m-2"
                onChange={(e) => setEditando({ ...editando, activo: e.target.checked })} />
              <InputSwitchCR name="principal" label={`${singular.charAt(0).toUpperCase()}${singular.slice(1)} principal`} defaultValue={editando.principal} wrapperClassName="m-2"
                helperText={editando.principal && actualPrincipal && actualPrincipal.id !== editando.id
                  ? `Reemplaza a "${actualPrincipal.nombre}" como principal`
                  : `Solo puede haber un${femenino ? 'a' : ''} principal`}
                onChange={(e) => setEditando({ ...editando, principal: e.target.checked })} />
              <div className="d-flex align-items-center mt-3">
                <ButtonCR type="submit" label={guardando ? 'Guardando...' : editando.id ? 'Guardar cambios' : 'Agregar'} disabled={guardando || !completo} />
                <ButtonCR label="Cancelar" variant="link" onClick={() => setEditando(null)} disabled={guardando} />
              </div>
            </form>
          </ModalCR.Body>
        </ModalCR>
      )}
    </div>
  )
}
