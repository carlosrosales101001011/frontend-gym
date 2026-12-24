import { useState, type FormEvent } from 'react'
import ModalCR from '@/components/Modal/ModalCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { InputCR } from '@/components/TextFields/InputCR'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import InputSwitchCR from '@/components/TextFields/InputSwitchCR'
import { FRECUENCIAS_REGLA, textoFrecuencia, type ReglaNotificacionProps } from '../hook/useReglasNotificacion'

/** Opciones del select (value = posición + 1); 0 = sin frecuencia */
const OPCIONES_FRECUENCIA = [{ value: 0, label: 'Sin frecuencia' }, ...FRECUENCIAS_REGLA.map((f, i) => ({ value: i + 1, label: textoFrecuencia(f) }))]

type ModalFormReglaProps = {
  /** id 0 = registrar */
  regla: ReglaNotificacionProps
  nombreTipo: string
  opcionesSucursal: { value: number, label: string }[]
  /** Sucursal del usuario: 0 = todas (elige en el select); otra = queda fija en la suya */
  idSucursalUsuario: number
  guardando: boolean
  /** Devuelve si se guardó (si no, el modal queda abierto) */
  onGuardar: (regla: ReglaNotificacionProps) => Promise<boolean>
  onHide: () => void
}

/** Registrar o editar una regla de notificación */
export const ModalFormRegla = ({ regla: inicial, nombreTipo, opcionesSucursal, idSucursalUsuario, guardando, onGuardar, onHide }: ModalFormReglaProps) => {
  const [regla, setRegla] = useState(inicial)

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    if (await onGuardar(regla)) onHide()
  }

  return (
    <ModalCR show onHide={onHide} size="sm" position="center" closeOnBackdrop={!guardando} closeOnEsc={!guardando}>
      <ModalCR.Header>
        <ModalCR.Title>{regla.id ? `Editar regla #${regla.id}` : 'Registrar regla'}</ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        <p className="small text-muted mt-0">Tipo: <span className="fw-semibold">{nombreTipo}</span></p>
        <form onSubmit={guardar}>
          {/* key: el select se arma con las sucursales ya cargadas. Con sucursal propia, el usuario solo registra en la suya */}
          <InputSelectCR key={`sucursal-${opcionesSucursal.length}`} label="Sucursal" options={opcionesSucursal}
            defaultValue={String(regla.id_sucursal ?? 0)} disabled={idSucursalUsuario !== 0}
            onChange={(e) => setRegla({ ...regla, id_sucursal: Number(e.target.value) || null })} />
          <InputCR label="Días de anticipación" name="dias_anticipacion" type="number" min={0} value={regla.dias_anticipacion ?? ''}
            onChange={(e) => setRegla({ ...regla, dias_anticipacion: e.target.value === '' ? null : Math.max(0, Math.trunc(Number(e.target.value))) })} />
          <InputSelectCR label="Frecuencia" options={OPCIONES_FRECUENCIA}
            defaultValue={String(regla.frecuencia ? FRECUENCIAS_REGLA.indexOf(regla.frecuencia) + 1 : 0)}
            onChange={(e) => setRegla({ ...regla, frecuencia: FRECUENCIAS_REGLA[Number(e.target.value) - 1] ?? null })} />
          <InputCR label="Mensaje" name="mensaje" type="text-area" value={regla.mensaje ?? ''}
            onChange={(e) => setRegla({ ...regla, mensaje: e.target.value })} />
          <InputSwitchCR name="is_active" label={regla.is_active ? 'Activa' : 'Inactiva'} defaultValue={regla.is_active} wrapperClassName="m-2"
            onChange={(e) => setRegla({ ...regla, is_active: e.target.checked })} />
          <div className="d-flex align-items-center mt-3">
            <ButtonCR type="submit" label={guardando ? 'Guardando...' : 'Guardar'} disabled={guardando} />
            <ButtonCR label="Cancelar" variant="link" onClick={onHide} disabled={guardando} />
          </div>
        </form>
      </ModalCR.Body>
    </ModalCR>
  )
}
