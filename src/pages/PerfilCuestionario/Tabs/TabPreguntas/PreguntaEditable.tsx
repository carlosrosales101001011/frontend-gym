import { useState, type ReactNode } from 'react'
import { Card1 } from '@/components/Cards/Card1/Card1'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import { InputBordeAbajoCR } from '@/components/Inputs/InputBordeAbajoCR'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import InputSwitchCR from '@/components/TextFields/InputSwitchCR'
import type { PreguntaProps } from '../../data/fakePerfilCuestionario'
import { TIPOS_CON_OPCIONES, type EditorPreguntas } from '../../hook/useEditorPreguntas'
import { ESCALA, ICONOS_CALIFICACION, OPCIONES_CANTIDAD_ICONOS, OPCIONES_ICONO, OPCIONES_TIPO, TIPOS_PREGUNTA, TIPO_PREGUNTA, enlazadoDesde, opcionesDe } from './tiposPregunta'
import { IconosCalificacion } from './IconosCalificacion'
import { ModalEnlacePregunta } from './ModalEnlacePregunta'

/** Marca de la opción: círculo (una opción) o cuadrado (varias), como en Google Forms; marcada: rellena */
export const Marca = ({ cuadrada, marcada = false }: { cuadrada: boolean, marcada?: boolean }) => (
  <span className={`d-inline-block flex-shrink-0 border border-2 ${cuadrada ? 'rounded-1' : 'rounded-circle'} ${marcada ? 'bg-primary border-primary' : ''}`}
    style={{ width: 16, height: 16, ...(!marcada && { borderColor: 'var(--bs-secondary-color)' }) }} />
)

/** Fila de una opción (marca + texto) */
const FilaOpcion = ({ cuadrada, children }: { cuadrada: boolean, children: ReactNode }) => (
  <div className="d-flex align-items-center gap-3 py-1">
    <Marca cuadrada={cuadrada} />
    {children}
  </div>
)

/**
 * Vista de cómo la verá quien conteste: opciones, escala, íconos de calificación, sí/no o línea de texto.
 * enlace: botón de enlace de cada opción (solo en el editor)
 */
const VistaRespuesta = ({ pregunta, enlace }: { pregunta: PreguntaProps, enlace?: (indice: number) => ReactNode }) => {
  const { tipo, opciones = [] } = pregunta
  if (tipo === 'texto') return <div className="small text-muted border-bottom border-1 pb-1" style={{ borderBottomStyle: 'dotted', maxWidth: 320 }}>Respuesta de texto</div>
  if (tipo === 'escala') {
    // Como en Google Forms: etiqueta del 1, los números con su círculo y etiqueta del 5
    return (
      <div className="d-flex flex-wrap align-items-end gap-3 small text-muted">
        {pregunta.etiqueta_inicio && <span className="pb-1">{pregunta.etiqueta_inicio}</span>}
        {ESCALA.map((n) => (
          <div key={n} className="d-flex flex-column align-items-center gap-1">{n}<Marca cuadrada={false} />{enlace?.(n - 1)}</div>
        ))}
        {pregunta.etiqueta_fin && <span className="pb-1">{pregunta.etiqueta_fin}</span>}
      </div>
    )
  }
  if (tipo === 'calificacion') return <IconosCalificacion pregunta={pregunta} numerados debajo={enlace} />
  const lista = tipo === 'si_no' ? ['Sí', 'No'] : opciones
  return <>{lista.map((opcion, i) => <FilaOpcion key={i} cuadrada={tipo === 'multiple'}><span>{opcion}</span>{enlace?.(i)}</FilaOpcion>)}</>
}

type PreguntaEditableProps = {
  pregunta: PreguntaProps
  indice: number
  total: number
  activa: boolean
  /** Cuántos la respondieron (solo las que ya existían) */
  respondieron?: number
  editor: EditorPreguntas
}

/**
 * Una pregunta del editor. Inactiva: se ve como la verá quien conteste (click para editarla).
 * Activa: barra de color a la izquierda, texto, tipo, opciones editables y abajo mover, duplicar, eliminar y obligatoria.
 */
