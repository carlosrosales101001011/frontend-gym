import { useEffect, useState } from 'react'
import { Col, Row } from 'react-bootstrap'
import { useSelector } from 'react-redux'
import type { RootState } from '@/stores/Store'
import { CardSeccionCR } from '@/components/CardSeccion/CardSeccionCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import IconCR from '@/components/Icons/IconCR'
import { ImagenReceta } from '@/pages/GestionRecetas/CardsRecetas'
import { ModalDetalleReceta } from '@/pages/GestionRecetas/ModalDetalleReceta'
import type { RecetaProps } from '@/pages/GestionRecetas/store/recetaSlice'
import { usePacienteAlimentacion, type ComidaPaciente, type DatosComida } from '../../hook/usePacienteAlimentacion'
import { ModalRecetasAlimentacion } from './ModalRecetasAlimentacion'
import { CardResumenNutricional } from './CardResumenNutricional'

const COMIDA_VACIA: DatosComida = { hora: '', nombre_hora: '', id_receta: 0 }
/** Ingredientes que se ven en la fila; el resto, en el detalle de la receta */
const MAX_INGREDIENTES = 4

/** Modal abierto: para agregar una comida o para cambiar una guardada */
type ModalAbierto = { tipo: 'agregar' } | { tipo: 'cambiar', comida: ComidaPaciente }

/** Comida guardada: hora y debajo su nombre, la receta con su foto y macros; se edita con el modal */
const FilaComida = ({ comida, receta, onEditar, onEliminar }: {
  comida: ComidaPaciente
  receta?: RecetaProps
  onEditar: () => void
  onEliminar: () => void
}) => {
  const [verDetalle, setVerDetalle] = useState(false)
  const porPorcion = receta?.nutricion?.por_porcion
  const ingredientes = receta?.ingredientes ?? []
  return (
    <Row className="g-2 align-items-center border-bottom py-3">
      <Col xs={4} md={2}>
        <div className="fw-bold lh-1" style={{ fontSize: 18 }}>
          {comida.hora}
        </div>
        <div className="fw-bold mt-1" style={{ fontSize: 16 }}>
          {comida.nombre_hora}
        </div>
        {porPorcion && <BadgeCR pastel label={`${porPorcion.kcal} kcal`} className="mt-1 p-2 fs-6" />}
      </Col>
      <Col xs={8} md={8}>
        <div className="d-flex align-items-center gap-3">
          {receta && (
            <div className="flex-shrink-0" style={{ width: 160 }}>
              <ImagenReceta receta={receta} alto={110} className="w-100 rounded-3" />
            </div>
          )}
          <div className="min-w-0">
            <div className="fw-bold text-truncate fs-5">{receta?.titulo ?? comida.titulo_receta ?? 'Receta no disponible'}</div>
            {/* {porPorcion && (
              <div className="small text-muted">
                P {porPorcion.proteinas_g} g · C {porPorcion.carbohidratos_g} g · G {porPorcion.grasas_g} g (por porción)
              </div>
            )} */}
            {receta && ingredientes.length > 0 && (
              <div className="small mt-1">
                {/* <div className="">Ingredientes ({receta.porciones} {receta.porciones === 1 ? 'porción' : 'porciones'})</div> */}
                <ul className="list-unstyled mb-0">
                  {ingredientes.slice(0, MAX_INGREDIENTES).map(({ id_ingrediente, label_ingrediente, cantidad, label_unidad }) => (
                    <li key={id_ingrediente}>
                      - {label_ingrediente} <span className="text-muted">({`${Number(cantidad)} ${label_unidad ?? ''}`.trim()})</span>
                    </li>
                  ))}
                </ul>
                {ingredientes.length > MAX_INGREDIENTES && (
                  <ButtonCR label="ver más..." variant="link" style={{ padding: 0 }} onClick={() => setVerDetalle(true)} />
                )}
              </div>
            )}
          </div>
        </div>
      </Col>
      <Col xs={12} md={2} className="d-flex justify-content-end">
        <ButtonCR title="Editar" aria-label="Editar comida" variant="primary" icon={<IconCR name="edit" size={14} />} onClick={onEditar} />
        <ButtonCR title="Quitar" aria-label="Quitar comida" variant="danger" icon={<IconCR name="trash" size={14} />} onClick={onEliminar} />
      </Col>
      {receta && verDetalle && <ModalDetalleReceta receta={receta} onHide={() => setVerDetalle(false)} />}
    </Row>
  )
}

/**
 * Comidas del día del paciente (con su resumen nutricional al lado): a qué hora y qué receta (ordenadas por hora).
 * Cada comida se edita con el modal de recetas; el cuadro de abajo abre el mismo modal para agregar otra.
 */
export const CardAlimentacion = () => {
  const { colaborador } = useSelector((state: RootState) => state.PERFIL_COLABORADOR)
  const id_cli = colaborador.id
  const { comidas, recetas, cargando, cargar, cargarRecetas, agregar, actualizar, eliminar } = usePacienteAlimentacion()
  const [modal, setModal] = useState<ModalAbierto | null>(null)

  useEffect(() => {
    cargarRecetas()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (id_cli) cargar(id_cli)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id_cli])

  /** Al cambiar, solo manda lo que cambió */
  const guardarModal = (datos: DatosComida) => {
    if (modal?.tipo !== 'cambiar') return agregar(id_cli, datos)
    const { comida } = modal
    const cambios = (Object.keys(datos) as (keyof DatosComida)[])
      .filter((campo) => datos[campo] !== comida[campo])
      .reduce<Partial<DatosComida>>((acc, campo) => ({ ...acc, [campo]: datos[campo] }), {})
    return Object.keys(cambios).length ? actualizar(id_cli, comida.id, cambios) : Promise.resolve(true)
  }

  return (
    <Row>
    <Col lg={8}>
    <CardSeccionCR titulo="Alimentación del día" className="mb-3">
      {cargando && comidas.length === 0 && <p className="text-muted mb-2">Cargando...</p>}
      {!cargando && comidas.length === 0 && <p className="text-muted mb-2">Sin comidas registradas.</p>}
      {comidas.map((comida) => (
        <FilaComida key={comida.id} comida={comida}
          receta={recetas.find((r) => r.id === comida.id_receta)}
          onEditar={() => setModal({ tipo: 'cambiar', comida })}
          onEliminar={() => eliminar(id_cli, comida)} />
      ))}
      {/* Cuadro grande para agregar: abre el modal con todas las recetas */}
      <ButtonCR
        variant="outline-primary"
        className="w-100 mt-3 rounded-3"
        
        style={{ borderStyle: 'dashed', borderWidth: 2, padding: '28px 16px' }}
        icon={<IconCR name="plus" size={22} />}
        label="Agregar alimentación"
        onClick={() => setModal({ tipo: 'agregar' })}
      />
      {modal && (
        <ModalRecetasAlimentacion
          titulo={modal.tipo === 'agregar' ? 'Agregar alimentación' : `Editar ${modal.comida.nombre_hora}`}
          inicial={modal.tipo === 'agregar' ? COMIDA_VACIA : { hora: modal.comida.hora, nombre_hora: modal.comida.nombre_hora, id_receta: modal.comida.id_receta }}
          recetas={recetas}
          onGuardar={guardarModal}
          onHide={() => setModal(null)}
        />
      )}
    </CardSeccionCR>
    </Col>
    <Col lg={4}>
      <CardResumenNutricional comidas={comidas} recetas={recetas} />
    </Col>
    </Row>
  )
}
