import { useEffect, useState, type ReactNode } from 'react'
import { Col, Row } from 'react-bootstrap'
import { TabsCR } from '@/components/Tabs/TabsCR'
import { TabCR } from '@/components/Tabs/TabCR'
import IconCR, { type IconName } from '@/components/Icons/IconCR'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import { useTerminologiaPersona } from '@/hook/usePropiedadesStore'
import { useContactoEmergenciaStore } from '@/components/GestionContactoEmergencia/useContactoEmergenciaStore'
import type { ContactoEmergenciaProps } from '@/components/GestionContactoEmergencia/contactoEmergenciaSlice'
import { formatDate } from '@/helpers/FormatDate'
import { usePerfilUsuarioContexto } from './hook/perfilUsuarioContexto'
import type { ColaboradorUsuarioProps } from './hook/usePerfilUsuario'
import { SinColaborador } from './TabsUsuario/SinColaborador'

/** Título de pestaña con ícono (toma el color del texto de la pestaña) */
const TituloTab = ({ icono, texto }: { icono: IconName, texto: string }) => (
  <span className="d-inline-flex align-items-center gap-2">
    <IconCR name={icono} size={16} className="" />
    {texto}
  </span>
)

/** Un dato de solo lectura: label chico arriba y el valor debajo ("—" si está vacío) */
const DatoTexto = ({ label, valor }: { label: string, valor?: ReactNode }) => (
  <div className="mb-3">
    <div className="small text-muted">{label}</div>
    <div className="fw-semibold text-break">{valor || <span className="opacity-50 fw-normal">—</span>}</div>
  </div>
)

/** Texto de la opción elegida de una terminología ('' si no hay o todavía no cargó) */
const textoOpcion = (opciones: { value: unknown, label: string }[], id?: number | string) =>
  id === undefined || id === null || id === '' ? '' : opciones.find((o) => String(o.value) === String(id))?.label ?? ''

