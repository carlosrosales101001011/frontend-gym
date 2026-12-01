import type { OpcionesSelect } from "@/types/props";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { format } from "date-fns";
import type { ItemResultado } from "@/components/ModalSearching/ModalSearching";

export type PersonaProps = {
  id: number;
  uid: string;
  id_tipo: number;
  id_tipo_documento: number;
  numero_documento: string;
  nombres: string;
  apodo: string;
  apellido_paterno: string;
  apellido_materno: string;
  telefono: string;
  email_personal: string;
  email_corporativo: string;
  uid_avatar?: string;
  url_avatar?: string;
}
export type DetalleMembresiaVentaProps = {
  id_programa: number;
  id_plan: number;
  id_horario: number;
  fecha_inicio: string;
  label_programa: string;
  label_horario: string;
  label_nmeses: string;
  label_precio: string;
  fecha_fin: string;
  /** Precio del plan − descuento */
  montoTotal: number;
  montoDescuento: number;
  /** Precio del plan */
  montoSinDescuento: number;
  /** Descuento máximo del plan (0 = sin límite); solo para validar, no se envía */
  max_descuento_plan: number;
}

export type DetalleProductoVentaProps = {
  id_producto: number;
  cantidad: number;
  label_producto: string;
  precio_unitario_producto: string;
  stock_actual?: number;
  url_avatar?: string;
  montoTotal: number;
  precio_unitario?:number;
}

export type DetallePagoVentaProps = {
  id_forma_pago: number;
  montoPagos: number;
  /** yyyy-MM-dd; al guardar se le suma la hora actual */
  fecha_pago: string;
}

export type VentaProps ={
  /** Fecha de la venta (yyyy-MM-dd); por defecto hoy. Al registrar se le suma la hora actual */
  fecha_venta: string;
  id_cli: number;
  /** Tipo de cliente (terminología venta/cliente/tipo); 0 = sin elegir */
  id_tipo_cli: number;
  id_empl: number;
  id_tipo_comprobante: number;
  n_comprobante: string;
  id_origen: number;
  id_sucursal: number;
  observacion: string;
  montoTotal: number;
  detalleventa_membresias: DetalleMembresiaVentaProps;
  detalleventa_productos: DetalleProductoVentaProps[];
  detalleventa_pagos: DetallePagoVentaProps[];
}

export type ProgramaProps = {
  id: number;
  uid_avatar?: string;
  url_avatar?: string;
  nombre: string;
  sigla: string;
  descripcion: string;
  minutos: number;
  estado: boolean;
}

export type PlanProps = {
  id: number;
  nMeses: number;
  precioTotal: number;
  id_tipo_tarifa: number;
  label_tipo_tarifa: string;
  /** Monto máximo de descuento al vender el plan (0 = sin límite). Decimal: puede llegar como string */
  max_descuento?: number | string;
  estado: boolean;
}

export type HorariosProps = {
  id: number;
  horarioInicio: string;
  horarioFin: string;
  label_empl: string;
  is_lunes: boolean;
  is_martes: boolean;
  is_miercoles: boolean;
  is_jueves: boolean;
  is_viernes: boolean;
  is_sabado: boolean;
  is_domingo: boolean;
}

export type DataVentaProps = {
  id:number;
  label_nombres_apellidos_empl: string,
  label_nombres_apellidos_cli: string,
  montoTotal_membresia: number;
  montoTotal_productos: number;
  montoPagos:number;
  label_origen: string,
  label_tipo_comprobante: string,
  n_comprobante: string,
  observacion: string
};
export type ProductoProps = {
  id: number;
  nombre: string;
  uid_avatar?: string;
  url_avatar?: string;
  stock_actual?: number;
  precio_venta_actual?: number;
  label_categoria?: string;
  label_marca?: string;
  label_unidadMedida?: string;
}

export type SucursalProps = {
  id: number,
  nombre: string,
}
export type PersonaState = {
  personas: PersonaProps[],
  persona: PersonaProps,
  venta: VentaProps,
  sucursales: OpcionesSelect[],
  clienteSeleccionado: ItemResultado | null,
  asesorSeleccionado: ItemResultado | null,
  programas: ProgramaProps[],
  planes: PlanProps[],
  idProgramaSeleccionado: number | null,
  productos: ProductoProps[],
  horarios: OpcionesSelect[],
  dataVentas: DataVentaProps[],
  /** Venta repetida con membresía: al entrar al paso 2 se avisa "Verificar la membresía" (una sola vez) */
  avisoVerificarMembresia: boolean
}

