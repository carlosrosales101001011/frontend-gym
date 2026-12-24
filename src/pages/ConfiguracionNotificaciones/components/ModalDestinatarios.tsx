import { useEffect, useState } from 'react'
import ModalCR from '@/components/Modal/ModalCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import IconCR from '@/components/Icons/IconCR'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import { InputCR } from '@/components/TextFields/InputCR'
import { PersonaConAvatar } from '@/components/Avatar/PersonaConAvatar'
import { normalizeText } from '@/helpers/strings'
import type { NotificacionProps } from '../hook/useNotificaciones'
import { useDestinatarios, type UsuarioDestinatarioProps } from '../hook/useDestinatarios'

const nombreDe = (u: UsuarioDestinatarioProps) => `${u.nombres} ${u.apellidos}`.trim()

type ModalDestinatariosProps = {
  notificacion: NotificacionProps
  onHide: () => void
}

/** A quiénes les llega la notificación: usuarios activos de la empresa con un check cada uno */
export const ModalDestinatarios = ({ notificacion, onHide }: ModalDestinatariosProps) => {
  const { usuarios, guardados, cargando, guardando, error, obtener, guardar } = useDestinatarios(notificacion.id)
  /** Marcados en pantalla (se guardan con "Guardar") */
  const [marcados, setMarcados] = useState<Set<number>>(new Set())
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    obtener()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Al llegar lo guardado, quedan marcados
  useEffect(() => {
    setMarcados(new Set(guardados))
  }, [guardados])

  const texto = normalizeText(busqueda.trim())
  const visibles = texto
    ? usuarios.filter((u) => normalizeText(`${nombreDe(u)} ${u.usuario ?? ''} ${u.label_rol ?? ''}`).includes(texto))
    : usuarios
  const todosVisiblesMarcados = visibles.length > 0 && visibles.every((u) => marcados.has(u.id))

  const alternar = (id: number) => {
    setMarcados((actual) => {
      const nuevo = new Set(actual)
      if (nuevo.has(id)) nuevo.delete(id)
      else nuevo.add(id)
      return nuevo
    })
  }

  /** Marca o desmarca a todos los que se ven (respeta la búsqueda) */
  const alternarVisibles = () => {
    setMarcados((actual) => {
      const nuevo = new Set(actual)
      visibles.forEach((u) => (todosVisiblesMarcados ? nuevo.delete(u.id) : nuevo.add(u.id)))
      return nuevo
    })
  }

  const onGuardar = async () => {
    if (await guardar([...marcados])) onHide()
  }

  return (
    <ModalCR show onHide={onHide} size="md" position="center" closeOnBackdrop={!guardando} closeOnEsc={!guardando}>
      <ModalCR.Header>
        <ModalCR.Title>Destinatarios de "{notificacion.titulo}"</ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        <InputCR label="Buscar usuario" name="buscar-usuario" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
          iconos={[{ icon: <IconCR name="search" size={14} /> }]} />
        <div className="d-flex align-items-center justify-content-between gap-2 px-2 mb-2">
          <label className="d-inline-flex align-items-center gap-2 small fw-semibold" style={{ cursor: visibles.length ? 'pointer' : 'default' }}>
            <input type="checkbox" className="form-check-input m-0" checked={todosVisiblesMarcados} disabled={!visibles.length} onChange={alternarVisibles} />
            {texto ? 'Marcar los encontrados' : 'Marcar todos'}
          </label>
          <span className="small text-muted">{marcados.size} de {usuarios.length} seleccionados</span>
        </div>
        <div className="position-relative border rounded-3 overflow-auto" style={{ minHeight: 120, maxHeight: 360 }}>
          <LoadingOverlay show={cargando} interno texto="Cargando usuarios" />
          {error && <p className="small text-danger text-center m-3">{error}</p>}
          {!error && !cargando && visibles.length === 0 && (
            <p className="small text-muted text-center m-3">{texto ? 'Ningún usuario coincide con la búsqueda.' : 'No hay usuarios activos en tu empresa.'}</p>
          )}
          {visibles.map((u) => (
            <label key={u.id} className={`d-flex align-items-center gap-3 px-3 py-2 border-bottom ${marcados.has(u.id) ? 'bg-primary-subtle' : ''}`} style={{ cursor: 'pointer' }}>
              <input type="checkbox" className="form-check-input m-0 flex-shrink-0" checked={marcados.has(u.id)} onChange={() => alternar(u.id)} />
              <PersonaConAvatar tamano={32} avatar={u.avatar} nombre={
                <span className="d-flex flex-column lh-sm">
                  <span className="fw-semibold">{nombreDe(u)}</span>
                  <span className="small text-muted">{[u.usuario && `@${u.usuario}`, u.label_rol].filter(Boolean).join(' · ')}</span>
                </span>
              } />
            </label>
          ))}
        </div>
        <div className="d-flex align-items-center mt-3">
          <ButtonCR label={guardando ? 'Guardando...' : 'Guardar'} disabled={guardando || cargando || !!error} onClick={onGuardar} />
          <ButtonCR label="Cancelar" variant="link" onClick={onHide} disabled={guardando} />
        </div>
      </ModalCR.Body>
    </ModalCR>
  )
}
