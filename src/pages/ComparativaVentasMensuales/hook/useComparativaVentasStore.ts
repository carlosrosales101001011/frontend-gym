import { formatDate } from '@/helpers/FormatDate'
import { useAppDispatch, useAppSelector } from '@/stores/Store'
import { useReporteVentasStore } from '@/pages/ReporteVentas/hook/useReporteVentasStore'
import { onSetDias, onSetMesComparado, onSetOrden, onSetPorFechaPago, onSetTop, type OrdenComparativa } from '../store/comparativaVentasSlice'

/** Desde cuándo se buscan los mejores meses: todo el historial */
const INICIO_HISTORIAL = '2000-01-01'

/** Día del mes válido: entero de 1 a 31 */
export const diaValido = (dia: number) => Number.isInteger(dia) && dia >= 1 && dia <= 31

export const useComparativaVentasStore = () => {
  const dispatch = useAppDispatch()
  const { anio, mes, dia_inicio, dia_corte, orden, top, porFechaPago } = useAppSelector((state) => state.COMPARATIVA_VENTAS)
  const { obtenerVentasRango } = useReporteVentasStore()

  const rangoValido = !!anio && !!mes && diaValido(dia_inicio) && diaValido(dia_corte) && dia_corte >= dia_inicio

  /** Mes que se compara con los mejores meses (yyyy-MM) */
  const mesComparado = `${anio}-${String(mes).padStart(2, '0')}`

  /** Por defecto: el mes actual, del día 1 hasta el día de hoy (solo lo que aún no tiene valor) */
  const inicializarDias = () => {
    const hoy = new Date()
    if (!anio || !mes) dispatch(onSetMesComparado({ anio: hoy.getFullYear(), mes: hoy.getMonth() + 1 }))
    if (!dia_corte) dispatch(onSetDias({ dia_inicio, dia_corte: hoy.getDate() }))
  }

  const cambiarMesComparado = (nuevo: { anio?: number, mes?: number }) => {
    dispatch(onSetMesComparado({ anio: nuevo.anio ?? anio, mes: nuevo.mes ?? mes }))
  }

  const cambiarDias = (nuevos: { dia_inicio?: number, dia_corte?: number }) => {
    dispatch(onSetDias({ dia_inicio: nuevos.dia_inicio ?? dia_inicio, dia_corte: nuevos.dia_corte ?? dia_corte }))
  }

  const cambiarOrden = (nuevo: OrdenComparativa) => dispatch(onSetOrden(nuevo))

  const cambiarTop = (nuevo: number) => dispatch(onSetTop(nuevo))

  const cambiarPorFechaPago = (valor: boolean) => dispatch(onSetPorFechaPago(valor))

  /** Ventas (o pagos, con fecha de pago) de todo el historial hasta hoy; los días se filtran al comparar */
  const obtenerVentasHistorial = () =>
    obtenerVentasRango(INICIO_HISTORIAL, formatDate(new Date(), 'yyyy-mm-dd', 'yyyy-mm-dd'), porFechaPago)

  return {
    anio, mes, mesComparado, dia_inicio, dia_corte, orden, top, porFechaPago, rangoValido,
    inicializarDias, cambiarMesComparado, cambiarDias, cambiarOrden, cambiarTop, cambiarPorFechaPago, obtenerVentasHistorial,
  }
}
