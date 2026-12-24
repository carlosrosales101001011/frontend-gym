import { useEffect, useState } from 'react'
import ModalCR from '@/components/Modal/ModalCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import IconCR from '@/components/Icons/IconCR'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import InputSwitchCR from '@/components/TextFields/InputSwitchCR'
import { useUbicacionesEmpresa } from '@/pages/InformacionEmpresa/hook/useUbicacionesEmpresa'
import { useSesionStore } from '@/hook/useSesionStore'
import { textoFrecuencia, useReglasNotificacion, type ReglaNotificacionProps } from '../hook/useReglasNotificacion'
import type { TipoNotificacionProps } from '../hook/useTiposNotificaciones'
import { ModalFormRegla } from './ModalFormRegla'

const REGLA_NUEVA: ReglaNotificacionProps = { id: 0, id_tipo_notification: 0, id_sucursal: null, dias_anticipacion: null, frecuencia: null, mensaje: null, is_active: true }

type ModalReglasProps = {
  tipo: TipoNotificacionProps
  onHide: () => void
}

/** Reglas de un tipo de notificación; registrar y editar se hacen en otro modal encima */
export const ModalReglas = ({ tipo, onHide }: ModalReglasProps) => {
  const { reglas, cargando, guardando, error, obtenerReglas, guardarRegla, cambiarActivo, eliminarRegla } = useReglasNotificacion(tipo.id)
  const sucursales = useUbicacionesEmpresa('sucursal', null)
  const { usuario, obtenerUsuarioSesion } = useSesionStore()
  /** Sucursal del usuario; 0 (o null) = todas las sucursales: puede elegir cualquiera */
  const idSucursalUsuario = usuario?.id_sucursal ?? 0
  /** Regla del modal de registro/edición (id 0 = nueva); null = cerrado */
  const [regla, setRegla] = useState<ReglaNotificacionProps | null>(null)

  useEffect(() => {
    obtenerReglas()
    sucursales.obtener()
    // Sin sesión cargada (ej. se entró directo a la URL) se pide para saber la sucursal del usuario
    if (!usuario) obtenerUsuarioSesion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const opcionesSucursal = [{ value: 0, label: 'Todas las sucursales' }, ...sucursales.lista.map((s) => ({ value: s.id, label: s.nombre }))]
  const nombreSucursal = (id: number | null) => (id ? sucursales.lista.find((s) => s.id === id)?.nombre ?? `Sucursal #${id}` : 'Todas las sucursales')

  return (
    <>
      <ModalCR show onHide={onHide} size="lg" position="center">
        <ModalCR.Header>
          <ModalCR.Title>Reglas de "{tipo.nombre}"</ModalCR.Title>
        </ModalCR.Header>
        <ModalCR.Body>
          <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
            <div className="fw-semibold">{reglas.length} {reglas.length === 1 ? 'regla' : 'reglas'}</div>
            <ButtonCR label="Agregar regla" icon={<IconCR name="plus" size={14} />} onClick={() => setRegla({ ...REGLA_NUEVA, id_sucursal: idSucursalUsuario || null })} />
          </div>
          <div className="position-relative" style={{ minHeight: 60 }}>
            <LoadingOverlay show={cargando} interno texto="Cargando reglas" />
            {error && <p className="small text-danger text-center mb-0">{error}</p>}
            {!error && !cargando && reglas.length === 0 && <p className="small text-muted text-center mb-0">Este tipo todavía no tiene reglas.</p>}
            <div className="d-flex flex-column gap-2">
              {reglas.map((r) => (
                <div key={r.id} className="border rounded-3 px-3 py-2">
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <IconCR name="ubicacion" size={16} className="text-muted" />
                  <span className="fw-semibold">{nombreSucursal(r.id_sucursal)}</span>
                  {r.dias_anticipacion !== null && <BadgeCR label={`${r.dias_anticipacion} días antes`} pastel="primary" />}
                  {r.frecuencia && <BadgeCR label={textoFrecuencia(r.frecuencia)} pastel="secondary" />}
                  <div className="ms-auto d-flex align-items-center">
                    <InputSwitchCR key={`${r.id}-${r.is_active}`} name={`regla-activa-${r.id}`} label={r.is_active ? 'Activa' : 'Inactiva'} defaultValue={r.is_active}
                      wrapperClassName="mb-0 me-2" onChange={(e) => cambiarActivo(r, e.target.checked)} />
                    <ButtonCR title="Editar" aria-label={`Editar regla ${r.id}`} variant="link" className="m-0" icon={<IconCR name="edit" size={16} />} onClick={() => setRegla(r)} />
                    <ButtonCR title="Eliminar" aria-label={`Eliminar regla ${r.id}`} variant="link" className="m-0 text-danger"
                      icon={<IconCR name="trash" size={16} className="text-danger" />} onClick={() => eliminarRegla(r)} />
                  </div>
                </div>
                {r.mensaje && <p className="small text-muted mb-0 mt-1 text-break">{r.mensaje}</p>}
                </div>
              ))}
            </div>
          </div>
          <div className="d-flex justify-content-end mt-3">
            <ButtonCR label="Cerrar" variant="link" onClick={onHide} />
          </div>
        </ModalCR.Body>
      </ModalCR>
      {regla && (
        <ModalFormRegla regla={regla} nombreTipo={tipo.nombre} opcionesSucursal={opcionesSucursal} idSucursalUsuario={idSucursalUsuario} guardando={guardando}
          onGuardar={guardarRegla} onHide={() => setRegla(null)} />
      )}
    </>
  )
}
