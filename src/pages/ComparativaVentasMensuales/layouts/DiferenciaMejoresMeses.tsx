import { useMemo, useState, type CSSProperties } from 'react'
import { Table } from 'react-bootstrap'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import { formatDate } from '@/helpers/FormatDate'
import { formatearMedida, type MedidaReporte } from '@/components/ReporteBarras/medidaReporte'
import type { OpcionesSelect } from '@/types/props'
import type { VentaReporteVentasProps } from '@/pages/ReporteVentas/store/reporteVentasSlice'
import { useComparativaVentasStore } from '../hook/useComparativaVentasStore'
import { compararMejoresMeses, type MesComparado } from '../helpers/mejoresMeses'

/** Columna del mes elegido: fija a la derecha al desplazar la tabla (con el fondo de la card para tapar lo de atrás) */
const COLUMNA_FIJA: CSSProperties = { position: 'sticky', right: 0, zIndex: 1, backgroundColor: 'var(--cr-card)', boxShadow: 'inset 2px 0 0 var(--bs-primary)' }

/** Opción "Todos" del tipo de cliente: sin filtrar */
const TODOS = 0

/** "diciembre 2026" de un yyyy-MM */
const nombreMes = (mes: string) => formatDate(`${mes}-01`, 'yyyy-mm-dd', 'MMMM yyyy')

type TablaMejoresMesesProps = {
  mejores: MesComparado[]
  /** Valor del mes elegido (última columna, fija) */
  actual: number
  mesComparado: string
  medida: MedidaReporte
}

/**
 * Mejores meses en la primera fila (y el mes elegido al final, fijo a la derecha); abajo su valor (ventas en S/ o
 * cantidad) y el porcentaje de avance del mes elegido frente a cada uno
 */
const TablaMejoresMeses = ({ mejores, actual, mesComparado, medida }: TablaMejoresMesesProps) => (
  <Table responsive bordered size="sm" className="mb-0 align-middle text-center" style={{ fontSize: '14px' }}>
    <thead>
      <tr>
        <th className="text-start">Mejores meses</th>
        {mejores.map(({ mes }) => <th key={mes} className="text-capitalize">{nombreMes(mes)}</th>)}
        {/* Última columna: el mes elegido en el header */}
        <th className="text-capitalize" style={COLUMNA_FIJA}>{nombreMes(mesComparado)}</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th className="text-start">{medida === 'monto' ? 'Ventas' : 'Cantidad'}</th>
        {mejores.map(({ mes, valor }) => <td key={mes}>{formatearMedida(valor, medida)}</td>)}
        <td className="fw-bold" style={COLUMNA_FIJA}>{formatearMedida(actual, medida)}</td>
      </tr>
      <tr>
        {/* Cuánto lleva el mes elegido de lo que hizo ese mes */}
        <th className="text-start">Porcentaje</th>
        {mejores.map(({ mes, avance }) => <td key={mes}>{avance === null ? '—' : `${avance}%`}</td>)}
        <td style={COLUMNA_FIJA}>—</td>
      </tr>
    </tbody>
  </Table>
)

type DiferenciaMejoresMesesProps = {
  titulo: string
  /** Ventas de todo el historial (se piden una vez para todas las cards) */
  ventas: VentaReporteVentasProps[]
  loading: boolean
  error: string
  /** Tipos de cliente (Nuevo, Reinscripción, Renovación) del select; además está "Todos" */
  tipos: OpcionesSelect[]
}

/**
 * Card "Comparativa de ventas de los mejores meses": los mejores meses de membresías (de todo el
 * historial, contando solo del día de inicio al de corte) en la primera fila; abajo sus ventas y el porcentaje
 * de avance del mes elegido (año y mes del header) frente a cada uno. Debajo, el comparativo de cantidad de ventas
 * (sus propios mejores meses). El select filtra por tipo de cliente (por defecto todos).
 */
export const DiferenciaMejoresMeses = ({ titulo, ventas, loading, error, tipos }: DiferenciaMejoresMesesProps) => {
  const { mesComparado, dia_inicio, dia_corte, orden, top } = useComparativaVentasStore()
  /** Tipo de cliente elegido; TODOS = sin filtrar */
  const [idTipo, setIdTipo] = useState(TODOS)
  const opcionesTipo = useMemo(() => [{ value: TODOS, label: 'Todos' }, ...tipos], [tipos])

  const { porMonto, porCantidad } = useMemo(() => {
    const delTipo = idTipo === TODOS ? ventas : ventas.filter((venta) => venta.id_tipo_cli === idTipo)
    const opciones = { dia_inicio, dia_corte, top, orden, mesComparado }
    return {
      porMonto: compararMejoresMeses(delTipo, { ...opciones, medida: 'monto' }),
      porCantidad: compararMejoresMeses(delTipo, { ...opciones, medida: 'cantidad' }),
    }
  }, [ventas, idTipo, dia_inicio, dia_corte, top, orden, mesComparado])

  return (
    // Mismo card que los de ReporteVentas
    <div className="card-mode-actual rounded p-3 mb-3 position-relative" style={{ minHeight: 160 }}>
      <LoadingOverlay texto="Cargando ventas..." show={loading} interno />
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <h5 className="fw-bold mb-0">{titulo}</h5>
        <div style={{ minWidth: 220 }}>
          {/* key: InputSelectCR no es controlado; se rearma cuando llegan los tipos */}
          <InputSelectCR key={tipos.length} label="Tipo de cliente" name="tipo_cliente" options={opcionesTipo} defaultValue={String(idTipo)}
            onChange={(e) => setIdTipo(Number(e.target.value) || TODOS)} />
        </div>
      </div>
      {error && <div className="text-danger small">No se pudieron cargar las ventas: {error}</div>}
      {!error && !loading && porMonto.mejores.length === 0 && <div className="text-muted small">No hay ventas de meses anteriores en esos días.</div>}
      {!error && porMonto.mejores.length > 0 && (
        <>
          <TablaMejoresMeses {...porMonto} mesComparado={mesComparado} medida="monto" />
          <h6 className="fw-bold mt-4 mb-2">Comparativo de cantidad de los mejores meses</h6>
          <TablaMejoresMeses {...porCantidad} mesComparado={mesComparado} medida="cantidad" />
        </>
      )}
    </div>
  )
}
