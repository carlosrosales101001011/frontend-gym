import { useState } from 'react'
import { Col, Row } from 'react-bootstrap'
import ModalCR from '@/components/Modal/ModalCR'
import { InputCR } from '@/components/TextFields/InputCR'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import InputSwitchCR from '@/components/TextFields/InputSwitchCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { slugDe } from './cuestionarioUi'
import { CATEGORIAS_CUESTIONARIO, linkDe } from './fakeCuestionarios'

/** Lo que se llena en el formulario */
export type FormCuestionario = {
  nombre: string
  descripcion: string
  categoria: string
  link: string
  anonimo: boolean
  una_respuesta_por_persona: boolean
}

/** InputSelectCR trabaja con números: la categoría va por su posición + 1 (0 = sin elegir) */
const OPCIONES_CATEGORIA = CATEGORIAS_CUESTIONARIO.map((label, i) => ({ value: i + 1, label }))

const FORM_VACIO: FormCuestionario = { nombre: '', descripcion: '', categoria: '', link: '', anonimo: false, una_respuesta_por_persona: true }

/** Errores del formulario; vacío = se puede guardar */
const validar = ({ nombre, categoria, link }: FormCuestionario) => {
  const errores: Partial<Record<keyof FormCuestionario, string>> = {}
  if (!nombre.trim()) errores.nombre = 'Escribe el nombre del cuestionario'
  if (!categoria) errores.categoria = 'Elige una categoría'
  if (!/^https?:\/\/\S+\.\S+/.test(link.trim())) errores.link = 'Debe ser un link válido (https://...)'
  return errores
}

type ModalAgregarCuestionarioProps = {
  onGuardar: (form: FormCuestionario) => void
  onHide: () => void
}

/**
 * Formulario para agregar un cuestionario: nombre, descripción, categoría, link público y si las respuestas
 * son anónimas o una por persona. El link se arma solo con el nombre hasta que se escriba a mano.
 */
export const ModalAgregarCuestionario = ({ onGuardar, onHide }: ModalAgregarCuestionarioProps) => {
  const [form, setForm] = useState<FormCuestionario>(FORM_VACIO)
  /** true cuando el link se escribió a mano: deja de seguir al nombre */
  const [linkManual, setLinkManual] = useState(false)
  /** Los errores se muestran recién al intentar guardar */
  const [intentado, setIntentado] = useState(false)
  const errores = intentado ? validar(form) : {}

  const cambiar = (cambios: Partial<FormCuestionario>) => setForm((actual) => ({ ...actual, ...cambios }))
  const cambiarNombre = (nombre: string) => cambiar({ nombre, ...(linkManual ? {} : { link: slugDe(nombre) ? linkDe(slugDe(nombre)) : '' }) })

  const guardar = () => {
    setIntentado(true)
    if (Object.keys(validar(form)).length) return
    onGuardar({ ...form, nombre: form.nombre.trim(), descripcion: form.descripcion.trim(), link: form.link.trim() })
  }

  return (
    <ModalCR show onHide={onHide} size="lg" position="center">
      <ModalCR.Header>
        <ModalCR.Title>Agregar cuestionario</ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        <Row className="g-3">
          <Col xs={12} md={7}>
            <InputCR label="Nombre del cuestionario" required autoFocus maxLength={120} value={form.nombre}
              onChange={(e) => cambiarNombre(e.target.value)} messageErrors={errores.nombre} />
          </Col>
          <Col xs={12} md={5}>
            <InputSelectCR label="Categoría" required options={OPCIONES_CATEGORIA}
              defaultValue={String(CATEGORIAS_CUESTIONARIO.indexOf(form.categoria) + 1)}
              onChange={(e) => cambiar({ categoria: CATEGORIAS_CUESTIONARIO[Number(e.target.value) - 1] ?? '' })} messageErrors={errores.categoria} />
          </Col>
          <Col xs={12}>
            <InputCR type="text-area" label="Descripción" maxLength={500} value={form.descripcion}
              onChange={(e) => cambiar({ descripcion: e.target.value })} />
          </Col>
          <Col xs={12}>
            <InputCR label="Link público" required value={form.link} helperText="Se arma con el nombre; puedes cambiarlo."
              onChange={(e) => { setLinkManual(true); cambiar({ link: e.target.value }) }} messageErrors={errores.link} />
          </Col>
          <Col xs={12} md={6}>
            <InputSwitchCR name="anonimo" label="Respuestas anónimas" defaultValue={form.anonimo} wrapperClassName="mb-0"
              onChange={(e) => cambiar({ anonimo: e.target.checked })} />
            <div className="small text-muted">No se guarda quién contestó.</div>
          </Col>
          <Col xs={12} md={6}>
            <InputSwitchCR name="una_respuesta_por_persona" label="Una respuesta por persona" defaultValue={form.una_respuesta_por_persona} wrapperClassName="mb-0"
              onChange={(e) => cambiar({ una_respuesta_por_persona: e.target.checked })} />
            <div className="small text-muted">Cada persona puede contestarlo una sola vez.</div>
          </Col>
        </Row>
      </ModalCR.Body>
      <ModalCR.Footer>
        <div className="d-flex justify-content-end">
          <ButtonCR label="Cancelar" variant="secondary" onClick={onHide} />
          <ButtonCR label="Guardar" variant="primary" onClick={guardar} />
        </div>
      </ModalCR.Footer>
    </ModalCR>
  )
}
