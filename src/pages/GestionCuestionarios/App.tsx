import { useState, type CSSProperties } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Swal from 'sweetalert2'
import { Col, Row } from 'react-bootstrap'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { InputCR } from '@/components/TextFields/InputCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { mostrarAlerta } from '@/components/Alerta/alertas'
import { formatDate } from '@/helpers/FormatDate'
import { colorPorTexto } from '@/helpers/colorPorTexto'
import { normalizeText } from '@/helpers/strings'
import { BadgeEstadoCuestionario } from './BadgeEstadoCuestionario'
import { BOTON_BLANCO, ESTADO_CUESTIONARIO, abrirLink, copiarLink, linkCorto } from './cuestionarioUi'
import { ESTADOS_CUESTIONARIO, type CuestionarioProps, type EstadoCuestionario } from './fakeCuestionarios'
import { useCuestionariosStore } from './useCuestionariosStore'
import { ModalAgregarCuestionario, type FormCuestionario } from './ModalAgregarCuestionario'

type CardCuestionarioProps = {
  cuestionario: CuestionarioProps
  onVer: () => void
  onEditar: () => void
  onDuplicar: () => void
  onEliminar: () => void
}

/** Un cuestionario: identidad arriba, sus cifras al medio, el link y abajo las acciones */
const CardCuestionario = ({ cuestionario: { estado, fecha, ultima_actualizacion, nombre, link, n_preguntas, preguntas_contestadas, usuarios_contestaron }, onVer, onEditar, onDuplicar, onEliminar }: CardCuestionarioProps) => {
  const acento = colorPorTexto(nombre)
  const cifras = [
    { valor: n_preguntas, label: 'Preguntas', icono: 'question' },
    { valor: usuarios_contestaron.length, label: 'Participantes', icono: 'users' },
    { valor: preguntas_contestadas, label: 'contestadas', icono: 'comentarios' },
  ] as const
  const sinPublicar = estado === 'no_publicado'
  return (
    <Card1 className="h-100" radio={15}>
      <Card1.Body className="p-4 d-flex flex-column gap-4">
          {/* Identidad: ícono, nombre y fechas; el estado arriba a la derecha */}
          <div className="d-flex align-items-start gap-3 min-w-0">
            <span className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 48, height: 48, background: acento.bg, '--cr-color': acento.fg } as CSSProperties}>
              <IconCR name="task" size={22} />
            </span>
            <div className="min-w-0">
              <div className="fw-semibold fs-5 text-truncate" title={nombre}>{nombre}</div>
              <div className="small text-muted d-flex align-items-center gap-1 mt-1" title="Fecha de creación">
                <IconCR name="calendar" size={14} />{formatDate(fecha, 'yyyy-mm-dd', 'dd MMM yyyy')}
              </div>
              <div className="small text-muted d-flex align-items-center gap-1 mt-1">
                <IconCR name="reloj" size={14} />Última actualización: {formatDate(ultima_actualizacion, 'yyyy-mm-dd', 'dd MMM yyyy')}
              </div>
            </div>
            <BadgeEstadoCuestionario estado={estado} className="ms-auto flex-shrink-0" />
          </div>

          {/* Cifras: preguntas, participantes y preguntas contestadas */}
          <Row className="g-2 text-center flex-grow-1 align-items-center">
            {cifras.map(({ valor, label, icono }) => (
              <Col key={label} xs={4}>
                <div className="bg-body-tertiary rounded-3 py-2 px-1 h-100">
                  <div className="d-flex align-items-center justify-content-center gap-2">
                    <span className="text-muted d-inline-flex"><IconCR name={icono} size={16} /></span>
                    <span className="fw-bold fs-4 lh-1">{valor}</span>
                  </div>
                  <div className="small text-muted mt-1">{label}</div>
                </div>
              </Col>
            ))}
          </Row>

          {/* Link: se lee corto, se copia y se abre. Sin publicar no tiene link público */}
          <div className="d-flex align-items-center min-w-0 border-top pt-3">
            <span className="small text-muted bg-body-tertiary rounded-pill px-3 py-1 text-truncate flex-grow-1" title={sinPublicar ? undefined : link}>
              {sinPublicar ? 'Sin publicar' : linkCorto(link)}
            </span>
            <ButtonCR title="Copiar link" aria-label="Copiar link" variant="link" disabled={sinPublicar} icon={<IconCR name="copy" size={16} />} onClick={() => copiarLink(link)} />
            <ButtonCR title="Abrir link público" aria-label="Abrir link público" variant="link" disabled={sinPublicar} icon={<IconCR name="exports" size={16} />} onClick={() => abrirLink(link)} />
          </div>

          {/* Acciones: botones blancos con sombra */}
          <div className="d-flex flex-wrap gap-1 mt-n2">
            <ButtonCR {...BOTON_BLANCO} label="Ver" title="Ver el perfil del cuestionario" icon={<IconCR name="eye" size={14} />} onClick={onVer} />
            <ButtonCR {...BOTON_BLANCO} label="Editar" icon={<IconCR name="edit" size={14} />} onClick={onEditar} />
            <ButtonCR {...BOTON_BLANCO} label="Duplicar" icon={<IconCR name="copy" size={14} />} onClick={onDuplicar} />
            <ButtonCR {...BOTON_BLANCO} label="Eliminar" className={BOTON_BLANCO.className.replace('text-dark', 'text-danger')} icon={<IconCR name="trash" size={14} className="text-danger" />} onClick={onEliminar} />
          </div>
      </Card1.Body>
    </Card1>
  )
}

