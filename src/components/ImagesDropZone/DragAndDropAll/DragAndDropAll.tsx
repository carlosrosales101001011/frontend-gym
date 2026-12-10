import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react'
import classNames from 'classnames'
import IconCR from '@/components/Icons/IconCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { ImageCR } from '@/components/ImageCR/ImageCR'
import { mostrarAlerta } from '@/components/Alerta/alertas'
import { tamanoArchivo } from '@/helpers/tamanoArchivo'
import { NOMBRE_TYPE_STORAGE, acceptDe, archivoPermitido, mismoArchivo, tipoDeArchivo, tipoDeExtension, type TypeStorage } from './typeStorages'

/** Archivo ya guardado (ej. en blob_storage): se muestra con los elegidos y cuenta para max */
export type ArchivoGuardado = {
  id: number
  nombre: string
  /** ".pdf" */
  extension: string
  /** Bytes */
  tamano: number
  /** Para verlo (imagen, video, audio) y abrirlo */
  url?: string
}

type DragAndDropAllProps = {
  /** Archivos elegidos (controlado por el padre) */
  archivos: File[]
  /** Se llama con la lista nueva al agregar o quitar */
  onCambiar: (archivos: File[]) => void
  /** Tipos que acepta: images, video, audio, pdf, word, excel o files (cualquiera). Por defecto: todos */
  TypeStorages?: TypeStorage[]
  /** Máximo de archivos; sin valor = sin límite */
  max?: number
  /** Tamaño máximo de cada archivo en MB */
  maxMB?: number
  /** Texto del cuadro para soltar */
  texto?: string
  disabled?: boolean
  className?: string
  /** Archivos ya guardados (se muestran antes de los elegidos) */
  guardados?: ArchivoGuardado[]
  /** Quitar un archivo guardado (sin esto, los guardados no tienen Quitar) */
  onQuitarGuardado?: (guardado: ArchivoGuardado) => void
}

/** Ícono de un archivo que no tiene miniatura */
const iconoDe = (tipo: TypeStorage | null) => {
  if (tipo === 'pdf') return 'archivoPdf'
  if (tipo === 'word') return 'archivoWord'
  if (tipo === 'excel') return 'archivoExcel'
  if (tipo === 'images') return 'archivoImagen'
  return 'archivo'
}

type MiniaturaProps = {
  /** Elegido (File) o ya guardado */
  archivo: File | ArchivoGuardado
  onQuitar?: () => void
  /** La miniatura va a la izquierda y los datos y botones a la derecha (un solo archivo) */
  enFila?: boolean
  onCambiar?: () => void
}