export const initialPersona: PersonaProps = {
  id: 0,
  uid: '',
  id_tipo: 0,
  id_tipo_documento: 0,
  numero_documento: '',
  nombres: '',
  apodo: '',
  apellido_paterno: '',
  apellido_materno: '',
  telefono: '',
  email_personal: '',
  email_corporativo: '',
  uid_avatar: '',
  url_avatar: '',
}
const initialDetalleMembresia: DetalleMembresiaVentaProps = {
  id_programa: 0,
  id_plan: 0,
  id_horario: 0,
  fecha_inicio: '',
  // labels
  label_programa: '',
  label_horario: '',
  label_nmeses: '',
  label_precio: '',
  fecha_fin: '',
  montoTotal: 0,
  montoDescuento: 0,
  montoSinDescuento: 0,
  max_descuento_plan: 0,
}

/** Sucursal con la que arranca cada venta nueva (se puede cambiar en el formulario) */
export const ID_SUCURSAL_POR_DEFECTO = 1003

export const initialVenta: VentaProps = {
  fecha_venta: '',
  id_cli: 0,
  id_empl: 0,
  id_tipo_comprobante: 0,
  id_tipo_cli: 0,
  n_comprobante: '',
  id_origen: 0,
  id_sucursal: ID_SUCURSAL_POR_DEFECTO,
  observacion: '',
  montoTotal: 0,
  detalleventa_membresias: initialDetalleMembresia,
  detalleventa_productos: [],
  detalleventa_pagos: [],
}
/** Venta vacía con la fecha de hoy (se calcula al momento: la página puede quedar abierta de un día a otro) */
export const ventaNueva = (): VentaProps => ({ ...initialVenta, fecha_venta: format(new Date(), 'yyyy-MM-dd') })

/** Campos simples de la venta que se editan en "Información de la venta" */
export type CampoVenta = 'fecha_venta' | 'id_origen' | 'id_sucursal' | 'id_tipo_comprobante' | 'id_tipo_cli' | 'n_comprobante' | 'observacion'

export const initialStateVenta: PersonaState = {
  personas: [],
  persona: initialPersona,
  venta: ventaNueva(),
  sucursales: [],
  clienteSeleccionado: null,
  asesorSeleccionado: null,
  programas: [],
  horarios: [],
  planes: [],
  idProgramaSeleccionado: null,
  productos: [],
  dataVentas: [],
  avisoVerificarMembresia: false,
};

