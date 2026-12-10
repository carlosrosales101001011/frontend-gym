import { useState, type CSSProperties } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { formatDate } from '@/helpers/FormatDate'
import { colorPorTexto } from '@/helpers/colorPorTexto'
import { BadgeEstadoCuestionario } from '@/pages/GestionCuestionarios/BadgeEstadoCuestionario'
import { BOTON_BLANCO, abrirLink, copiarLink } from '@/pages/GestionCuestionarios/cuestionarioUi'
import type { PerfilCuestionarioProps, PreguntaProps } from '../data/fakePerfilCuestionario'
import { ModalVistaPrevia } from './ModalVistaPrevia'

/** Botón blanco de la cabecera: del tamaño de su texto (en el card de la lista ocupan todo el ancho) */
const BOTON_CABECERA = { ...BOTON_BLANCO, className: BOTON_BLANCO.className.replace('flex-fill', '') }

/**
 * Cabecera del perfil: filete del color del cuestionario arriba, ícono, nombre con su estado,
 * descripción y fechas; a la derecha las acciones del link, la vista previa y volver.
 */
export const CabeceraCuestionario = ({ perfil: { nombre, descripcion, estado, fecha, ultima_actualizacion, link }, preguntas }: { perfil: PerfilCuestionarioProps, preguntas: PreguntaProps[] }) => {
  const navigate = useNavigate()
  const { url_modulo } = useParams()
  const acento = colorPorTexto(nombre)
  const sinPublicar = estado === 'no_publicado'
  const [viendo, setViendo] = useState(false)

  return (
    <Card1 radio={15} className="mb-3">
      {/* Filete con el color del cuestionario */}
      <div className="flex-shrink-0" style={{ height: 6, background: acento.fg }} />
      <Card1.Body className="p-4">
        <div className="d-flex flex-wrap align-items-center gap-3">
          <span className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 64, height: 64, background: acento.bg, '--cr-color': acento.fg } as CSSProperties}>
            <IconCR name="task" size={28} />
          </span>
          <div className="min-w-0 flex-grow-1">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <h4 className="mb-0">{nombre}</h4>
              <BadgeEstadoCuestionario estado={estado} />
            </div>
            <div className="text-muted mt-1">{descripcion}</div>
            <div className="d-flex flex-wrap gap-3 small text-muted mt-2">
              <span className="d-inline-flex align-items-center gap-1"><IconCR name="calendar" size={14} />Creado el {formatDate(fecha, 'yyyy-mm-dd', 'dd [de] MMMM [del] yyyy')}</span>
              <span className="d-inline-flex align-items-center gap-1"><IconCR name="reloj" size={14} />Última actualización: {formatDate(ultima_actualizacion, 'yyyy-mm-dd', 'dd [de] MMMM [del] yyyy')}</span>
            </div>
          </div>
          {/* Acciones del link (sin publicar no tiene link público) y volver a la lista */}
          <div className="d-flex flex-wrap align-items-center">
            <ButtonCR {...BOTON_CABECERA} label="Copiar link" disabled={sinPublicar} icon={<IconCR name="copy" size={14} />} onClick={() => copiarLink(link)} />
            <ButtonCR {...BOTON_CABECERA} label="Vista previa" icon={<IconCR name="eye" size={14} />} onClick={() => setViendo(true)} />
            <ButtonCR {...BOTON_CABECERA} label="Abrir link" disabled={sinPublicar} icon={<IconCR name="exports" size={14} />} onClick={() => abrirLink(link)} />
            <ButtonCR {...BOTON_CABECERA} label="Volver" icon={<IconCR name="arrowLeft" size={14} />} onClick={() => navigate(`/${url_modulo}/gestion-cuestionario`)} />
          </div>
        </div>
      </Card1.Body>
      {viendo && <ModalVistaPrevia nombre={nombre} preguntas={preguntas} onHide={() => setViendo(false)} />}
    </Card1>
  )
}
