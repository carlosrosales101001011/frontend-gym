import { useState } from 'react'
import { Col, Row } from 'react-bootstrap'
import ModalCR from '@/components/Modal/ModalCR'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { InputCR } from '@/components/TextFields/InputCR'
import { ImagenReceta } from '@/pages/GestionRecetas/CardsRecetas'
import { BadgesReceta } from '@/pages/GestionRecetas/ModalDetalleReceta'
import type { RecetaProps } from '@/pages/GestionRecetas/store/recetaSlice'
import type { DatosComida } from '../../hook/usePacienteAlimentacion'
import { normalizeText } from '@/helpers/strings'

type ModalRecetasAlimentacionProps = {
  titulo: string
  /** Hora, nombre y receta con que abre (vacíos al agregar; los de la comida al cambiarla) */
  inicial: DatosComida
  recetas: RecetaProps[]
  /** Guarda la comida; si devuelve true, el modal se cierra */
  onGuardar: (datos: DatosComida) => Promise<boolean>
  onHide: () => void
}

/** Hora y nombre de la comida arriba; debajo todas las recetas en cards para elegir una */
export const ModalRecetasAlimentacion = ({ titulo, inicial, recetas, onGuardar, onHide }: ModalRecetasAlimentacionProps) => {
  const [datos, setDatos] = useState<DatosComida>(inicial)
  const [buscar, setBuscar] = useState('')
  const [errores, setErrores] = useState<Partial<Record<keyof DatosComida, string>>>({})
  const [guardando, setGuardando] = useState(false)

  const cambiar = (cambios: Partial<DatosComida>) => setDatos((actual) => ({ ...actual, ...cambios }))
  const visibles = recetas.filter((r) => normalizeText(r.titulo).includes(normalizeText(buscar)))

  const guardar = async () => {
    const nuevos: typeof errores = {}
    if (!datos.hora) nuevos.hora = 'Elige la hora'
    if (!datos.nombre_hora.trim()) nuevos.nombre_hora = 'Escribe el nombre'
    if (!datos.id_receta) nuevos.id_receta = 'Elige una receta'
    setErrores(nuevos)
    if (Object.keys(nuevos).length) return
    setGuardando(true)
    const guardado = await onGuardar({ ...datos, nombre_hora: datos.nombre_hora.trim() })
    setGuardando(false)
    if (guardado) onHide()
  }

  return (
    <ModalCR show onHide={onHide} size="xl" position="center">
      <ModalCR.Header>
        <ModalCR.Title>{titulo}</ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        <Row className="g-2 mb-2">
          <Col xs={6} md={3}>
            <InputCR type="time" label="Hora" value={datos.hora} onChange={(e) => cambiar({ hora: e.target.value })} messageErrors={errores.hora} />
          </Col>
          <Col xs={6} md={4}>
            <InputCR label="Nombre (ej. Desayuno)" value={datos.nombre_hora} maxLength={50} onChange={(e) => cambiar({ nombre_hora: e.target.value })} messageErrors={errores.nombre_hora} />
          </Col>
          <Col xs={12} md={5}>
            <InputCR label="Buscar receta" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
          </Col>
        </Row>
        {errores.id_receta && <p className="text-danger small mb-2">{errores.id_receta}</p>}
        {recetas.length === 0 && <p className="text-muted mb-0">Todavía no hay recetas: regístralas en Recetas para poder elegirlas.</p>}
        {recetas.length > 0 && visibles.length === 0 && <p className="text-muted mb-0">No se encontraron recetas.</p>}
        <Row className="g-3 mx-0">
          {visibles.map((receta) => {
            const porPorcion = receta.nutricion?.por_porcion
            return (
              <Col key={receta.id} xs={12} sm={6} lg={3}>
                <Card1 className="h-100" seleccionado={datos.id_receta === receta.id} onClick={() => cambiar({ id_receta: receta.id })}>
                  <ImagenReceta receta={receta} alto={120} />
                  <Card1.Header className="fs-6 py-2">{receta.titulo}</Card1.Header>
                  <Card1.Body className="py-2">
                    <BadgesReceta receta={receta} className="mb-2" />
                    <Row className="text-center g-0 small">
                      <Col><div className="fw-bold">{porPorcion?.kcal ?? 0}</div>Kcal</Col>
                      <Col><div className="fw-bold">{porPorcion?.proteinas_g ?? 0} g</div>Prot.</Col>
                      <Col><div className="fw-bold">{porPorcion?.carbohidratos_g ?? 0} g</div>Carbo</Col>
                      <Col><div className="fw-bold">{porPorcion?.grasas_g ?? 0} g</div>Grasa</Col>
                    </Row>
                  </Card1.Body>
                </Card1>
              </Col>
            )
          })}
        </Row>
      </ModalCR.Body>
      <ModalCR.Footer>
        <div className="d-flex justify-content-end">
          <ButtonCR label="Cancelar" variant="secondary" onClick={onHide} />
          <ButtonCR label={guardando ? 'Guardando...' : 'Guardar'} variant="primary" disabled={guardando} onClick={guardar} />
        </div>
      </ModalCR.Footer>
    </ModalCR>
  )
}
