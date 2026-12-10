import { configureStore } from "@reduxjs/toolkit";
import { usuariosSlice } from "@/pages/GestionUsuarios/store/usuariosSlice";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import { terminologiasSlice } from "@/pages/GestionTerminologias/store/terminologiasSlice";
import { colaboradoresSlice } from "@/pages/GestionColaboradores/store/colaboradoresSlice";
import { clientesSlice } from "@/pages/GestionClientes/store/clientesSlice";
import { perfilColaboradorSlice } from "@/pages/PerfilColaborador/store/perfilColaboradorSlice";
import { comentarioSlice } from "@/components/Comentario/comentarioSlice";
import { contratoColaboradorSlice } from "@/pages/PerfilColaborador/store/contratoColaboradorSlice";;
import { ContactoEmergenciaSlice } from "@/components/GestionContactoEmergencia/contactoEmergenciaSlice";
import { egresosSlice } from "@/pages/GestionEgresos/store/egresosSlice";
import { detalleEgresoSlice } from "@/pages/GestionEgresos/DetalleEgreso/store/detalleEgresoSlice";
import { detallePagoSlice } from "@/pages/GestionEgresos/DetallePago/store/detallePagoSlice";
import { tcSlice } from "@/pages/GestionTipoCambio/store/tipoCambioSlice";
import { cuentasFinancierasSlice } from "@/pages/GestionCuentasFinanciera/store/cuentasFinancieraSlice";
import { termFinanzasSlice } from "@/pages/GestionTerminologiaFinanzas/store/TermFinanzasSlice";
import { moduloSlice } from "@/pages/GestionModulos/store/moduloSlice";
import { impuestosSlice } from "@/pages/GestionImpuestos/store/ImpuestoSlice";
import { productoSlice } from "@/pages/GestionProductos/store/productoSlice";
import { entidadxuserSlice } from "@/pages/GestionEntidadxUser/store/entidadxuserSlice";
import { seccionxmodulouserSlice } from "@/pages/GestionSeccionXmodulouser/store/seccionxmodulouserSlice";
import { SeccionSlice } from "@/pages/GestionSecciones/store/seccionSlice";
import { proveedorSlice } from "@/pages/GestionProveedores/store/proveedorSlice";
import { permisoSlice } from "@/stores/permisos/permisoSlice";
import { grupoFinanzasSlice } from "@/pages/GestionTermGrupoFinanzas/store/grupoFinanzasSlice";
import { uiSlice } from "@/stores/ui/uiSlice";
import { sesionSlice } from "@/stores/sesion/sesionSlice";
import { SucursalSlice } from "@/pages/GestionSucursal/store/sucursalSlice";
import { AlmacenSlice } from "@/pages/GestionAlmacen/store/almacenSlice";
import { movProductoSlice } from "@/pages/GestionMovimientoAlmacen/store/movProductoSlice";
import { promocionSlice } from "@/pages/GestionPromociones/store/promocionSlice";
import { programaSlice } from "@/pages/GestionProgramasEntrenamiento/store/programaSlice";
import { ventaSlice } from "@/pages/PuntoVenta/store/ventaSlice";
import { dataVentaSlice } from "@/pages/DataVentas/store/dataVentaSlice";
import { SeguimientoMembresiaSlice } from "@/pages/SeguimientoMembresia/store/seguimientoMembresiaSlice";
import { agendaNutricionistaSlice } from "@/pages/AgendaNutricionista/store/agendaNutricionistaSlice";
import { extRegaloSlice } from "@/pages/GestionExtensionRegalos/store/extRegaloSlice";
import { extCongelamientoSlice } from "@/pages/GestionExtensionCongelamiento/store/extCongelamientoSlice";
import { planEntrenamientoSlice } from "@/pages/GestionPlanesEntrenamiento/store/planEntrenamientoSlice";
import { metaSlice } from "@/pages/GestionMeta/store/metaSlice";
import { reporteMetaSlice } from "@/pages/ReporteMeta/store/reporteMetaSlice";
import { reporteAsistenciaSlice } from "@/pages/ReporteAsistenciaClientes/store/reporteAsistenciaSlice";
import { reporteVentasSlice } from "@/pages/ReporteVentas/store/reporteVentasSlice";
import { comparativaVentasSlice } from "@/pages/ComparativaVentasMensuales/store/comparativaVentasSlice";
import { reporteCitasSlice } from "@/pages/ReporteCitasNutricion/store/reporteCitasSlice";
import { compromisoPagoSlice } from "@/pages/GestionCompromisosPagos/store/compromisoPagoSlice";
import { asistenciasSlice } from "@/pages/GestionAsistencias/store/asistenciasSlice";
import { modulosUsuarioSlice } from "@/pages/GestionModuloxUsuario/store/modulosUsuarioSlice";
import { ingredienteSlice } from "@/pages/GestionIngredientes/store/ingredienteSlice";
import { recetaSlice } from "@/pages/GestionRecetas/store/recetaSlice";

