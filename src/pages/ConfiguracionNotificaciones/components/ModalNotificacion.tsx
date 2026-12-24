import { useEffect, useState, type FormEvent, type KeyboardEvent, type SyntheticEvent } from 'react'
import ModalCR from '@/components/Modal/ModalCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { InputCR } from '@/components/TextFields/InputCR'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import { formatDate } from '@/helpers/FormatDate'
import { textoFrecuencia, useReglasNotificacion } from '@/pages/GestionTiposNotificaciones/hook/useReglasNotificacion'
import type { TipoNotificacionProps } from '@/pages/GestionTiposNotificaciones/hook/useTiposNotificaciones'
import { normalizeText } from '@/helpers/strings'
import type { NotificacionProps } from '../hook/useNotificaciones'
import { useCatalogoEntidades } from '../hook/useCatalogoEntidades'
import { SugerenciasVariables } from './SugerenciasVariables'
import { COLOR_VARIABLE, PATRON_VARIABLE } from '../variablesMensaje'

/** id del textarea del mensaje: para mover el cursor después de insertar una variable */
const ID_MENSAJE = 'mensaje-notificacion'

/** "[@" seguido de lo que se va escribiendo, justo antes del cursor */
const VARIABLE_EN_CURSOR = /\[@([A-Za-z0-9_]*)$/

/** ISO → valor del input datetime-local (hora local) */
const aInputFecha = (iso: string | null) => (iso ? formatDate(new Date(iso), 'yyyy-mm-dd', 'yyyy-mm-dd hh:mm').replace(' ', 'T') : '')

type ModalNotificacionProps = {
  /** id 0 = registrar */
  notificacion: NotificacionProps
  tipos: TipoNotificacionProps[]
  guardando: boolean
  /** Devuelve si se guardó (si no, el modal queda abierto) */
  onGuardar: (notificacion: NotificacionProps) => Promise<boolean>
  onHide: () => void
}

/** Registrar o editar una notificación */
export const ModalNotificacion = ({ notificacion: inicial, tipos, guardando, onGuardar, onHide }: ModalNotificacionProps) => {
  const [n, setN] = useState(inicial)
  // Reglas del tipo elegido (para el select de regla)
  const { reglas, obtenerReglas } = useReglasNotificacion(n.id_tipo_notification)

  useEffect(() => {
    if (n.id_tipo_notification) obtenerReglas()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n.id_tipo_notification])

  // Variables del mensaje: al escribir "[@" se listan las propiedades de catalogo_entidades
  const { catalogo, obtenerCatalogo } = useCatalogoEntidades()
  useEffect(() => {
    obtenerCatalogo()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  /** Posición del cursor en el textarea */
  const [cursor, setCursor] = useState(0)
  /** Opción resaltada con las flechas */
  const [activa, setActiva] = useState(0)
  /** Inicio del "[@" cerrado con ESC (no se vuelve a abrir hasta escribir otro) */
  const [descartada, setDescartada] = useState<number | null>(null)
  const mensaje = n.mensaje ?? ''
  const coincidencia = VARIABLE_EN_CURSOR.exec(mensaje.slice(0, cursor))
  const busqueda = coincidencia?.[1] ?? ''
  const inicioVariable = coincidencia ? coincidencia.index : -1
  const abierta = !!coincidencia && inicioVariable !== descartada
  const opciones = abierta ? catalogo.filter((c) => normalizeText(c.propiedad).includes(normalizeText(busqueda))) : []

  /** El textarea avisa dónde quedó el cursor (al escribir, hacer click o moverse con el teclado) */
  const moverCursor = (e: SyntheticEvent<HTMLInputElement>) => {
    const posicion = (e.currentTarget as unknown as HTMLTextAreaElement).selectionStart ?? 0
    if (posicion !== cursor) setActiva(0)
    setCursor(posicion)
  }

  /** Reemplaza "[@lo-escrito" (y el "]" si ya estaba) por "[@propiedad]" y deja el cursor después */
  const elegirVariable = (propiedad: string) => {
    if (!coincidencia) return
    const antes = mensaje.slice(0, inicioVariable)
    // Lo que sigue al cursor: el resto de la palabra a medio escribir y el "]" de cierre se reemplazan
    const despues = mensaje.slice(cursor).replace(/^[A-Za-z0-9_]*\]?/, '')
    const variable = `[@${propiedad}]`
    const nuevoCursor = antes.length + variable.length
    setN({ ...n, mensaje: antes + variable + despues })
    setCursor(nuevoCursor)
    setActiva(0)
    requestAnimationFrame(() => {
      const textarea = document.getElementById(ID_MENSAJE) as HTMLTextAreaElement | null
      textarea?.focus()
      textarea?.setSelectionRange(nuevoCursor, nuevoCursor)
    })
  }

  /** Resalta la variable anterior (-1) o la siguiente (1); da la vuelta en los extremos */
  const moverActiva = (paso: number) => {
    if (opciones.length) setActiva((a) => (a + paso + opciones.length) % opciones.length)
  }

  /** Con la lista abierta: ↑↓ para moverse (←→ siguen moviendo el cursor del texto), Enter o Tab para elegir, ESC para cerrarla */
  const teclaMensaje = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!abierta) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      moverActiva(e.key === 'ArrowDown' ? 1 : -1)
    } else if ((e.key === 'Enter' || e.key === 'Tab') && opciones[activa]) {
      e.preventDefault()
      elegirVariable(opciones[activa].propiedad)
    } else if (e.key === 'Escape') {
      // Solo cierra la lista, no el modal
      e.preventDefault()
      e.stopPropagation()
      setDescartada(inicioVariable)
    }
  }

  const opcionesTipo = tipos.map((t) => ({ value: t.id, label: t.is_active ? t.nombre : `${t.nombre} (inactivo)` }))
  const opcionesRegla = [
    { value: 0, label: 'Sin regla (manual)' },
    ...reglas.map((r) => ({ value: r.id, label: `Regla #${r.id}${r.frecuencia ? ` · ${textoFrecuencia(r.frecuencia)}` : ''}${r.dias_anticipacion !== null ? ` · ${r.dias_anticipacion} días antes` : ''}` })),
  ]

  /** Al cambiar de tipo, la regla se quita y la prioridad toma la del tipo si no había una */
  const cambiarTipo = (id: number) => {
    const tipo = tipos.find((t) => t.id === id)
    setN({ ...n, id_tipo_notification: id, id_regla: null, prioridad: n.prioridad?.trim() ? n.prioridad : tipo?.prioridad_default ?? null })
  }

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    if (await onGuardar(n)) onHide()
  }

  return (
    <ModalCR show onHide={onHide} size="md" position="center" closeOnBackdrop={!guardando} closeOnEsc={!guardando}>
      <ModalCR.Header>
        <ModalCR.Title>{n.id ? `Editar notificación #${n.id}` : 'Registrar notificación'}</ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        <form onSubmit={guardar}>
          <InputSelectCR label="Tipo de notificación" required options={opcionesTipo} defaultValue={String(n.id_tipo_notification || '')}
            onChange={(e) => cambiarTipo(Number(e.target.value))} />
          {/* key: se rearma al cambiar de tipo o al llegar sus reglas */}
          <InputSelectCR key={`regla-${n.id_tipo_notification}-${reglas.length}`} label="Regla" options={opcionesRegla} disabled={!n.id_tipo_notification}
            defaultValue={String(n.id_regla ?? 0)} onChange={(e) => setN({ ...n, id_regla: Number(e.target.value) || null })} />
          <InputCR label="Título" name="titulo" required maxLength={250} value={n.titulo} onChange={(e) => setN({ ...n, titulo: e.target.value })} />
          <InputCR label="Mensaje" name="mensaje" id={ID_MENSAJE} type="text-area" value={mensaje} onChange={(e) => setN({ ...n, mensaje: e.target.value })}
            onSelect={moverCursor} onKeyDown={teclaMensaje} resaltar={{ patron: PATRON_VARIABLE, color: COLOR_VARIABLE }} />
          {/* Solo mientras se escribe "[@" */}
          {abierta && <SugerenciasVariables opciones={opciones} busqueda={busqueda} activa={activa} onMover={moverActiva} onElegir={elegirVariable} />}
          <InputCR label="Prioridad" name="prioridad" maxLength={20} value={n.prioridad ?? ''} onChange={(e) => setN({ ...n, prioridad: e.target.value })} />
          <InputCR label="Fecha programada" name="fecha_programada" type="datetime" value={aInputFecha(n.fecha_programada)}
            onChange={(e) => setN({ ...n, fecha_programada: e.target.value ? new Date(e.target.value).toISOString() : null })} />
          <div className="d-flex gap-2">
            <div className="flex-grow-1">
              <InputCR label="Tipo de referencia" name="referencia_tipo" maxLength={50} value={n.referencia_tipo ?? ''}
                helperText="Ej. venta, agenda_nutricionista" onChange={(e) => setN({ ...n, referencia_tipo: e.target.value })} />
            </div>
            <div style={{ width: 140 }}>
              <InputCR label="Id de referencia" name="id_referencia" type="number" min={1} value={n.id_referencia ?? ''}
                onChange={(e) => setN({ ...n, id_referencia: e.target.value === '' ? null : Math.trunc(Number(e.target.value)) || null })} />
            </div>
          </div>
          <div className="d-flex align-items-center mt-3">
            <ButtonCR type="submit" label={guardando ? 'Guardando...' : 'Guardar'} disabled={guardando || !n.id_tipo_notification || !n.titulo.trim()} />
            <ButtonCR label="Cancelar" variant="link" onClick={onHide} disabled={guardando} />
          </div>
        </form>
      </ModalCR.Body>
    </ModalCR>
  )
}