export const ventaSlice = createSlice({
  name: "VENTA",
  initialState: initialStateVenta,
  reducers: {
    addPersona: (state, action: PayloadAction<PersonaProps>) => {
      state.persona = action.payload;
    },
    onSetDataPersona: (state, action: PayloadAction<PersonaProps[]>) => {
      state.personas = action.payload;
    },
    onSetDataOpcionesSucursales: (state, action: PayloadAction<OpcionesSelect[]>)=>{
      state.sucursales = action.payload;
    },
    onSetClienteSeleccionado: (state, action: PayloadAction<ItemResultado | null>) => {
      state.clienteSeleccionado = action.payload;
      state.venta.id_cli = action.payload?.id ?? 0;
    },
    onSetAsesorSeleccionado: (state, action: PayloadAction<ItemResultado | null>) => {
      state.asesorSeleccionado = action.payload;
      state.venta.id_empl = action.payload?.id ?? 0;
    },
    onActualizarVentaCampo: (state, action: PayloadAction<{ name: CampoVenta, value: string | number }>) => {
      const { name, value } = action.payload;
      (state.venta[name] as string | number) = value;
    },
    onSetDataProgramas: (state, action: PayloadAction<ProgramaProps[]>) => {
      state.programas = action.payload;
    },
    onSetDataPlanes: (state, action: PayloadAction<PlanProps[]>) => {
      state.planes = action.payload;
    },
    onSetDataHorario: (state, action: PayloadAction<OpcionesSelect[]>) => {
      state.horarios = action.payload;
    },
    // Cambiar de programa no quita la membresía del carrito: solo se reemplaza al elegir
    // otro plan, o se quita con el tacho (onQuitarMembresiaVenta)
    onSetProgramaSeleccionado: (state, action: PayloadAction<number | null>) => {
      if (state.idProgramaSeleccionado === action.payload) return;
      state.idProgramaSeleccionado = action.payload;
      state.planes = [];
      state.horarios = [];
    },
    onSetDataProductos: (state, action: PayloadAction<ProductoProps[]>) => {
      state.productos = action.payload;
    },
    onSetMembresiaVenta: (state, action: PayloadAction<DetalleMembresiaVentaProps>) => {
      state.venta.detalleventa_membresias = action.payload;
    },
    onQuitarMembresiaVenta: (state) => {
      state.venta.detalleventa_membresias = initialDetalleMembresia;
      state.idProgramaSeleccionado = null;
      state.planes = [];
    },
    onAgregarProductoVenta: (state, action: PayloadAction<ProductoProps>) => {
      const producto = action.payload;
      const existente = state.venta.detalleventa_productos.find((item) => item.id_producto === producto.id);
      if (existente) {
        const maxStock = producto.stock_actual ?? existente.cantidad + 1;
        existente.cantidad = Math.min(existente.cantidad + 1, maxStock);
        existente.montoTotal = existente.cantidad * Number(existente.precio_unitario_producto);
      } else {
        const precioUnitario = producto.precio_venta_actual ?? 0;
        state.venta.detalleventa_productos.push({
          id_producto: producto.id,
          cantidad: 1,
          label_producto: producto.nombre,
          precio_unitario_producto: precioUnitario.toString(),
          stock_actual: producto.stock_actual,
          url_avatar: producto.url_avatar,
          montoTotal: precioUnitario,
        });
      }
    },
    onSumarProductoVenta: (state, action: PayloadAction<number>) => {
      const item = state.venta.detalleventa_productos.find((producto) => producto.id_producto === action.payload);
      if (item) {
        const maxStock = item.stock_actual ?? item.cantidad + 1;
        item.cantidad = Math.min(item.cantidad + 1, maxStock);
        item.montoTotal = item.cantidad * Number(item.precio_unitario_producto);
      }
    },
    /** Resta 1 a la cantidad; si llega a 0, el producto se quita de la venta */
    onRestarProductoVenta: (state, action: PayloadAction<number>) => {
      const item = state.venta.detalleventa_productos.find((producto) => producto.id_producto === action.payload);
      if (!item) return;
      if (item.cantidad <= 1) {
        state.venta.detalleventa_productos = state.venta.detalleventa_productos.filter((producto) => producto.id_producto !== action.payload);
        return;
      }
      item.cantidad -= 1;
      item.montoTotal = item.cantidad * Number(item.precio_unitario_producto);
    },
    onQuitarProductoVenta: (state, action: PayloadAction<number>) => {
      state.venta.detalleventa_productos = state.venta.detalleventa_productos.filter((producto) => producto.id_producto !== action.payload);
    },
    onAgregarPagoVenta: (state, action: PayloadAction<DetallePagoVentaProps>) => {
      state.venta.detalleventa_pagos = state.venta.detalleventa_pagos.filter((pago) => pago.id_forma_pago !== action.payload.id_forma_pago);
      state.venta.detalleventa_pagos.push(action.payload);
    },
    onActualizarPagoVenta: (state, action: PayloadAction<{ index: number, name: 'id_forma_pago' | 'montoPagos', value: number }>) => {
      const { index, name, value } = action.payload;
      state.venta.detalleventa_pagos[index][name] = value;
    },
    onEliminarPagoVenta: (state, action: PayloadAction<number>) => {
      state.venta.detalleventa_pagos.splice(action.payload, 1);
    },
    onResetVenta: (state) => {
      state.venta = ventaNueva();
      state.clienteSeleccionado = null;
      state.asesorSeleccionado = null;
      state.idProgramaSeleccionado = null;
      state.planes = [];
      state.horarios = [];
      state.avisoVerificarMembresia = false;
    },
    /** "Repetir venta": carga la venta armada (mismo cliente) con su asesor y el programa de su membresía */
    onRepetirVenta: (state, action: PayloadAction<{ venta: VentaProps, asesor: ItemResultado | null }>) => {
      const { venta, asesor } = action.payload;
      state.venta = venta;
      state.asesorSeleccionado = asesor;
      state.idProgramaSeleccionado = venta.detalleventa_membresias.id_programa || null;
      state.planes = [];
      state.horarios = [];
      state.avisoVerificarMembresia = !!venta.detalleventa_membresias.id_programa;
    },
    onOcultarAvisoVerificarMembresia: (state) => {
      state.avisoVerificarMembresia = false;
    },
    onSetDataVentas: (state, action: PayloadAction<DataVentaProps[]>)=>{
      state.dataVentas = action.payload;
    },
    onSetDataVentasMembresias: (state, action: PayloadAction<DataVentaProps[]>)=>{
      state.dataVentas = action.payload;
    },


  },
});

export const {
  onSetDataVentasMembresias,
  onSetDataVentas,
  addPersona,
  onSetDataHorario,
  onSetDataPersona,
  onSetDataOpcionesSucursales,
  onSetClienteSeleccionado,
  onSetAsesorSeleccionado,
  onActualizarVentaCampo,
  onSetDataProgramas,
  onSetDataPlanes,
  onSetProgramaSeleccionado,
  onSetDataProductos,
  onSetMembresiaVenta,
  onQuitarMembresiaVenta,
  onAgregarProductoVenta,
  onSumarProductoVenta,
  onRestarProductoVenta,
  onQuitarProductoVenta,
  onAgregarPagoVenta,
  onActualizarPagoVenta,
  onEliminarPagoVenta,
  onResetVenta,
  onRepetirVenta,
  onOcultarAvisoVerificarMembresia,
} = ventaSlice.actions;
