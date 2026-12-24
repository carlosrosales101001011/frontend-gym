import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Col, Row } from 'react-bootstrap'
import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { Card1 } from '@/components/Cards/Card1/Card1'
import IconCR, { type IconName } from '@/components/Icons/IconCR'
import { mostrarAlerta } from '@/components/Alerta/alertas'
import { useTerminologiaPersona } from '@/hook/usePropiedadesStore'
import { normalizeText } from '@/helpers/strings'
import { useSesionStore } from '@/hook/useSesionStore'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import sinLogo from '@/assets/img/no-logo.png'
import { useEmpresaConfig } from './hook/useEmpresaConfig'
import { useUbicacionesEmpresa, type EstadosUbicacion, type UbicacionEmpresaProps } from './hook/useUbicacionesEmpresa'
import { ModalEmpresa } from './components/ModalEmpresa'
import { SeccionUbicaciones } from './components/SeccionUbicaciones'
import { TabsCR } from '@/components/Tabs/TabsCR'
import { TabCR } from '@/components/Tabs/TabCR'

const ID_TABS = 'config-empresa-tabs'

type TabEmpresa = 'almacenes' | 'sucursales'

type ResumenProps = { icono: IconName, titulo: string, lista: UbicacionEmpresaProps[], activos: string, onClick: () => void }

/** Cifra del resumen: cuántos hay y cuántos están activos; al hacer click abre su pestaña */
const Resumen = ({ icono, titulo, lista, activos, onClick }: ResumenProps) => (
  <button type="button" className="w-100 text-start border-0 bg-body-tertiary rounded-3 p-3 d-flex align-items-center gap-3"
    title={`Ver ${titulo.toLowerCase()}`} onClick={onClick}>
    <span className="rounded-3 bg-black d-inline-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 40, height: 40 }}>
      <IconCR name={icono} size={20} className="text-white" />
    </span>
    <span className="min-w-0 flex-grow-1">
      <span className="d-block fw-bold fs-4 lh-1">{lista.length}</span>
      <span className="d-block small text-muted mt-1">{titulo} · {lista.filter((u) => u.activo).length} {activos}</span>
    </span>
    <IconCR name="arrowRight" size={16} className="text-muted" />
  </button>
)

/** Título de una pestaña: ícono, nombre y cuántos hay */
const TituloTab = ({ icono, titulo, cantidad }: { icono: IconName, titulo: string, cantidad: number }) => (
  <span className="d-inline-flex align-items-center gap-2">
    <IconCR name={icono} size={16} />
    {titulo}
    <BadgeCR label={String(cantidad)} pastel="secondary" />
  </span>
)

