import { useState } from 'react'
import { CardSeccionCR } from '@/components/CardSeccion/CardSeccionCR'
import { DragAndDropAll } from '@/components/ImagesDropZone/DragAndDropAll/DragAndDropAll'

type CardArchivosEvaluacionProps = {
  /** Cuántos archivos se pueden agregar; sin valor = sin límite */
  numero_archivos_permitidos?: number
}

/** Archivos de la evaluación corporal (reportes, fotos, videos…). Por ahora solo se eligen: aún no se suben */
export const CardArchivosEvaluacion = ({ numero_archivos_permitidos }: CardArchivosEvaluacionProps) => {
  const [archivos, setArchivos] = useState<File[]>([])

  return (
    <CardSeccionCR titulo="Archivos de la evaluación corporal" className="mb-3">
      <DragAndDropAll archivos={archivos} onCambiar={setArchivos} TypeStorages={['images', 'pdf', 'video', 'audio', 'word', 'excel']} maxMB={20}
        max={numero_archivos_permitidos} />
    </CardSeccionCR>
  )
}
