import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** Orden de los meses en la comparativa (por sus ventas) */
export type OrdenComparativa = 'desc' | 'asc';

/** Para el seleccionable (InputSelectCR trabaja con valores numéricos: la posición) */
export const ORDENES_COMPARATIVA: OrdenComparativa[] = ['desc', 'asc'];
export const OPCIONES_ORDEN = [
  { value: 0, label: 'Descendente' },
  { value: 1, label: 'Ascendente' },
];

/** Cuántos mejores meses se muestran; 0 = todos */
export const OPCIONES_TOP = [
  { value: 3, label: 'Top 3' },
  { value: 5, label: 'Top 5' },
  { value: 10, label: 'Top 10' },
  { value: 0, label: 'Todos' },
];

/** Meses del año para el seleccionable (1 = enero) */
export const OPCIONES_MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
  .map((label, i) => ({ value: i + 1, label }));

/** Años para el seleccionable: del actual a 10 años atrás */
export const OPCIONES_ANIO = Array.from({ length: 11 }, (_, i) => new Date().getFullYear() - i)
  .map((anio) => ({ value: anio, label: String(anio) }));

// Filtros del header de la comparativa de ventas mensuales (estado propio de este reporte)
export type ComparativaVentasState = {
  /** Año del mes que se compara con los mejores meses; 0 hasta que se inicializa con hoy */
  anio: number,
  /** Mes (1 a 12) que se compara con los mejores meses; 0 hasta que se inicializa con hoy */
  mes: number,
  /** Día del mes desde el que se suma cada mes (1 a 31) */
  dia_inicio: number,
  /** Día del mes hasta el que se suma cada mes (1 a 31); 0 hasta que se inicializa con hoy */
  dia_corte: number,
  orden: OrdenComparativa,
  /** Cuántos mejores meses se muestran (3, 5, 10); 0 = todos */
  top: number,
  /** true: los días se aplican a la fecha de pago (por defecto); false: a la fecha de venta */
  porFechaPago: boolean,
};

export const initialStateComparativaVentas: ComparativaVentasState = {
  anio: 0,
  mes: 0,
  dia_inicio: 1,
  dia_corte: 0,
  orden: 'desc',
  top: 3,
  porFechaPago: true,
};

export const comparativaVentasSlice = createSlice({
  name: 'COMPARATIVA_VENTAS',
  initialState: initialStateComparativaVentas,
  reducers: {
    onSetMesComparado: (state, action: PayloadAction<{ anio: number, mes: number }>) => {
      state.anio = action.payload.anio;
      state.mes = action.payload.mes;
    },
    onSetDias: (state, action: PayloadAction<{ dia_inicio: number, dia_corte: number }>) => {
      state.dia_inicio = action.payload.dia_inicio;
      state.dia_corte = action.payload.dia_corte;
    },
    onSetOrden: (state, action: PayloadAction<OrdenComparativa>) => {
      state.orden = action.payload;
    },
    onSetTop: (state, action: PayloadAction<number>) => {
      state.top = action.payload;
    },
    onSetPorFechaPago: (state, action: PayloadAction<boolean>) => {
      state.porFechaPago = action.payload;
    },
  },
});

export const { onSetMesComparado, onSetDias, onSetOrden, onSetTop, onSetPorFechaPago } = comparativaVentasSlice.actions;