export const PreguntaEditable = ({ pregunta, indice, total, activa, respondieron, editor }: PreguntaEditableProps) => {
  const { id, texto, tipo, opciones = [], obligatoria, cantidad_iconos = 5, icono = 'estrella' } = pregunta
  const conOpciones = TIPOS_CON_OPCIONES.includes(tipo)
  /** Opción (por posición) cuyo enlace se está eligiendo en el modal */
  const [enlazando, setEnlazando] = useState<number | null>(null)

  /** Ícono de enlace de una opción: azul si ya está enlazada a una pregunta */
  const botonEnlace = (i: number) => {
    const destino = editor.preguntas.findIndex((p) => p.id === pregunta.enlaces?.[i])
    return (
      <ButtonCR variant="link" style={{ padding: 2 }} title={destino === -1 ? 'Enlazar a una pregunta' : `Enlazada a la pregunta ${destino + 1}`}
        aria-label={`Enlace de la opción ${i + 1}`} onClick={() => setEnlazando(i)}
        icon={<IconCR name="enlace" size={18} className={destino === -1 ? 'text-secondary' : 'text-azul-url'} />} />
    )
  }

  /** Opciones de otras preguntas que enlazan a esta: "(Enlazado con la opción «Sí» de la pregunta 2)" */
  const enlazado = enlazadoDesde(editor.preguntas, id)
  /** En azul, debajo del texto de la pregunta */
  const textosEnlazado = enlazado.length > 0 && (
    <div className="d-flex flex-wrap gap-2 small fw-normal text-azul-url mt-1">
      {enlazado.map((texto) => <span key={texto}>{texto}</span>)}
    </div>
  )

  if (!activa) {
    return (
      <Card1 radio={15} onClick={() => editor.setActiva(id)}>
        <Card1.Body className="p-4">
          <div className="d-flex align-items-start gap-2 mb-3">
            <div className="fw-semibold flex-grow-1">
              {texto || <span className="text-muted fst-italic">Pregunta sin título</span>}
              {obligatoria && <span className="text-danger ms-1" title="Obligatoria">*</span>}
              {textosEnlazado}
            </div>
            <BadgeCR pastel={TIPO_PREGUNTA[tipo].tono} textoFuerte label={TIPO_PREGUNTA[tipo].label} className="rounded-pill px-2 py-1 flex-shrink-0" />
          </div>
          <VistaRespuesta pregunta={pregunta} />
          {respondieron !== undefined && <div className="small text-muted mt-3">{respondieron} {respondieron === 1 ? 'persona la respondió' : 'personas la respondieron'}</div>}
        </Card1.Body>
      </Card1>
    )
  }

  return (
    <Card1 radio={15} className="position-relative shadow-sm">
      {/* Barra de la pregunta activa */}
      <div className="position-absolute top-0 bottom-0 start-0 bg-primary" style={{ width: 6 }} aria-hidden />
      <Card1.Body className="p-4 ps-5">
        <div className="d-flex flex-wrap align-items-end gap-3 mb-3">
          <div className="flex-grow-1" style={{ minWidth: 240 }}>
            <InputBordeAbajoCR sizeNumber={16} placeholder="Pregunta" value={texto} autoFocus={!texto} aria-label={`Texto de la pregunta ${indice + 1}`}
              onChange={(e) => editor.cambiar(id, { texto: e.target.value })} className="fw-semibold" />
            {textosEnlazado}
          </div>
          <div style={{ width: 220 }}>
            {/* key: InputSelectCR se guía por defaultValue, se rearma al cambiar de tipo */}
            <InputSelectCR key={tipo} label="Tipo" options={OPCIONES_TIPO} defaultValue={String(TIPOS_PREGUNTA.indexOf(tipo))}
              onChange={(e) => editor.cambiarTipo(id, TIPOS_PREGUNTA[Number(e.target.value)])} />
          </div>
        </div>

        {conOpciones ? (
          <>
            {opciones.map((opcion, i) => (
              <FilaOpcion key={i} cuadrada={tipo === 'multiple'}>
                <InputBordeAbajoCR tipoBorderBottom="puntos" value={opcion} placeholder={`Opción ${i + 1}`} aria-label={`Opción ${i + 1}`}
                  onChange={(e) => editor.cambiarOpcion(id, i, e.target.value)} />
                {botonEnlace(i)}
                <ButtonCR variant="link" className="text-reset" title="Quitar opción" aria-label={`Quitar opción ${i + 1}`} disabled={opciones.length === 1}
                  icon={<IconCR name="times" size={14} />} onClick={() => editor.quitarOpcion(id, i)} />
              </FilaOpcion>
            ))}
            <FilaOpcion cuadrada={tipo === 'multiple'}>
              <ButtonCR variant="link" label="Agregar opción" style={{ padding: 0 }} onClick={() => editor.agregarOpcion(id)} />
            </FilaOpcion>
          </>
        ) : (
          <>
            {tipo === 'escala' && (
              // Etiquetas opcionales del primer y último número
              <div className="d-flex flex-column gap-2 mb-3" style={{ maxWidth: 360 }}>
                {([['etiqueta_inicio', ESCALA[0]], ['etiqueta_fin', ESCALA[ESCALA.length - 1]]] as const).map(([campo, numero]) => (
                  <div key={campo} className="d-flex align-items-center gap-3">
                    <span className="fw-semibold text-muted" style={{ minWidth: 16 }}>{numero}</span>
                    <InputBordeAbajoCR tipoBorderBottom="puntos" placeholder="Etiqueta (opcional)" value={pregunta[campo] ?? ''} aria-label={`Etiqueta del ${numero}`}
                      onChange={(e) => editor.cambiar(id, { [campo]: e.target.value })} />
                  </div>
                ))}
              </div>
            )}
            {tipo === 'calificacion' && (
              // Cuántos íconos (1 a 10) y cuál; key: InputSelectCR se guía por defaultValue
              <div className="d-flex flex-wrap gap-3 mb-3">
                <div style={{ width: 140 }}>
                  <InputSelectCR key={`n-${cantidad_iconos}`} label="Número" options={OPCIONES_CANTIDAD_ICONOS} defaultValue={String(cantidad_iconos)}
                    onChange={(e) => editor.cambiar(id, { cantidad_iconos: Number(e.target.value) })} />
                </div>
                <div style={{ width: 180 }}>
                  <InputSelectCR key={`i-${icono}`} label="Ícono" options={OPCIONES_ICONO} defaultValue={String(ICONOS_CALIFICACION.indexOf(icono))}
                    onChange={(e) => editor.cambiar(id, { icono: ICONOS_CALIFICACION[Number(e.target.value)] })} />
                </div>
              </div>
            )}
            <VistaRespuesta pregunta={pregunta} enlace={botonEnlace} />
          </>
        )}

        {/* Acciones de la pregunta */}
        <div className="d-flex flex-wrap align-items-center justify-content-end gap-1 border-top mt-4 pt-3">
          <ButtonCR variant="link" className="text-reset" title="Subir" aria-label="Subir pregunta" disabled={indice === 0} icon={<IconCR name="arrowUp" size={16} />} onClick={() => editor.mover(id, -1)} />
          <ButtonCR variant="link" className="text-reset" title="Bajar" aria-label="Bajar pregunta" disabled={indice === total - 1} icon={<IconCR name="arrowDown" size={16} />} onClick={() => editor.mover(id, 1)} />
          <ButtonCR variant="link" className="text-reset" title="Duplicar" aria-label="Duplicar pregunta" icon={<IconCR name="copy" size={16} />} onClick={() => editor.duplicar(id)} />
          <ButtonCR variant="link" className="text-danger" title="Eliminar" aria-label="Eliminar pregunta" icon={<IconCR name="trash" size={16} className="text-danger" />} onClick={() => editor.eliminar(id)} />
          <span className="vr mx-2" />
          <InputSwitchCR name={`obligatoria-${id}`} label="Obligatoria" defaultValue={obligatoria} wrapperClassName="mb-0" reverse
            onChange={(e) => editor.cambiar(id, { obligatoria: e.target.checked })} />
        </div>
      </Card1.Body>
      {enlazando !== null && (
        <ModalEnlacePregunta
          preguntas={editor.preguntas}
          idActual={id}
          opcion={opcionesDe(pregunta)[enlazando] ?? ''}
          destino={pregunta.enlaces?.[enlazando] ?? null}
          onElegir={(destino) => { editor.enlazar(id, enlazando, destino); setEnlazando(null) }}
          onHide={() => setEnlazando(null)}
        />
      )}
    </Card1>
  )
}
