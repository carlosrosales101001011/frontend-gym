import { useEffect, useState } from "react";
import { Col, Row } from "react-bootstrap";
import ModalCR from "@/components/Modal/ModalCR";
import { InputCR } from "@/components/TextFields/InputCR";
import { InputSelectCR } from "@/components/TextFields/InputSelectCR";
import { InputMontoCR } from "@/components/TextFields/InputMontoCR";
import { ButtonCR } from "@/components/Button/ButtonCR";
import IconCR from "@/components/Icons/IconCR";
import { CardSeccionCR } from "@/components/CardSeccion/CardSeccionCR";
import { DropzoneBox } from "@/components/ImagesDropZone/DropzoneBox/DropzoneBox";
import { useImagenReceta } from "@/pages/GestionRecetas/useImagenReceta";
import { BadgeCR } from "@/components/Badge/BadgeCR";
import { NutricionReceta } from "@/pages/GestionRecetas/ModalDetalleReceta";
import type { IngredienteProps } from "@/pages/GestionIngredientes/store/ingredienteSlice";
import { DIFICULTADES_RECETA, initialStateReceta, type RecetaIngredienteProps, type RecetaProps } from "@/pages/GestionRecetas/store/recetaSlice";
import { calcularNutricion, pasosDe, preparacionDe, useRecetaStore } from "@/pages/GestionRecetas/useRecetaStore";

/** El select trabaja con números: la dificultad es su posición + 1 (0 = sin elegir) */
const opcionesDificultad = DIFICULTADES_RECETA.map((d, i) => ({ value: i + 1, label: d }))

const redondear = (n: number) => Math.round(n * 100) / 100

/** Alto de la foto, igual que en el detalle */
const ALTO_IMAGEN = 240

/**
 * Formulario de la receta, con el diseño del detalle (foto y datos a la izquierda; ingredientes a la derecha): título, porciones, dificultad y sus ingredientes (ingrediente, unidad y cantidad).
 * Solo se pueden elegir las unidades registradas en cada ingrediente; los gramos y la nutrición
 * se muestran calculados. Se monta al abrirse (ver App).
 */
