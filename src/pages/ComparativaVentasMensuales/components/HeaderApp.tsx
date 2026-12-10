import { useEffect } from 'react'
import { Col, Row } from 'react-bootstrap'
import { InputCR } from '@/components/TextFields/InputCR'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import InputSwitchCR from '@/components/TextFields/InputSwitchCR'
import { diaValido, useComparativaVentasStore } from '../hook/useComparativaVentasStore'
import { OPCIONES_ANIO, OPCIONES_MES, OPCIONES_ORDEN, OPCIONES_TOP, ORDENES_COMPARATIVA } from '../store/comparativaVentasSlice'

/** Vacío o no numérico = 0 (inválido) */
const aDia = (valor: string) => Number(valor) || 0

/** Mensaje de error de un día; '' si está bien */
const errorDia = (dia: number) => (diaValido(dia) ? '' : 'Debe ser un día del 1 al 31')

/**
 * Header de la comparativa de ventas mensuales (en una card): año y mes que se comparan con los mejores meses,
 * de qué día a qué día del mes se compara,
 * el orden de los meses, cuántos mejores meses se ven y si los días son de la fecha de pago o de venta
 */
export const HeaderApp = () => {
  const { anio, mes, dia_inicio, dia_corte, orden, top, porFechaPago, inicializarDias, cambiarMesComparado, cambiarDias, cambiarOrden, cambiarTop, cambiarPorFechaPago } = useComparativaVentasStore()

  // Solo al entrar: el mes actual, del día 1 hasta hoy
  useEffect(() => {
    inicializarDias()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const errorInicio = errorDia(dia_inicio)
  const errorCorte = errorDia(dia_corte) || (!errorInicio && dia_corte < dia_inicio ? 'No puede ser antes de la fecha de inicio' : '')

  return (
    // sticky-header-app: se queda pegado debajo de la topbar al hacer scroll
    <div className="card-mode-actual rounded p-3 mb-3 sticky-header-app">
      <Row className="g-2 align-items-start">
        {/* Mes que se compara con los mejores meses; por defecto el actual (key: se rearma al inicializarse) */}
        <Col lg md={4}>
          <InputSelectCR key={`anio-${anio}`} label="Año" name="anio" options={OPCIONES_ANIO} defaultValue={String(anio)}
            onChange={(e) => cambiarMesComparado({ anio: Number(e.target.value) })} />
        </Col>
        <Col lg md={4}>
          <InputSelectCR key={`mes-${mes}`} label="Mes" name="mes" options={OPCIONES_MES} defaultValue={String(mes)}
            onChange={(e) => cambiarMesComparado({ mes: Number(e.target.value) })} />
        </Col>
        <Col lg md={4}>
          <InputCR
            type="number"
            label="Fecha de inicio"
            min={1}
            max={31}
            value={dia_inicio || ''}
            onChange={(e) => cambiarDias({ dia_inicio: aDia(e.target.value) })}
            messageErrors={errorInicio}
          />
        </Col>
        <Col lg md={4}>
          <InputCR
            type="number"
            label="Fecha de corte"
            min={dia_inicio || 1}
            max={31}
            value={dia_corte || ''}
            onChange={(e) => cambiarDias({ dia_corte: aDia(e.target.value) })}
            messageErrors={errorCorte}
          />
        </Col>
        <Col lg md={4}>
          {/* Orden de los meses por sus ventas; por defecto descendente (el mejor primero) */}
          <InputSelectCR
            label="Orden"
            name="orden"
            options={OPCIONES_ORDEN}
            defaultValue={String(ORDENES_COMPARATIVA.indexOf(orden))}
            onChange={(e) => cambiarOrden(ORDENES_COMPARATIVA[Number(e.target.value)] ?? 'desc')}
          />
        </Col>
        <Col lg md={4}>
          {/* Cuántos mejores meses; por defecto top 3 */}
          <InputSelectCR
            label="Top"
            name="top"
            options={OPCIONES_TOP}
            defaultValue={String(top)}
            onChange={(e) => cambiarTop(Number(e.target.value))}
          />
        </Col>
      </Row>
      {/* Habilitado (por defecto): los días se aplican a la fecha de pago; deshabilitado: a la fecha de venta */}
      <InputSwitchCR
        name="por_fecha_pago"
        label={porFechaPago ? 'Con fecha de pago' : 'Con fecha de venta'}
        defaultValue={porFechaPago}
        onChange={(e) => cambiarPorFechaPago(e.target.checked)}
        wrapperClassName="mb-0 mt-2"
      />
    </div>
  )
}