/** Configuración de la empresa del usuario logueado: identidad (razón social, RUC, nombre comercial y logo), almacenes y sucursales. Todo del backend */
export const App = () => {
  const { usuario, obtenerUsuarioSesion } = useSesionStore()
  const idEmpresa = usuario?.id_empresa ?? 0
  const { empresa: empresaApi, datos: empresa, urlLogo, puedeSubirLogo, cargando: cargandoEmpresa, error: errorEmpresa, subiendoLogo, obtener: obtenerEmpresa, guardarDatos, subirLogo } = useEmpresaConfig()
  const { data: opcionesEstado, cargar: cargarEstados } = useTerminologiaPersona('estadosEntidad')
  const { data: opcionesTipo, cargar: cargarTipos } = useTerminologiaPersona('tipoSucursal')
  const idEstado = (nombre: string) => opcionesEstado.find((o) => normalizeText(o.label) === nombre)?.value
  const idActivo = idEstado('activo')
  const idInactivo = idEstado('inactivo')
  /** Ids de "Activo" e "Inactivo"; sin ellos no se puede guardar ni activar */
  const estados: EstadosUbicacion = idActivo && idInactivo ? { activo: idActivo, inactivo: idInactivo } : null
  const almacenes = useUbicacionesEmpresa('almacen', estados)
  const sucursales = useUbicacionesEmpresa('sucursal', estados)
  const opcionesSucursal = sucursales.lista.map((s) => ({ value: s.id, label: s.nombre }))

  useEffect(() => {
    cargarEstados()
    cargarTipos()
    almacenes.obtener()
    sucursales.obtener()
    // Sin sesión cargada (ej. se entró directo a la URL) se pide para saber la empresa del usuario
    if (!usuario) obtenerUsuarioSesion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // La empresa del usuario logueado (users.id_empresa)
  useEffect(() => {
    if (idEmpresa) obtenerEmpresa(idEmpresa)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idEmpresa])

  /** Al cambiar una sucursal, los almacenes muestran su nombre actualizado */
  const recargarSucursales = async <T,>(accion: Promise<T>) => {
    const resultado = await accion
    almacenes.obtener()
    return resultado
  }
  const [editandoEmpresa, setEditandoEmpresa] = useState(false)
  const inputLogo = useRef<HTMLInputElement>(null)
  const [tab, setTab] = useState<TabEmpresa>('almacenes')

  /** Desde el resumen: abre la pestaña y baja hasta ella */
  const irA = (destino: TabEmpresa) => {
    setTab(destino)
    document.getElementById(ID_TABS)?.scrollIntoView({ behavior: 'smooth' })
  }

  /** Sube el logo elegido a blob_storage (reemplaza al anterior) */
  const cambiarLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) {
      mostrarAlerta({ variante: 'warning', concepto: 'El logo tiene que ser una imagen' })
      return
    }
    subirLogo(archivo)
  }

  const copiarRuc = async () => {
    try {
      await navigator.clipboard.writeText(empresa.ruc)
      mostrarAlerta({ variante: 'success', concepto: 'RUC copiado' })
    } catch {
      mostrarAlerta({ variante: 'warning', concepto: 'No se pudo copiar el RUC' })
    }
  }

  return (
    <div>
      <PageBreadCumb title="Configuración de la empresa" />

      {/* Identidad: franja negra fina arriba, el logo y los datos en orden de importancia */}
      <Card1 className="mb-4 overflow-hidden" radio={16}>
        <div className="bg-black" style={{ height: 8 }} />
        <Card1.Body className="p-4 position-relative">
          <LoadingOverlay show={cargandoEmpresa || subiendoLogo} interno texto={subiendoLogo ? 'Subiendo logo' : 'Cargando empresa'} />
          <Row className="g-4">
            <Col xs={12} lg={8}>
              <div className="d-flex flex-column flex-sm-row align-items-center gap-4">
                {/* Logo: se cambia con el botón de la esquina */}
                <div className="position-relative flex-shrink-0">
                  <img src={urlLogo ?? sinLogo} alt={urlLogo ? `Logo de ${empresa.nombre_comercial || empresa.razon_social}` : 'Sin logo'}
                    className="rounded-4 bg-black shadow" style={{ width: 128, height: 128, objectFit: 'contain', }} />
                  <input ref={inputLogo} type="file" accept="image/*" hidden onChange={cambiarLogo} />
                  <ButtonCR title="Cambiar logo" aria-label="Cambiar logo" variant="light"
                    className="position-absolute rounded-circle shadow p-0 m-0 d-inline-flex align-items-center justify-content-center"
                    style={{ width: 34, height: 34, right: -8, bottom: -8 }} icon={<IconCR name="subir" size={16} />}
                    disabled={!puedeSubirLogo || subiendoLogo} onClick={() => inputLogo.current?.click()} />
                </div>
                <div className="min-w-0 text-center text-sm-start">
                  {/* Avisos cuando no se puede mostrar la empresa */}
                  {usuario && !idEmpresa && (
                    <BadgeCR label="Tu usuario no tiene una empresa asignada" pastel="warning" className="mb-2"
                      icon={<IconCR name="globoExclamacion" size={14} className="text-black" />} />
                  )}
                  {errorEmpresa && (
                    <BadgeCR label="No se pudo cargar la empresa" pastel="danger" className="mb-2"
                      icon={<IconCR name="globoExclamacion" size={14} className="text-black" />} />
                  )}
                  <div className="small text-muted text-uppercase fw-semibold" style={{ letterSpacing: '.06em' }}>Razón social</div>
                  <h2 className="fw-bold mb-0 text-break lh-sm">{empresa.razon_social || '—'}</h2>
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-4 mt-4">
                {/* RUC: el dato que más se copia */}
                <div className="d-inline-flex align-items-center gap-2 border rounded-pill ps-3 pe-1 py-1">
                  <span className="small text-muted fw-semibold">RUC</span>
                  <span className="fw-bold fs-5" style={{ letterSpacing: '.04em', fontVariantNumeric: 'tabular-nums' }}>{empresa.ruc || '—'}</span>
                  <ButtonCR title="Copiar RUC" aria-label="Copiar RUC" variant="link" className="m-0" icon={<IconCR name="copy" size={16} />} disabled={!empresa.ruc} onClick={copiarRuc} />
                </div>
                <div className="min-w-0">
                  <div className="small text-muted fw-semibold">Nombre comercial</div>
                  <div className="fw-semibold fs-5 text-break">
                    {empresa.nombre_comercial || <span className="text-muted fst-italic fw-normal">Sin nombre comercial</span>}
                  </div>
                </div>
              </div>
              <ButtonCR label="Editar datos" variant="primary" className="mt-4 ms-0" icon={<IconCR name="edit" size={14} />} disabled={!empresaApi} onClick={() => setEditandoEmpresa(true)} />
            </Col>

            {/* Resumen: cuántos almacenes y sucursales hay; llevan a su sección */}
            <Col xs={12} lg={4} className="d-flex flex-column gap-2 justify-content-end">
              <Resumen icono="boxes" titulo="Almacenes" lista={almacenes.lista} activos="activos" onClick={() => irA('almacenes')} />
              <Resumen icono="tienda" titulo="Sucursales" lista={sucursales.lista} activos="activas" onClick={() => irA('sucursales')} />
            </Col>
          </Row>
        </Card1.Body>
      </Card1>

      {/* Almacenes y sucursales en pestañas */}
      <div id={ID_TABS} style={{ scrollMarginTop: 80 }}>
        <TabsCR activeKey={tab} onSelect={(key) => setTab(key as TabEmpresa)} classNamePanel="pt-3">
          <TabCR eventKey="almacenes" title={<TituloTab icono="boxes" titulo="Almacenes" cantidad={almacenes.lista.length} />}>
            <SeccionUbicaciones id="almacenes" icono="boxes" titulo="Almacenes" singular="almacén" lista={almacenes.lista}
              cargando={almacenes.cargando} error={almacenes.error} guardando={almacenes.guardando} listo={!!estados}
              opcionesTipo={opcionesTipo} opcionesSucursal={opcionesSucursal}
              onGuardar={almacenes.guardar} onEliminar={almacenes.eliminar} onCambiarEstado={almacenes.cambiarEstado} onCambiarPrincipal={almacenes.cambiarPrincipal} />
          </TabCR>
          <TabCR eventKey="sucursales" title={<TituloTab icono="tienda" titulo="Sucursales" cantidad={sucursales.lista.length} />}>
            <SeccionUbicaciones id="sucursales" icono="tienda" titulo="Sucursales" singular="sucursal" femenino lista={sucursales.lista}
              cargando={sucursales.cargando} error={sucursales.error} guardando={sucursales.guardando} listo={!!estados}
              opcionesTipo={opcionesTipo}
              onGuardar={(u) => recargarSucursales(sucursales.guardar(u))} onEliminar={sucursales.eliminar}
              onCambiarEstado={sucursales.cambiarEstado} onCambiarPrincipal={sucursales.cambiarPrincipal} />
          </TabCR>
        </TabsCR>
      </div>

      {editandoEmpresa && (
        <ModalEmpresa empresa={empresa} onHide={() => setEditandoEmpresa(false)} onGuardar={guardarDatos} />
      )}
    </div>
  )
}
