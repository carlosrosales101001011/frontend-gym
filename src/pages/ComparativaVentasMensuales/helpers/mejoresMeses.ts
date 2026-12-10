import { montoVendidoVenta } from '@/pages/ReporteVentas/helpers/resumenVentas'
import { ID_TODOS, type VentaReporteVentasProps } from '@/pages/ReporteVentas/store/reporteVentasSlice'
import type { MedidaReporte } from '@/components/ReporteBarras/medidaReporte'
import type { OrdenComparativa } from '../store/comparativaVentasSlice'

/** Un mes con lo vendido (o la cantidad de ventas) del día de inicio al de corte y el avance del mes elegido frente a él */
export type MesComparado = {
  /** yyyy-MM */
  mes: string
  /** Monto (S/) o cantidad de ventas, según la medida */
  valor: number
  /** Lo que lleva el mes elegido sobre el valor de este mes (85 = 85 %); null si este mes no vendió */
  avance: number | null
}

const redondear = (valor: number, decimales: number) => Math.round(valor * 10 ** decimales) / 10 ** decimales

/** Sin programa ni plan: todas las membresías (como "Total vendido" del reporte de ventas) */
const SIN_FILTRO = { idPrograma: ID_TODOS, idPlan: ID_TODOS }

/** Fecha que cuenta de la fila (yyyy-MM-dd): la del pago con fecha de pago, si no la de la venta */
const fechaFila = (venta: VentaReporteVentasProps) => venta.pago?.fecha_pago ?? venta.fecha_venta.slice(0, 10)

type OpcionesComparacion = {
  dia_inicio: number
  dia_corte: number
  /** Cuántos mejores meses; 0 = todos */
  top: number
  orden: OrdenComparativa
  /** Mes que se compara (yyyy-MM) */
  mesComparado: string
  /** monto: lo vendido; cantidad: número de ventas (una venta con varios pagos en el mes cuenta una vez) */
  medida: MedidaReporte
}

/**
 * Membresías vendidas (monto o cantidad de ventas) de cada mes, solo del día de inicio al de corte, y los mejores
 * meses por esa medida (sin el elegido) con el avance del mes elegido frente a cada uno. El orden se aplica al valor.
 */
export const compararMejoresMeses = (ventas: VentaReporteVentasProps[], { dia_inicio, dia_corte, top, orden, mesComparado, medida }: OpcionesComparacion) => {
  const montoPorMes = new Map<string, number>()
  /** Ids de venta de cada mes: con fecha de pago, una venta con dos pagos en el mes son dos filas */
  const idsPorMes = new Map<string, Set<number>>()
  ventas.forEach((venta) => {
    const fecha = fechaFila(venta)
    const dia = Number(fecha.slice(8, 10))
    if (dia < dia_inicio || dia > dia_corte) return
    const mes = fecha.slice(0, 7)
    montoPorMes.set(mes, (montoPorMes.get(mes) ?? 0) + montoVendidoVenta(venta, SIN_FILTRO))
    idsPorMes.set(mes, (idsPorMes.get(mes) ?? new Set<number>()).add(venta.id))
  })

  const valorDe = (mes: string) => (medida === 'monto' ? redondear(montoPorMes.get(mes) ?? 0, 2) : idsPorMes.get(mes)?.size ?? 0)
  const actual = valorDe(mesComparado)
  const mejores: MesComparado[] = [...montoPorMes.keys()]
    .filter((mes) => mes !== mesComparado)
    .map((mes) => {
      const valor = valorDe(mes)
      return { mes, valor, avance: valor > 0 ? redondear((actual / valor) * 100, 1) : null }
    })
    .sort((a, b) => b.valor - a.valor)
    .slice(0, top || undefined)

  return { actual, mejores: orden === 'asc' ? mejores.reverse() : mejores }
}