/** Pestaña "Datos" de solo lectura: los datos personales del colaborador del usuario */
const TabDatosLectura = ({ colaborador }: { colaborador: ColaboradorUsuarioProps }) => {
  const { data: generos, cargar: cargarGeneros } = useTerminologiaPersona('GeneroPersona')
  const { data: estadosCiviles, cargar: cargarEstadosCiviles } = useTerminologiaPersona('EstadoCivilPersona')
  const { data: tiposDocumento, cargar: cargarTiposDocumento } = useTerminologiaPersona('TipoDeDocumentoPersona')
  const { data: distritosCallao, cargar: cargarDistritosCallao } = useTerminologiaPersona('distritosCallao')
  const { data: distritosLima, cargar: cargarDistritosLima } = useTerminologiaPersona('distritosLima')

  useEffect(() => {
    cargarGeneros()
    cargarEstadosCiviles()
    cargarTiposDocumento()
    cargarDistritosCallao()
    cargarDistritosLima()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const c = colaborador
  const nacimiento = c.fecha_nacimiento ? formatDate(c.fecha_nacimiento.slice(0, 10), 'yyyy-mm-dd', 'd MMMM yyyy') : ''
  return (
    <Row className="m-2">
      <Col sm={6} lg={4}><DatoTexto label="Nombres" valor={c.nombres} /></Col>
      <Col sm={6} lg={4}><DatoTexto label="Apellido paterno" valor={c.apellido_paterno} /></Col>
      <Col sm={6} lg={4}><DatoTexto label="Apellido materno" valor={c.apellido_materno} /></Col>
      <Col sm={6} lg={4}><DatoTexto label="Fecha de nacimiento" valor={nacimiento} /></Col>
      <Col sm={6} lg={4}><DatoTexto label="Género" valor={textoOpcion(generos, c.id_genero)} /></Col>
      <Col sm={6} lg={4}><DatoTexto label="Estado civil" valor={textoOpcion(estadosCiviles, c.id_estado_civil)} /></Col>
      <Col sm={6} lg={4}><DatoTexto label="Tipo de documento" valor={textoOpcion(tiposDocumento, c.id_tipo_documento)} /></Col>
      <Col sm={6} lg={4}><DatoTexto label="N° de documento" valor={c.numero_documento} /></Col>
      <Col sm={6} lg={4}><DatoTexto label="Teléfono" valor={c.telefono} /></Col>
      <Col sm={6} lg={4}><DatoTexto label="Distrito" valor={textoOpcion([...distritosCallao, ...distritosLima], c.id_distrito)} /></Col>
      <Col sm={12} lg={8}><DatoTexto label="Dirección" valor={c.direccion} /></Col>
      <Col sm={6} lg={6}><DatoTexto label="Email personal" valor={c.email_personal} /></Col>
      <Col sm={6} lg={6}><DatoTexto label="Email corporativo" valor={c.email_corporativo} /></Col>
    </Row>
  )
}

/** "Nombres Apellido_paterno Apellido_materno" del contacto */
const nombreContacto = (contacto: ContactoEmergenciaProps) =>
  [contacto.nombres, contacto.apellido_paterno, contacto.apellido_materno].filter(Boolean).join(' ')

/** Pestaña "Emergencia" de solo lectura: los contactos de emergencia del colaborador */
const TabEmergenciaLectura = ({ uid }: { uid: string }) => {
  const { contactosEmergencia, obtenerContactosEmergencia } = useContactoEmergenciaStore(uid)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    obtenerContactosEmergencia().finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid])

  return (
    <div className="position-relative m-2" style={{ minHeight: 120 }}>
      <LoadingOverlay show={cargando} interno texto="Cargando contactos" />
      {!cargando && contactosEmergencia.length === 0 && <p className="text-muted m-2">No tienes contactos de emergencia registrados.</p>}
      {!cargando && contactosEmergencia.map((contacto) => (
        <div key={contacto.id} className="card-mode-actual rounded p-3 mb-2">
          <Row>
            <Col sm={6} lg={4}><DatoTexto label="Nombres y apellidos" valor={nombreContacto(contacto)} /></Col>
            <Col sm={6} lg={4}><DatoTexto label="Parentesco" valor={contacto.label_cargo || contacto.tipoPariente?.valor} /></Col>
            <Col sm={6} lg={4}><DatoTexto label="Teléfono" valor={contacto.telefono} /></Col>
            <Col sm={6} lg={4}><DatoTexto label="Email" valor={contacto.email} /></Col>
            <Col sm={12} lg={8}><DatoTexto label="Observación" valor={contacto.observacion} /></Col>
          </Row>
        </div>
      ))}
    </div>
  )
}

/**
 * Pestañas del modal "Mi perfil": solo Datos y Emergencia, como texto (sin editar).
 * La pestaña elegida no va en la URL: el modal se abre sobre el home.
 */
export const CardContenedorLectura = () => {
  const [activa, setActiva] = useState('datos')
  const colaborador = usePerfilUsuarioContexto().perfil?.colaborador

  return (
    <TabsCR id="mi-perfil-tabs" activeKey={activa} onSelect={setActiva}>
      <TabCR eventKey="datos" title={<TituloTab icono="user" texto="Datos" />}>
        {activa === 'datos' && (colaborador ? <TabDatosLectura key={colaborador.id} colaborador={colaborador} /> : <SinColaborador />)}
      </TabCR>
      <TabCR eventKey="emergencia" title={<TituloTab icono="contactoTelefono" texto="Emergencia" />}>
        {activa === 'emergencia' && (
          !colaborador ? <SinColaborador />
            : colaborador.uid_contactoEmergencia ? <TabEmergenciaLectura uid={colaborador.uid_contactoEmergencia} />
              : <p className="small opacity-75 m-3">No tienes contactos de emergencia habilitados.</p>
        )}
      </TabCR>
    </TabsCR>
  )
}
