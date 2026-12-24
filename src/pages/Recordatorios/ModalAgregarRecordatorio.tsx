import ModalCR from '@/components/Modal/ModalCR'
import { useRecordatorios } from './hook/useRecordatorios'
import { FormRecordatorio } from './FormRecordatorio'

/** Agregar un recordatorio (avisa una vez): título, tipo, descripción y cuándo avisa. Se guarda en el backend */
export const ModalAgregarRecordatorio = ({ onHide }: { onHide: () => void }) => {
  const { crearRecordatorio } = useRecordatorios()
  const guardar = async ({ titulo, id_tipo, descripcion, fecha }: Parameters<typeof crearRecordatorio>[0]) => {
    if (await crearRecordatorio({ titulo, id_tipo, descripcion, fecha })) onHide()
  }

  return (
    <ModalCR show onHide={onHide} size="sm" position="center">
      <ModalCR.Header>
        <ModalCR.Title>Agregar recordatorio</ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        <FormRecordatorio onGuardar={guardar} onCancelar={onHide} />
      </ModalCR.Body>
    </ModalCR>
  )
}