/** Miniatura de un archivo: imagen ampliable, video o audio con reproductor; el resto con ícono */
const Miniatura = ({ archivo, onQuitar, enFila = false, onCambiar }: MiniaturaProps) => {
  const esElegido = archivo instanceof File
  const tipo = esElegido ? tipoDeArchivo(archivo) : tipoDeExtension(archivo.extension)
  const conVista = tipo === 'images' || tipo === 'video' || tipo === 'audio'
  const nombre = esElegido ? archivo.name : archivo.nombre
  const tamano = esElegido ? archivo.size : archivo.tamano
  // Elegido: url temporal para verlo (se libera al quitarlo); guardado: su url
  const urlTemporal = useMemo(() => (esElegido && conVista ? URL.createObjectURL(archivo) : null), [archivo, esElegido, conVista])
  useEffect(() => () => {
    if (urlTemporal) URL.revokeObjectURL(urlTemporal)
  }, [urlTemporal])
  const url = esElegido ? urlTemporal : (conVista ? archivo.url ?? null : null)

  const vista = (
    <>
      {tipo === 'images' && url && (
        <ImageCR src={url} alt={nombre} className="w-100 h-100" classNameContenedor="d-block w-100 h-100" style={{ objectFit: 'cover' }} />
      )}
      {tipo === 'video' && url && <video src={url} controls className="w-100 h-100" style={{ objectFit: 'cover' }} />}
      {tipo === 'audio' && url && <audio src={url} controls className="w-100 px-1" />}
      {(!conVista || !url) && <IconCR name={iconoDe(tipo)} size={40} />}
    </>
  )

  if (enFila) {
    return (
      <div className="border rounded-3 overflow-hidden d-flex flex-wrap align-items-center gap-3 p-2">
        <div className="rounded-2 overflow-hidden d-flex align-items-center justify-content-center flex-shrink-0 bg-body-tertiary" style={{ width: 120, height: 80 }}>
          {vista}
        </div>
        <div className="small flex-grow-1" style={{ minWidth: 0, flexBasis: 140 }}>
          <div className="fw-semibold text-truncate" title={nombre}>{nombre}</div>
          <div className="text-muted">{tamanoArchivo(tamano)}</div>
        </div>
        <div className="d-flex flex-shrink-0">
          {!esElegido && archivo.url && <ButtonCR type="button" label="Abrir" variant="outline-secondary" onClick={() => window.open(archivo.url, '_blank', 'noopener')} />}
          {onCambiar && <ButtonCR type="button" label="Cambiar" variant="outline-primary" onClick={onCambiar} />}
          {onQuitar && <ButtonCR type="button" label="Quitar" variant="outline-danger" onClick={onQuitar} />}
        </div>
      </div>
    )
  }

  return (
    <div className="position-relative border rounded-3 overflow-hidden d-flex flex-column" style={{ width: 150 }}>
      <div className="d-flex align-items-center justify-content-center bg-body-tertiary" style={{ height: 110 }}>
        {vista}
      </div>
      <div className="px-2 py-1 small">
        <div className="text-truncate" title={nombre}>{nombre}</div>
        <div className="text-muted">{tamanoArchivo(tamano)}</div>
      </div>
      {onQuitar && (
        <button
          type="button"
          className="btn btn-light btn-sm rounded-circle position-absolute z-2 top-0 end-0 m-1 d-flex align-items-center justify-content-center shadow-sm"
          style={{ width: 26, height: 26, padding: 0 }}
          title="Quitar archivo"
          aria-label={`Quitar ${nombre}`}
          onClick={onQuitar}
        >
          <IconCR name="times" size={12} />
        </button>
      )}
    </div>
  )
}

/**
 * Cuadro para agregar varios archivos: se arrastran, se pegan (Ctrl+V con el cuadro enfocado) o se eligen con click / Enter.
 * Solo acepta los tipos de TypeStorages; los demás, los repetidos, los muy pesados o los que pasan de max se avisan y no se agregan.
 * Abajo muestra la cuadrícula con su miniatura y el botón de quitar. Al llegar a max el cuadro se oculta; con max = 1
 * queda solo el archivo en una fila, con Cambiar y Quitar. No sube nada: entrega los File al padre; los ya subidos
 * van en `guardados` (cuentan para max; con max = 1, Cambiar entrega el nuevo para que el padre reemplace el guardado).
 */
