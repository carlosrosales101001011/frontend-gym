import { useState } from 'react'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { ModalCustomClientes, type ClienteCreado } from '@/pages/GestionClientes/ModalCustomClientes'
import { useVentasStore } from '../hook/useVentasStore'

/**
 * Botón "Cliente nuevo" del punto de venta (al lado del buscador de cliente): abre el modal de "Agregar cliente"
 * y, al guardarlo, el cliente recién creado queda elegido en la venta.
 */
type BotonClienteNuevoProps = {
  /** Solo el "+" (sin texto), para espacios angostos como "Información de la venta" */
  soloIcono?: boolean
}

export const BotonClienteNuevo = ({ soloIcono = false }: BotonClienteNuevoProps = {}) => {
  const { onSelectCliente } = useVentasStore()
  const [abierto, setAbierto] = useState(false)

  const alCrear = (cliente: ClienteCreado) => {
    onSelectCliente({
      id: cliente.id,
      nombre: [cliente.nombres, cliente.apellido_paterno, cliente.apellido_materno].filter(Boolean).join(' ').trim(),
      dni: cliente.numero_documento ?? '',
      telefono: cliente.telefono ?? '',
      email_personal: cliente.email_personal ?? '',
      idTipo: 2,
    })
  }

  return (
    <>
      {/* Caja del alto del campo del buscador (40px) y con su mismo margen inferior (mb-2 = su m-2): el botón queda centrado con el campo */}
      <div className="d-flex align-items-center flex-shrink-0 mb-2 me-2" style={{ height: 40 }}>
        <ButtonCR
          variant="outline-primary"
          label={soloIcono ? undefined : 'Cliente nuevo'}
          icon={<IconCR name="plus" size={18} className="" />}
          className="text-nowrap rounded-3"
          // --cr-color: el ícono y el texto toman el color del botón (rojo; blanco al pasar el mouse)
          style={{ height: 30, ...(soloIcono ? { width: 30, padding: 0 } : { padding: '0 14px' }), ...({ '--cr-color': 'currentColor' } as React.CSSProperties) }}
          title="Agregar cliente nuevo"
          aria-label="Agregar cliente nuevo"
          onClick={() => setAbierto(true)}
        />
      </div>
      {/* Se monta al abrir para que el form arranque limpio */}
      {abierto && <ModalCustomClientes id={0} show onHide={() => setAbierto(false)} onCreado={alCrear} />}
    </>
  )
}
