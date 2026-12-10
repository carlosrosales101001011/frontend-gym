import { Col, Row } from 'react-bootstrap'
import { CardSeccionCR } from '@/components/CardSeccion/CardSeccionCR'
import { DragAndDropAll } from '@/components/ImagesDropZone/DragAndDropAll/DragAndDropAll'
import { useArchivoPlanNutricional } from '../../hook/useArchivoPlanNutricional'
import { CardAlimentacion } from './CardAlimentacion'

/** Plan nutricional del paciente: el archivo del plan (uno por fecha) y sus comidas del día (hora y receta) */
export const TabPlanNutricional = () => {
  const { hayFecha, disponible, guardados, cargando, subiendo, subir, quitar } = useArchivoPlanNutricional()

  return (
    <Row>
      <Col lg={12}>
        <CardSeccionCR titulo="Archivo del plan nutricional" className="mb-3">
          {/* Al elegir, se sube al momento; mientras tanto se muestra el elegido y no se puede tocar */}
          <DragAndDropAll
            archivos={subiendo ? [subiendo] : []}
            onCambiar={(lista) => lista[0] && subir(lista[0])}
            guardados={subiendo ? [] : guardados}
            onQuitarGuardado={quitar}
            TypeStorages={['images', 'pdf', 'video', 'audio', 'word', 'excel']}
            maxMB={20}
            max={1}
            disabled={!disponible || cargando || !!subiendo}
          />
          {subiendo && <div className="small text-muted mt-2">Subiendo archivo...</div>}
          {cargando && <div className="small text-muted mt-2">Cargando archivo...</div>}
          {!hayFecha && <div className="small text-muted mt-2">Elige una fecha del perfil para subir el archivo.</div>}
          {hayFecha && !disponible && <div className="small text-danger mt-2">Esta fecha no tiene dónde guardar el archivo (uidfile_alimentacion): actualiza el backend.</div>}
        </CardSeccionCR>
      </Col>
      <Col lg={12}>
        <CardAlimentacion />
      </Col>
    </Row>
  )
}
