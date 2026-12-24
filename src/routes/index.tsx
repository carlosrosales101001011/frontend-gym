import { Navigate, Route, Routes } from "react-router-dom";
import { ModulosHome } from "@/layouts/Home/ModulosHome";
import { AuthGuard } from "@/routes/guard/AuthGuard";
import { Login } from "@/pages/login/Login";
import { PublicGuard } from "@/routes/guard/PublicGuard";
// import { ProtectedRoutes } from "@/routes/ProtectedRoutes";
import { lazy } from "react";
import { ProfileGuard } from "@/routes/guard/ProfileGuard";
import { ProtectedRoutes } from "@/routes/ProtectedRoutes";
const FlujoCaja = lazy(() => import('@/pages/FlujoCaja'));
const PuntoVenta = lazy(()=>import('@/pages/PuntoVenta'))

// TODO: GESTIONES
const GestionTerminologias = lazy(() => import('@/pages/GestionTerminologias'));
const GestionEntradaMovProducto = lazy(() => import('@/pages/GestionEntradaMovProducto'));
const GestionSalidaMovProducto = lazy(() => import('@/pages/GestionSalidaMovProducto'));
const GestionUsuario = lazy(() => import('@/pages/GestionUsuarios'));
const GestionEgresos = lazy(() => import('@/pages/GestionEgresos'));
const GestionIngresos = lazy(() => import('@/pages/GestionIngreso'));
const GestionProductos = lazy(() => import('@/pages/GestionProductos'));
const GestionMovimientoProductos = lazy(() => import('@/pages/GestionMovimientoAlmacen'));
const GestionSucursal = lazy(() => import('@/pages/GestionSucursal'));
const GestionProveedores = lazy(() => import('@/pages/GestionProveedores'));
const GestionClientes = lazy(() => import('@/pages/GestionClientes'));
const GestionColaboradores = lazy(() => import('@/pages/GestionColaboradores'));
const GestionImpuestos = lazy(() => import('@/pages/GestionImpuestos'));
const GestionCuentasFinancieras = lazy(() => import('@/pages/GestionCuentasFinanciera'));
const GestionTC = lazy(() => import('@/pages/GestionTipoCambio'));
const GestionTermGrupoFinanzas = lazy(() => import('@/pages/GestionTermGrupoFinanzas'));
const GestionTerminologiaFinanzas = lazy(() => import('@/pages/GestionTerminologiaFinanzas'));
const GestionCompromisosPagos = lazy(() => import('@/pages/GestionCompromisosPagos'));
const GestionIngredientes = lazy(() => import('@/pages/GestionIngredientes'));
const GestionRecetas = lazy(() => import('@/pages/GestionRecetas'));
const GestionCuestionarios = lazy(() => import('@/pages/GestionCuestionarios'));
const InformacionEmpresa = lazy(() => import('@/pages/InformacionEmpresa'));
// TODO: PERFILES
const Perfil = lazy(() => import('@/pages/perfil'));
const PerfilClinico = lazy(() => import('@/pages/PerfilClinico'));
const PerfilColaborador = lazy(() => import('@/pages/PerfilColaborador/Index'));
const PerfilUser = lazy(() => import('@/pages/PerfilUser'));
const PerfilCuestionario = lazy(() => import('@/pages/PerfilCuestionario'));
// const PerfilCliente = lazy(() => import('@/pages/PerfilCliente/Index'));
//TODO: CONFIGURACIONES APROXI
const GestionModulos = lazy(() => import('@/pages/GestionModulos'));
const GestionPacientes =lazy(() => import('@/pages/GestionPacientes'));
const GestionSecciones = lazy(() => import('@/pages/GestionSecciones'));
const GestionEntidadxUser = lazy(() => import('@/pages/GestionEntidadxUser'));
const GestionSeccionXmodulouser = lazy(() => import('@/pages/GestionSeccionXmodulouser'));
const GestionSeccionXentidad = lazy(() => import('@/pages/GestionSeccionXentidad'));
const Compras = lazy(() => import('@/pages/GestionSeccionXentidad'));
const GestionAlmacen = lazy(() => import('@/pages/GestionAlmacen'));
const GestionPromociones = lazy(() => import('@/pages/GestionPromociones'));
const GestionProgramasEntrenamiento = lazy(()=>import('@/pages/GestionProgramasEntrenamiento'))
const SemanasDeProgramasEntrenamiento = lazy(() => import('@/pages/GestionPromociones'));
const Ventas = lazy(() => import('@/pages/DataVentas'));
const SeguimientoMembresia = lazy(() => import('@/pages/SeguimientoMembresia'));
const AgendaNutricionista = lazy(() => import('@/pages/AgendaNutricionista'));
const ExtensionRegalos = lazy(() => import('@/pages/GestionExtensionRegalos'));
const ExtensionCongelamiento = lazy(() => import('@/pages/GestionExtensionCongelamiento'));
const GestionPlanesEntrenamiento = lazy(() => import('@/pages/GestionPlanesEntrenamiento'));
const GestionMetas = lazy(() => import('@/pages/GestionMeta'));
const ReporteMetas = lazy(() => import('@/pages/ReporteMeta'));
const ReporteVentas = lazy(() => import('@/pages/ReporteVentas'));
const ComparativaVentasMensuales = lazy(() => import('@/pages/ComparativaVentasMensuales'));
const ReporteCitasNutricion = lazy(() => import('@/pages/ReporteCitasNutricion'));
const ModulosxUsuario = lazy(() => import('@/pages/GestionModuloxUsuario'));
const GestionAsistencias = lazy(() => import('@/pages/GestionAsistencias'));
const ReporteAsistenciasClientes = lazy(() => import('@/pages/ReporteAsistenciaClientes'));
const ReporteClientesActivos = lazy(() => import('@/pages/ReporteClientesActivos'));
const ReportePosiblesVentas = lazy(() => import('@/pages/ReportePosiblesVentas'));
const GestionSeccionesParaUsuarios = lazy(() => import('@/pages/GestionSeccionesParaUsuarios'));
const GestionTiposNotificaciones = lazy(() => import('@/pages/GestionTiposNotificaciones'));
const ConfiguracionNotificaciones = lazy(() => import('@/pages/ConfiguracionNotificaciones'));
const GestionAlergenos = lazy(() => import('@/pages/GestionAlergenos'));
const ResumenRecordatorios = lazy(() => import('@/pages/Recordatorios/ResumenRecordatorios'));
const MisRecordatorios = lazy(() => import('@/pages/Recordatorios/MisRecordatorios'));
const HistorialRecordatorios = lazy(() => import('@/pages/Recordatorios/HistorialRecordatorios'));
const ResumenTareas = lazy(() => import('@/pages/Tareas/ResumenTareas'));
const MisTareas = lazy(() => import('@/pages/Tareas/MisTareas'));
const HistorialTareas = lazy(() => import('@/pages/Tareas/HistorialTareas'));
// const InformacionEmpresa = lazy(() => import('@/pages/InformacionEmpresa'));
export const AppRoutes = () => {
  return (  
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path=":url_modulo/*" element={<ProtectedRoutes/>}>
            {/* INVENTARIO */}
            <Route path="config-empresa" element={<InformacionEmpresa/>} />
            <Route path="reporte-comparativa-ventas-mensuales" element={<ComparativaVentasMensuales/>}/>
            <Route path="ingredientes" element={<GestionIngredientes/>}/>
            <Route path="tipos-notificaciones" element={<GestionTiposNotificaciones/>}/>
            <Route path="configuracion-notificaciones" element={<ConfiguracionNotificaciones/>}/>
            <Route path="alergenos-alimentarios" element={<GestionAlergenos/>}/>
            {/* RECORDATORIOS */}
            <Route path="resumen-recordatorios" element={<ResumenRecordatorios/>}/>
            <Route path="mis-recordatorios" element={<MisRecordatorios/>}/>
            <Route path="historial-recordatorios" element={<HistorialRecordatorios/>}/>
            {/* TAREAS */}
            <Route path="resumen-tareas" element={<ResumenTareas/>}/>
            <Route path="mis-tareas" element={<MisTareas/>}/>
            <Route path="historial-tareas" element={<HistorialTareas/>}/>
            <Route path="punto-venta" element={<PuntoVenta/>}/>
            <Route path="gestion-proveedores" element={<GestionProveedores/>}/>
            <Route path="gestion-productos" element={<GestionProductos/>}/>
            <Route path="gestion-movimientos" element={<GestionMovimientoProductos/>}/>
            <Route path="entrada-productos-almacen" element={<GestionEntradaMovProducto/>}/>
            <Route path="salida-productos-almacen" element={<GestionSalidaMovProducto/>}/>
            <Route path="gestion-sucursales" element={<GestionSucursal/>}/>
            <Route path="gestion-almacen" element={<GestionAlmacen/>}/>
            <Route path="gestion-promociones" element={<GestionPromociones/>}/>
            {/*  */}
            <Route path="gestion-terminologia" element={<GestionTerminologias/>}/>
            <Route path="gestion-gasto" element={<GestionEgresos/>}/>
            <Route path="flujo-caja" element={<FlujoCaja/>}/>
            <Route path="gestion-ingreso" element={<GestionIngresos/>}/>
            <Route path="gestion-cuentas-financieras" element={<GestionCuentasFinancieras/>}/>
            <Route path="gestion-tc" element={<GestionTC/>}/>
            <Route path="gestion-impuestos" element={<GestionImpuestos/>}/>
            <Route path="terminologias-financieras" element={<GestionTermGrupoFinanzas/>}/>
            <Route path="terminologias-grupos-financieros" element={<GestionTerminologiaFinanzas/>}/>
            <Route path="gestion-modulos" element={<GestionModulos/>}/>
            <Route path="gestion-secciones" element={<GestionSecciones/>}/>
            <Route path="gestion-entidad-user" element={<GestionEntidadxUser/>}/>
            <Route path="gestion-seccion-modulouser" element={<GestionSeccionXmodulouser/>}/>
            <Route path="secciones-para-usuarios" element={<GestionSeccionesParaUsuarios/>}/>
            <Route path="gestion-seccion-entidad" element={<GestionSeccionXentidad/>}/>
            <Route path="realizar-compra" element={<Compras/>}/>
            <Route path="gestion-programas" element={<GestionProgramasEntrenamiento/>}/>
            <Route path="gestion-semanas-programas" element={<SemanasDeProgramasEntrenamiento/>}/>
            <Route path="ventas" element={<Ventas/>}/>
            <Route path="seguimiento-membresia" element={<SeguimientoMembresia/>}/>
            <Route path="agenda-nutricionista" element={<AgendaNutricionista/>}/>
            <Route path="extension-regalos" element={<ExtensionRegalos/>}/>
            <Route path="extension-congelamientos" element={<ExtensionCongelamiento/>}/>
            <Route path="programa-planes" element={<GestionPlanesEntrenamiento/>}/>
            <Route path="gestion-metas" element={<GestionMetas/>}/>
            <Route path="reporte-metas" element={<ReporteMetas/>}/>
            <Route path="reporte-ventas" element={<ReporteVentas/>}/>
            <Route path="reporte-citas-nutricion" element={<ReporteCitasNutricion/>}/>
            <Route path="compromisos-pago" element={<GestionCompromisosPagos/>}/>
            <Route path="gestion-ingredientes" element={<GestionIngredientes/>}/>
            <Route path="recetas" element={<GestionRecetas/>}/>
            <Route path="modulo-x-user" element={<ModulosxUsuario/>}/>
            <Route path="asistencia" element={<GestionAsistencias/>}/>
            <Route path="posibles-ventas" element={<ReportePosiblesVentas/>}/>
            <Route path="reporte-asistencia-clientes" element={<ReporteAsistenciasClientes/>}/>
            <Route path="reporte-clientes-activos" element={<ReporteClientesActivos/>}/>
            {/* reporte-asistencia-clientes */}
            <Route element={<ProfileGuard gestion="gestion-usuario"/>}>
              <Route path="gestion-usuario" element={<GestionUsuario/>}/>
              <Route path="perfil-usuario/:uid_person" element={<PerfilUser/>}/>
            </Route>
            <Route element={<ProfileGuard gestion="gestion-cuestionario"/>}>
              <Route path="gestion-cuestionario" element={<GestionCuestionarios/>}/>
              <Route path="perfil-cuestionario/:id" element={<PerfilCuestionario/>}/>
            </Route>
            <Route element={<ProfileGuard gestion="gestion-pacientes"/>}>
              <Route path="gestion-pacientes" element={<GestionPacientes/>}/>
              <Route path="perfil-paciente/:uid_person" element={<PerfilClinico/>}/>
            </Route>
            <Route element={<ProfileGuard gestion="gestion-clientes"/>}>
              <Route path="gestion-clientes" element={<GestionClientes/>}/>
              <Route path="perfil-cliente/:uid_person" element={<Perfil/>}/>
            </Route>
            <Route element={<ProfileGuard gestion="gestion-empleados"/>}>
                <Route path="gestion-empleados" element={<GestionColaboradores/>}/>
                <Route path="perfil-colaborador/:uid_colaborador" element={<PerfilColaborador/>}/>
            </Route>
      </Route>
      <Route element={<PublicGuard/>}>
        <Route path="login/*" element={<Login />} /> 
      </Route>
      <Route element={<AuthGuard/>}>
        <Route path="home" element={<ModulosHome />} />
      </Route>
    </Routes>
  )
}
