import { useEffect } from 'react'
import { Col, Row } from 'react-bootstrap'
import ModalCR from '@/components/Modal/ModalCR'
import { InputCR } from '@/components/TextFields/InputCR'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { formatDate } from '@/helpers/FormatDate'
import { useForm } from '@/hook/useForm'
import { useTerminologiaPersona } from '@/hook/usePropiedadesStore'
import { useVentasStore } from '@/pages/PuntoVenta/hook/useVentasStore'
import type { DetallePagoVentaProps } from '@/pages/PuntoVenta/store/ventaSlice'

/** Cada vez que se abre el modal: fecha de pago = hoy */
const pagoNuevo = (): DetallePagoVentaProps => ({
  id_forma_pago: 0,
  montoPagos: 0,
  fecha_pago: formatDate(new Date(), 'yyyy-mm-dd', 'yyyy-mm-dd'),
})

type ModalCustomPagoProps = {
  show: boolean
  onHide: () => void
}

export const ModalCustomPago = ({ show, onHide }: ModalCustomPagoProps) => {
  const { cargar: cargarFormaPago, data: dataFormaPago } = useTerminologiaPersona('formaPagoVenta')
  const { onAgregarPago } = useVentasStore()
  const { register, formState: { errors }, handleSubmit, reset } = useForm<DetallePagoVentaProps>({ mode: 'onChange', defaultValues: pagoNuevo() })

  useEffect(() => {
    if (show) {
      cargarFormaPago()
      reset(pagoNuevo())
    }
  }, [show])

  const onSubmitPago = (data: DetallePagoVentaProps) => {
    onAgregarPago(data)
    onHide()
  }

  return (
    <ModalCR show={show} onHide={onHide}>
      <ModalCR.Header>
        Agregar pago
      </ModalCR.Header>
      <ModalCR.Body>
        <form onSubmit={handleSubmit(onSubmitPago)}>
          <Row>
            <Col lg={12}>
              <InputSelectCR options={dataFormaPago} {...register("id_forma_pago", {
                required: "Este campo es obligatorio"
              })} label="Forma de pago" name="id_forma_pago" messageErrors={errors.id_forma_pago?.message} />
            </Col>
            <Col lg={12}>
              <InputCR {...register("montoPagos", {
                required: "Este campo es obligatorio"
              })} label="Monto" name="monto" messageErrors={errors.montoPagos?.message} />
            </Col>
            <Col lg={12}>
              <InputCR type="date" {...register("fecha_pago", {
                required: "Este campo es obligatorio"
              })} label="Fecha de pago" name="fecha_pago" messageErrors={errors.fecha_pago?.message} />
            </Col>
            <Col lg={6}>
              <ButtonCR label="Agregar" type="submit" />
            </Col>
            <Col lg={6}>
              <ButtonCR label="Cancelar" type="button" variant="link" onClick={onHide} />
            </Col>
          </Row>
        </form>
      </ModalCR.Body>
    </ModalCR>
  )
}