export const store = configureStore({
    reducer: {
    USER: usuariosSlice.reducer,
    TERMINOLOGIA: terminologiasSlice.reducer,
    COLABORADOR: colaboradoresSlice.reducer,
    CLIENTE: clientesSlice.reducer,
    MODULO: moduloSlice.reducer,
    SECCION: SeccionSlice.reducer,
    PERFIL_COLABORADOR: perfilColaboradorSlice.reducer,
    COMENTARIO: comentarioSlice.reducer,
    CONTRATO_COLABORADOR: contratoColaboradorSlice.reducer,
    CONTACTO_EMERGENCIA: ContactoEmergenciaSlice.reducer,
    EGRESO: egresosSlice.reducer,
    DETALLE_EGRESO: detalleEgresoSlice.reducer,
    DETALLE_GASTOPAGO: detallePagoSlice.reducer,
    TC: tcSlice.reducer,
    CUENTAS_FINANCIERAS: cuentasFinancierasSlice.reducer,
    IMPUESTO: impuestosSlice.reducer,
    PRODUCTO: productoSlice.reducer,
    TERM_FINANZA: termFinanzasSlice.reducer,
    ENTIDADXUSER: entidadxuserSlice.reducer,
    SECCIONXMODULOUSER: seccionxmodulouserSlice.reducer,
    PROVEEDOR: proveedorSlice.reducer,
    PERMISO: permisoSlice.reducer,
    GRUPO_FINANZAS: grupoFinanzasSlice.reducer,
    UI: uiSlice.reducer,
    SESION: sesionSlice.reducer,
    SUCURSAL: SucursalSlice.reducer,
    ALMACEN: AlmacenSlice.reducer,
    MOVPRODUCTO: movProductoSlice.reducer,
    PROMOCION: promocionSlice.reducer,
    PROGRAMA: programaSlice.reducer,
    VENTA: ventaSlice.reducer,
    DATAVENTAS: dataVentaSlice.reducer,
    SEGUIMIENTO_MEMBRESIA: SeguimientoMembresiaSlice.reducer,
    AGENDA_NUTRICIONISTA: agendaNutricionistaSlice.reducer,
    EXT_REGALO: extRegaloSlice.reducer,
    EXT_CONGELAMIENTO: extCongelamientoSlice.reducer,
    PLAN_ENTRENAMIENTO: planEntrenamientoSlice.reducer,
    META: metaSlice.reducer,
    REPORTE_META: reporteMetaSlice.reducer,
    REPORTE_ASISTENCIA: reporteAsistenciaSlice.reducer,
    REPORTE_VENTAS: reporteVentasSlice.reducer,
    COMPARATIVA_VENTAS: comparativaVentasSlice.reducer,
    REPORTE_CITAS: reporteCitasSlice.reducer,
    COMPROMISO_PAGO: compromisoPagoSlice.reducer,
    ASISTENCIAS: asistenciasSlice.reducer,
    MODULOS_USUARIO: modulosUsuarioSlice.reducer,
    INGREDIENTE: ingredienteSlice.reducer,
    RECETA: recetaSlice.reducer,
}
})

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>()

export const useAppSelector: TypedUseSelectorHook<RootState> =
  useSelector