/** Gestión de cuestionarios en cards (Card1) de a 3 columnas: por ahora con datos de ejemplo (el backend todavía no los guarda) */
export const App = () => {
  const navigate = useNavigate()
  const { url_modulo } = useParams()
  /** Lista de ejemplo en memoria (compartida con el perfil): agregar, duplicar y eliminar la cambian hasta recargar la página */
  const { lista, setLista } = useCuestionariosStore()
  const [buscar, setBuscar] = useState('')
  /** Estado elegido en el filtro; null = todos */
  const [filtroEstado, setFiltroEstado] = useState<EstadoCuestionario | null>(null)
  const [agregando, setAgregando] = useState(false)
  const termino = normalizeText(buscar)
  // Del más reciente al más antiguo; busca por nombre o por usuario que contestó
  const cuestionarios = [...lista]
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .filter((c) => !filtroEstado || c.estado === filtroEstado)
    .filter((c) => !termino || normalizeText(`${c.nombre} ${c.usuarios_contestaron.join(' ')}`).includes(termino))
  const cantidad = (estado: EstadoCuestionario) => lista.filter((c) => c.estado === estado).length
  const filtros = [
    { estado: null, label: `Todos (${lista.length})` },
    ...ESTADOS_CUESTIONARIO.map((estado) => ({ estado, label: `${ESTADO_CUESTIONARIO[estado].plural} (${cantidad(estado)})` })),
  ]

  /** Todavía no hay formulario de cuestionarios: solo avisa */
  const editar = () => mostrarAlerta({ variante: 'warning', concepto: 'La edición estará disponible cuando se registren cuestionarios' })

  /** Nuevo cuestionario (en memoria): sin publicar, sin preguntas ni participantes, creado hoy; abre su perfil en Preguntas */
  const agregar = (form: FormCuestionario) => {
    const hoy = formatDate(new Date(), 'yyyy-mm-dd', 'yyyy-mm-dd')
    const id = Math.max(0, ...lista.map((c) => c.id)) + 1
    setLista((actual) => [...actual, {
      ...form,
      id,
      estado: 'no_publicado',
      fecha: hoy,
      ultima_actualizacion: hoy,
      n_preguntas: 0,
      preguntas_contestadas: 0,
      usuarios_contestaron: [],
    }])
    setAgregando(false)
    mostrarAlerta({ variante: 'success', concepto: 'Cuestionario agregado (sin publicar)' })
    navigate(`/${url_modulo}/perfil-cuestionario/${id}?view-tab=preguntas`)
  }

  /** Copia sin publicar (sin participantes), creada hoy */
  const duplicar = (original: CuestionarioProps) => {
    const hoy = formatDate(new Date(), 'yyyy-mm-dd', 'yyyy-mm-dd')
    const id = Math.max(0, ...lista.map((c) => c.id)) + 1
    setLista((actual) => [...actual, {
      ...original,
      id,
      estado: 'no_publicado',
      nombre: `${original.nombre} (copia)`,
      fecha: hoy,
      ultima_actualizacion: hoy,
      preguntas_contestadas: 0,
      usuarios_contestaron: [],
    }])
    mostrarAlerta({ variante: 'success', concepto: 'Cuestionario duplicado (sin publicar)' })
  }

  const eliminar = async ({ id, nombre }: CuestionarioProps) => {
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar?',
      text: `Se eliminará el cuestionario "${nombre}".`,
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    })
    if (!isConfirmed) return
    setLista((actual) => actual.filter((c) => c.id !== id))
    mostrarAlerta({ variante: 'success', concepto: 'Eliminado con éxito' })
  }

  return (
    <div>
      <PageBreadCumb title="Gestión de cuestionarios" />
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <div className="fw-semibold">{lista.length} cuestionarios</div>
          <div className="small text-muted">Datos de ejemplo: todavía no hay cuestionarios registrados.</div>
        </div>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <div style={{ minWidth: 280 }}>
            <InputCR label="Buscar cuestionario o usuario" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
          </div>
          <ButtonCR label="Agregar cuestionario" variant="primary" icon={<IconCR name="plus" size={16} />} onClick={() => setAgregando(true)} />
        </div>
      </div>
      {/* Filtro por estado, con la cantidad de cada uno */}
      <div className="d-flex flex-wrap mb-3" role="group" aria-label="Filtrar por estado">
        {filtros.map(({ estado, label }) => (
          <ButtonCR key={label} label={label} variant={filtroEstado === estado ? 'primary' : 'outline-primary'} aria-pressed={filtroEstado === estado} onClick={() => setFiltroEstado(estado)} />
        ))}
      </div>
      {cuestionarios.length === 0 && <p className="text-center text-muted mt-4">No se encontraron cuestionarios.</p>}
      <Row className="g-3">
        {cuestionarios.map((cuestionario) => (
          <Col key={cuestionario.id} xs={12} md={6} xl={4}>
            <CardCuestionario cuestionario={cuestionario} onVer={() => navigate(`/${url_modulo}/perfil-cuestionario/${cuestionario.id}`)} onEditar={editar} onDuplicar={() => duplicar(cuestionario)} onEliminar={() => eliminar(cuestionario)} />
          </Col>
        ))}
      </Row>
      {agregando && <ModalAgregarCuestionario onGuardar={agregar} onHide={() => setAgregando(false)} />}
    </div>
  )
}
