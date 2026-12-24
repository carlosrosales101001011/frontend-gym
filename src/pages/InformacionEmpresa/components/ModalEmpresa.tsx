import { useState, type FormEvent } from 'react'
import { ButtonCR } from '@/components/Button/ButtonCR'
import ModalCR from '@/components/Modal/ModalCR'
import { InputCR } from '@/components/TextFields/InputCR'
import type { DatosEmpresaProps } from '../hook/useEmpresaConfig'

type ModalEmpresaProps = {
  empresa: DatosEmpresaProps
  /** Devuelve si se guardó (si no, el modal queda abierto) */
  onGuardar: (empresa: DatosEmpresaProps) => Promise<boolean>
  onHide: () => void
}

/** Edita razón social, RUC y nombre comercial (el logo se cambia desde el card) */
export const ModalEmpresa = ({ empresa, onGuardar, onHide }: ModalEmpresaProps) => {
  const [form, setForm] = useState(empresa)
  const [guardando, setGuardando] = useState(false)
  const rucValido = /^\d{11}$/.test(form.ruc.trim())

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    setGuardando(true)
    const guardado = await onGuardar({ razon_social: form.razon_social.trim(), ruc: form.ruc.trim(), nombre_comercial: form.nombre_comercial.trim() })
    setGuardando(false)
    if (guardado) onHide()
  }

  return (
    <ModalCR show onHide={onHide} size="sm" position="center">
      <ModalCR.Header>
        <ModalCR.Title>Editar datos de la empresa</ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        <form onSubmit={guardar}>
          <InputCR label="Razón social" name="razon_social" required maxLength={250} value={form.razon_social}
            onChange={(e) => setForm({ ...form, razon_social: e.target.value })} />
          <InputCR label="RUC" name="ruc" required maxLength={11} inputMode="numeric" value={form.ruc}
            messageErrors={form.ruc && !rucValido ? 'El RUC tiene 11 dígitos' : ''}
            onChange={(e) => setForm({ ...form, ruc: e.target.value.replace(/\D/g, '') })} />
          <InputCR label="Nombre comercial" name="nombre_comercial" maxLength={250} value={form.nombre_comercial}
            onChange={(e) => setForm({ ...form, nombre_comercial: e.target.value })} />
          <div className="d-flex align-items-center mt-3">
            <ButtonCR type="submit" label={guardando ? 'Guardando...' : 'Guardar'} disabled={guardando || !form.razon_social.trim() || !rucValido} />
            <ButtonCR label="Cancelar" variant="link" onClick={onHide} disabled={guardando} />
          </div>
        </form>
      </ModalCR.Body>
    </ModalCR>
  )
}