export const ModalCustomReceta = ({id, onHide, show}: {id: number, onHide: ()=>void, show: boolean}) => {
    const { obtenerReceta, obtenerOpcionesIngredientes, guardarReceta } = useRecetaStore()
    const esEdicion = id !== 0
    const [form, setForm] = useState<RecetaProps>(initialStateReceta.receta)
    const [opciones, setOpciones] = useState<IngredienteProps[]>([])
    const [cargando, setCargando] = useState(true)
    /** Foto nueva elegida: se sube al guardar */
    const [foto, setFoto] = useState<File | null>(null)
    /** Foto ya guardada de la receta */
    const urlGuardada = useImagenReceta(form.uid_image)
    /** Pasos de la preparación, uno por input; al guardar se unen en líneas (así la guarda el backend) */
    const [pasos, setPasos] = useState<string[]>([''])
    const [errores, setErrores] = useState<{ titulo?: string, porciones?: string, dificultad?: string, ingredientes?: string }>({})

    // Opciones de ingredientes y, al editar, la receta completa
    useEffect(() => {
        const ctrl = new AbortController()
        Promise.all([
          obtenerOpcionesIngredientes(ctrl.signal),
          esEdicion ? obtenerReceta(id, ctrl.signal) : Promise.resolve(null),
        ]).then(([listaOpciones, receta]) => {
          if (ctrl.signal.aborted) return
          setOpciones(listaOpciones)
          if (receta) {
            setForm(receta)
            const guardados = pasosDe(receta.preparacion)
            setPasos(guardados.length ? guardados : [''])
          }
          setCargando(false)
        })
        return () => ctrl.abort()
    }, [id])

    const ingredientes = form.ingredientes ?? []
    /** Cambia un campo del formulario */
    const cambiar = <K extends keyof RecetaProps>(campo: K, valor: RecetaProps[K]) =>
        setForm((actual) => ({ ...actual, [campo]: valor }))

    // ─── Ingredientes de la receta ───
    const cambiarIngrediente = (index: number, cambios: Partial<RecetaIngredienteProps>) =>
        cambiar('ingredientes', ingredientes.map((item, i) => (i === index ? { ...item, ...cambios } : item)))
    const agregarIngrediente = () => cambiar('ingredientes', [...ingredientes, { id_ingrediente: 0, id_unidad: 0, cantidad: 0 }])
    const quitarIngrediente = (index: number) => cambiar('ingredientes', ingredientes.filter((_, i) => i !== index))
    /** Al cambiar de ingrediente se elige de nuevo la unidad (cada ingrediente tiene las suyas) */
    const elegirIngrediente = (index: number, id_ingrediente: number) => {
        const unidades = opciones.find((o) => o.id === id_ingrediente)?.unidades ?? []
        cambiarIngrediente(index, { id_ingrediente, id_unidad: unidades.length === 1 ? unidades[0].id_unidad : 0 })
    }
    /** Ingredientes que no se eligieron en otra fila (no se repiten) */
    const opcionesIngrediente = (index: number) => opciones
        .filter((o) => !ingredientes.some((item, i) => i !== index && item.id_ingrediente === o.id))
        .map((o) => ({ value: o.id, label: o.nombre }))
    const unidadesDe = (id_ingrediente: number) => (opciones.find((o) => o.id === id_ingrediente)?.unidades ?? [])
        .map((u) => ({ value: u.id_unidad, label: `${u.label_unidad} (${Number(u.gramos)} g)` }))
    const gramosDe = (item: RecetaIngredienteProps) => {
        const unidad = opciones.find((o) => o.id === item.id_ingrediente)?.unidades.find((u) => u.id_unidad === item.id_unidad)
        return unidad ? redondear(Number(item.cantidad) * Number(unidad.gramos)) : 0
    }

    // ─── Pasos de la preparación ───
    const cambiarPaso = (index: number, texto: string) => setPasos((actual) => actual.map((p, i) => (i === index ? texto : p)))
    const agregarPaso = () => setPasos((actual) => [...actual, ''])
    const quitarPaso = (index: number) => setPasos((actual) => actual.filter((_, i) => i !== index))

    const total = calcularNutricion(ingredientes, opciones)
    const porciones = Math.max(Number(form.porciones) || 1, 1)

    const validar = () => {
        const nuevos: typeof errores = {}
        if (!form.titulo.trim()) nuevos.titulo = 'Escribe el título'
        if (!Number.isInteger(Number(form.porciones)) || Number(form.porciones) < 1) nuevos.porciones = 'Debe ser un entero mayor a 0'
        if (!form.dificultad) nuevos.dificultad = 'Elige la dificultad'
        if (ingredientes.length === 0) nuevos.ingredientes = 'Agrega al menos un ingrediente'
        else if (ingredientes.some((i) => !i.id_ingrediente || !i.id_unidad || Number(i.cantidad) <= 0)) nuevos.ingredientes = 'Cada ingrediente necesita unidad y cantidad mayor a 0'
        setErrores(nuevos)
        return Object.keys(nuevos).length === 0
    }

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!validar()) return
        // Se guarda como ["paso 1","paso 2",...]; los pasos vacíos no se guardan
        const preparacion = preparacionDe(pasos)
        const guardado = await guardarReceta({ ...form, id, preparacion }, foto)
        if (guardado) onHide()
    }

  return (
    <ModalCR onHide={onHide} show={show} size='xl' position='center'>
        <ModalCR.Header>
            <ModalCR.Title>{esEdicion ? `Editar receta: ${form.titulo}` : 'Agregar receta'}</ModalCR.Title>
        </ModalCR.Header>
        <ModalCR.Body>
          {cargando ? <p className="m-2">Cargando...</p> : (
            <form onSubmit={onSubmit}>
              <Row className="g-3">
                <Col lg={5}>
                  {/* Foto: se sube a Azure recién al guardar; quitarla borra su uid de la receta */}
                  <DropzoneBox
                    className="mb-2"
                    ancho="100%"
                    imagen={foto ?? urlGuardada}
                    onCargar={setFoto}
                    onQuitar={() => { setFoto(null); cambiar('uid_image', null) }}
                    alto={ALTO_IMAGEN}
                    texto="Arrastra, pega o haz click para elegir la foto del plato"
                  />
                  <InputCR label='Título' value={form.titulo} required maxLength={150}
                    onChange={(e) => cambiar('titulo', e.target.value)} messageErrors={errores.titulo} />
                  <Row className="g-0">
                    <Col xs={4}>
                      <InputMontoCR label='Porciones' decimales={0} required value={Number(form.porciones) || 0}
                        onChange={(valor) => cambiar('porciones', valor)} messageErrors={errores.porciones} />
                    </Col>
                    <Col xs={4}>
                      <InputSelectCR label='Dificultad' required options={opcionesDificultad}
                        defaultValue={String(DIFICULTADES_RECETA.indexOf(form.dificultad as never) + 1)}
                        onChange={(e) => cambiar('dificultad', DIFICULTADES_RECETA[Number(e.target.value) - 1] ?? '')}
                        messageErrors={errores.dificultad} />
                    </Col>
                    <Col xs={4}>
                      <InputMontoCR label='Minutos' decimales={0} value={Number(form.minutos_preparacion) || 0}
                        onChange={(valor) => cambiar('minutos_preparacion', valor)} />
                    </Col>
                  </Row>
                  {esEdicion && <InputCR label='Slug (se genera del título)' value={form.slug} disabled readOnly />}
                  <div className="mt-2">
                    <NutricionReceta
                      porPorcion={{
                        kcal: redondear(total.kcal / porciones),
                        proteinas_g: redondear(total.proteinas_g / porciones),
                        carbohidratos_g: redondear(total.carbohidratos_g / porciones),
                        grasas_g: redondear(total.grasas_g / porciones),
                      }}
                      total={{
                        kcal: redondear(total.kcal),
                        proteinas_g: redondear(total.proteinas_g),
                        carbohidratos_g: redondear(total.carbohidratos_g),
                        grasas_g: redondear(total.grasas_g),
                      }}
                    />
                  </div>
                  {!!form.alergenos?.length && (
                    <p className="text-danger mt-3 mb-0">Alérgenos: {form.alergenos.map((a) => a.label_alergeno).join(', ')}</p>
                  )}
                </Col>
                <Col lg={7}>
                  <CardSeccionCR titulo="Ingredientes">
                    {errores.ingredientes && <span className="text-danger fw-bold d-block mb-2" style={{ fontSize: '11px' }}>{errores.ingredientes}</span>}
                    {opciones.length === 0 && <p className="text-muted">Primero registra ingredientes en Gestión de ingredientes.</p>}
                    {/* {ingredientes.length === 0 && opciones.length > 0 && <p className="text-muted">Todavía no hay ingredientes en la receta.</p>} */}
                    {ingredientes.map((item, index) => (
                      <Row key={index} className={`g-1 align-items-center ${index > 0 ? 'border-top' : ''}`}>
                        <Col xs={4}>
                          <InputSelectCR label='Ingrediente' options={opcionesIngrediente(index)} defaultValue={String(item.id_ingrediente)}
                            onChange={(e) => elegirIngrediente(index, Number(e.target.value))} />
                        </Col>
                        <Col xs={3}>
                          <InputSelectCR key={item.id_ingrediente} label='Unidad' options={unidadesDe(item.id_ingrediente)} defaultValue={String(item.id_unidad)}
                            onChange={(e) => cambiarIngrediente(index, { id_unidad: Number(e.target.value) })} />
                        </Col>
                        <Col xs={2}>
                          <InputMontoCR label='Cantidad' value={Number(item.cantidad) || 0}
                            onChange={(cantidad) => cambiarIngrediente(index, { cantidad })} />
                        </Col>
                        <Col xs={2}>
                          <InputCR label='Gramos' value={String(gramosDe(item))} disabled readOnly />
                        </Col>
                        <Col xs={1} className="text-center">
                          <ButtonCR title="Quitar ingrediente" variant="danger" icon={<IconCR name="trash" size={14} />} onClick={() => quitarIngrediente(index)} />
                        </Col>
                      </Row>
                    ))}
                    <ButtonCR label='Agregar ingrediente' variant='link' onClick={agregarIngrediente} icon={<IconCR name='plus' size={14}/>} />
                  </CardSeccionCR>
                  <CardSeccionCR titulo="Preparación" className="mt-3">
                    {pasos.map((paso, index) => (
                      <div key={index} className="d-flex align-items-center gap-2">
                        {/* Número del paso, igual que en el detalle */}
                        <BadgeCR className="fs-6 flex-shrink-0" label={String(index + 1)} />
                        <div className="flex-grow-1">
                          <InputCR label={`Paso ${index + 1}`} value={paso} maxLength={500} onChange={(e) => cambiarPaso(index, e.target.value)} />
                        </div>
                        <ButtonCR title="Quitar paso" variant="danger" icon={<IconCR name="trash" size={14} />} onClick={() => quitarPaso(index)} />
                      </div>
                    ))}
                    <ButtonCR label='Agregar paso' variant='link' onClick={agregarPaso} icon={<IconCR name='plus' size={14}/>} />
                  </CardSeccionCR>
                </Col>
              </Row>
              <div className="d-flex align-items-center justify-content-end mt-3">
                <ButtonCR label='Cancelar' variant='link' onClick={onHide} />
                <ButtonCR label='Guardar' type='submit' />
              </div>
            </form>
          )}
        </ModalCR.Body>
    </ModalCR>
  )
}