export const DragAndDropAll = ({
  archivos,
  onCambiar,
  TypeStorages = ['files'],
  max,
  maxMB,
  texto,
  disabled = false,
  className,
  guardados = [],
  onQuitarGuardado,
}: DragAndDropAllProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [arrastrando, setArrastrando] = useState(false)
  const lleno = max !== undefined && guardados.length + archivos.length >= max
  const unico = max === 1
  const tipos = TypeStorages.map((t) => NOMBRE_TYPE_STORAGE[t]).join(', ')
  /** "1 archivo" / "3 archivos" */
  const textoMax = `${max} ${max === 1 ? 'archivo' : 'archivos'}`

  /**
   * base: los que se conservan; reemplazar: al cambiar el único archivo (base vacía y el guardado no cuenta).
   * Si el nuevo no es válido, queda el anterior.
   */
  const agregar = (nuevos: File[], base = archivos, reemplazar = false) => {
    const ocupados = reemplazar ? 0 : guardados.length
    if (disabled || !nuevos.length) return
    const rechazados: string[] = []
    const lista = [...base]
    for (const archivo of nuevos) {
      if (!archivoPermitido(archivo, TypeStorages)) rechazados.push(`${archivo.name}: solo se aceptan ${tipos}`)
      else if (maxMB && archivo.size > maxMB * 1024 * 1024) rechazados.push(`${archivo.name}: pesa más de ${maxMB} MB`)
      else if (lista.some((a) => mismoArchivo(a, archivo))) rechazados.push(`${archivo.name}: ya está agregado`)
      else if (max !== undefined && ocupados + lista.length >= max) rechazados.push(`${archivo.name}: máximo ${textoMax}`)
      else lista.push(archivo)
    }
    if (rechazados.length) mostrarAlerta({ variante: 'warning', concepto: rechazados.join(' · ') })
    if (lista.length !== base.length) onCambiar(lista)
  }

  const elegir = () => {
    if (!disabled) inputRef.current?.click()
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setArrastrando(false)
    agregar(Array.from(e.dataTransfer.files))
  }
  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (!disabled) setArrastrando(true)
  }
  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const pegados = Array.from(e.clipboardData.files)
    if (!pegados.length) return
    e.preventDefault()
    agregar(pegados)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      elegir()
    }
  }
  const onCambiarInput = (e: ChangeEvent<HTMLInputElement>) => {
    agregar(Array.from(e.target.files ?? []), unico ? [] : archivos, unico)
    e.target.value = '' // para poder volver a elegir el mismo archivo
  }

  const textoCuadro = texto ?? `Arrastra, pega o haz click para agregar ${tipos}`

  return (
    <div className={className}>
      {/* Fuera del cuadro: Cambiar también lo usa cuando el cuadro está oculto */}
      <input ref={inputRef} type="file" multiple={!unico} accept={acceptDe(TypeStorages)} hidden onChange={onCambiarInput} />
      {!lleno && (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label={textoCuadro}
          aria-disabled={disabled}
          className={classNames('rounded-3 d-flex flex-column align-items-center justify-content-center gap-2 text-center p-4 small', { 'opacity-50': disabled })}
          style={{
            cursor: disabled ? 'not-allowed' : 'pointer',
            border: `${arrastrando ? 2 : 1.5}px dashed ${arrastrando ? 'var(--bs-primary)' : 'var(--bs-border-color)'}`,
            background: arrastrando ? 'var(--bs-primary-bg-subtle)' : 'var(--bs-tertiary-bg)',
          }}
          onClick={elegir}
          onKeyDown={onKeyDown}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={() => setArrastrando(false)}
          onPaste={onPaste}
        >
          <IconCR name="subir" size={28} />
          <span>{textoCuadro}</span>
          {(maxMB || max) && (
            <span className="text-muted">
              {[max && `Hasta ${textoMax}`, maxMB && `${maxMB} MB por archivo`].filter(Boolean).join(' · ')}
            </span>
          )}
        </div>
      )}

      {guardados.length + archivos.length > 0 && (
        <div className={classNames(unico ? 'd-flex flex-column gap-2' : 'd-flex flex-wrap gap-2', { 'mt-3': !lleno })}>
          {guardados.map((guardado) => (
            <Miniatura
              key={`guardado-${guardado.id}`}
              archivo={guardado}
              enFila={unico}
              onCambiar={disabled ? undefined : elegir}
              onQuitar={disabled || !onQuitarGuardado ? undefined : () => onQuitarGuardado(guardado)}
            />
          ))}
          {archivos.map((archivo, i) => (
            <Miniatura
              key={`${archivo.name}-${archivo.size}-${archivo.lastModified}`}
              archivo={archivo}
              enFila={unico}
              onCambiar={disabled ? undefined : elegir}
              onQuitar={disabled ? undefined : () => onCambiar(archivos.filter((_, j) => j !== i))}
            />
          ))}
        </div>
      )}
      {lleno && !unico && !disabled && <div className="small text-muted mt-2">Llegaste al máximo de {textoMax}. Quita uno para agregar otro.</div>}
    </div>
  )
}
