import { useEffect, useState } from 'react'
import { useTerminologiaPersona } from '@/hook/usePropiedadesStore'
import type { VentaReporteVentasProps } from '@/pages/ReporteVentas/store/reporteVentasSlice'
import { useComparativaVentasStore } from '../hook/useComparativaVentasStore'
import { DiferenciaMejoresMeses } from '../layouts/DiferenciaMejoresMeses'

/** Cuerpo de la comparativa: pide una vez las ventas de todo el historial y las comparten las cards */
export const BodyApp = () => {
  const { porFechaPago, rangoValido, obtenerVentasHistorial } = useComparativaVentasStore()
  const [ventas, setVentas] = useState<VentaReporteVentasProps[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  // Nuevo, Reinscripción, Renovación (terminología venta/cliente/tipo, como en el reporte de ventas)
  const { cargar: cargarTiposCliente, data: tiposCliente } = useTerminologiaPersona('tipoClienteVenta')

  useEffect(() => {
    cargarTiposCliente()
  }, [cargarTiposCliente])

  // Todo el historial: solo se vuelve a pedir al cambiar fecha de pago / de venta (se ignora una respuesta anterior)
  useEffect(() => {
    let vigente = true
    const cargar = async () => {
      setLoading(true)
      setError('')
      try {
        const lista = await obtenerVentasHistorial()
        if (vigente) setVentas(lista)
      } catch (e) {
        if (vigente) setError(String(e))
      } finally {
        if (vigente) setLoading(false)
      }
    }
    cargar()
    return () => { vigente = false }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [porFechaPago])

  if (!rangoValido) return null

  return (
    <DiferenciaMejoresMeses titulo="Comparativa de ventas de los mejores meses por tipo de cliente" ventas={ventas} loading={loading} error={error} tipos={tiposCliente} />
  )
}
