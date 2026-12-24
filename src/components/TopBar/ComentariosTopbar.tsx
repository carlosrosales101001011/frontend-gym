import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import IconCR from '@/components/Icons/IconCR'
import ModalCR from '@/components/Modal/ModalCR'
import { BadgeCR } from '@/components/Badge/BadgeCR'
import { InputCR } from '@/components/TextFields/InputCR'
import { AvatarCirculo } from '@/components/Avatar/AvatarCirculo'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import { formatDate } from '@/helpers/FormatDate'
import { useMisComentarios, type MiComentarioProps } from '@/components/TopBar/useMisComentarios'
import { useBuscadorGlobal } from '@/components/BuscadorGlobal/useBuscadorGlobal'
import { agruparPorDia, normalizar } from '@/components/TopBar/agruparPorDia'

/**
 * Por tipo de persona: su nombre, la sección de gestión que da acceso a su perfil, la ruta del perfil (como en
 * routes/index.tsx) y la pestaña de comentarios del perfil (?view-tab=); el perfil de paciente no tiene esa pestaña.
 */
const PERFIL_POR_TIPO: Record<number, { tipo: string, seccion: string, perfil: string, tabComentarios?: string }> = {
  1: { tipo: 'Colaborador', seccion: 'gestion-empleados', perfil: 'perfil-colaborador', tabComentarios: 'comentarios' },
  2: { tipo: 'Cliente', seccion: 'gestion-clientes', perfil: 'perfil-cliente', tabComentarios: 'comentarios' },
  4: { tipo: 'Paciente', seccion: 'gestion-pacientes', perfil: 'perfil-paciente' },
}

/** Fondo al pasar el mouse por un comentario que se puede abrir (gris: sirve en modo claro y nocturno) */
const estilos = `
.mis-comentarios__item--link { cursor: pointer; transition: background 0.15s ease; }
.mis-comentarios__item--link:hover, .mis-comentarios__item--link:focus-visible { background: rgba(128, 128, 128, 0.08); outline: none; }
`

/** Tamaño de la foto de la persona comentada (px) */
const TAMANO_AVATAR = 40

/**
 * Modal "Mis comentarios": todos los comentarios que escribió el usuario, agrupados por día, con a quién se los hizo.
 * Se monta al abrirse (ver ComentariosTopbar y el módulo Comentarios del Home): así recarga cada vez.
 * Click en un comentario: lleva a la pestaña de comentarios del perfil de esa persona (si el usuario tiene la sección de gestión de su tipo).
 */
export const ModalMisComentarios = ({ onHide }: { onHide: () => void }) => {
  const navigate = useNavigate()
  const { comentarios, cargando, error, obtenerMisComentarios } = useMisComentarios()
  const { pantallas } = useBuscadorGlobal()
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    obtenerMisComentarios()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Ruta a los comentarios del perfil de la persona comentada (en el módulo donde el usuario tiene esa gestión); null si no puede abrirlo */
  const rutaPerfil = ({ persona }: MiComentarioProps) => {
    const config = PERFIL_POR_TIPO[persona?.id_tipo ?? 0]
    if (!config || !persona?.uid) return null
    const pantalla = pantallas.find((p) => p.urlSeccion === config.seccion)
    if (!pantalla) return null
    const tab = config.tabComentarios ? `?view-tab=${config.tabComentarios}` : ''
    return `${pantalla.ruta.replace(`/${config.seccion}`, '')}/${config.perfil}/${persona.uid}${tab}`
  }

  // Busca por el nombre de la persona o por el texto del comentario
  const grupos = useMemo(() => {
    const texto = normalizar(busqueda.trim())
    const filtrados = texto
      ? comentarios.filter((c) => normalizar(`${c.persona?.nombre ?? ''} ${c.comentario}`).includes(texto))
      : comentarios
    return agruparPorDia(filtrados, (c) => c.createdAt)
  }, [comentarios, busqueda])

  return (
    <ModalCR onHide={onHide} show size="md" position="center">
      <ModalCR.Header>
        <ModalCR.Title>
          Mis comentarios
          {!cargando && !error && <BadgeCR label={String(comentarios.length)} pastel="secondary" className="ms-2 align-middle" />}
        </ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        <style>{estilos}</style>
        {comentarios.length > 0 && (
          <div className="mb-2">
          <InputCR
            label="Buscar por persona o comentario"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            iconos={[{ icon: <IconCR name="search" size={16} />, position: 'left' }]}
          />
          </div>
        )}
        <div className="position-relative scroll-mode-actual overflow-x-hidden pe-1" style={{ minHeight: 120, maxHeight: '60vh' }}>
          <LoadingOverlay show={cargando} interno texto="Cargando comentarios" />
          {error && <p className="small text-danger mb-0 text-center py-4">No se pudieron cargar tus comentarios.</p>}
          {/* Estado vacío: sin comentarios, o la búsqueda no encontró nada */}
          {!error && !cargando && !grupos.length && (
            <div className="text-center py-4 opacity-75">
              <IconCR name="comentarios" size={32} />
              <p className="small mb-0 mt-2">
                {comentarios.length ? 'Ningún comentario coincide con la búsqueda.' : 'Todavía no has hecho comentarios.'}
              </p>
            </div>
          )}
          {grupos.map((grupo) => (
            <section key={grupo.dia} className="mb-3">
              <h6 className="small text-uppercase fw-bold opacity-50 mb-2">{grupo.dia}</h6>
              {grupo.items.map((c) => {
                const ruta = rutaPerfil(c)
                const tipo = PERFIL_POR_TIPO[c.persona?.id_tipo ?? 0]?.tipo
                const editado = c.updatedAt && c.updatedAt !== c.createdAt
                const abrir = () => {
                  if (!ruta) return
                  onHide()
                  navigate(ruta)
                }
                return (
                  <article
                    key={c.id}
                    className={`d-flex gap-2 p-2 rounded-3 mis-comentarios__item${ruta ? ' mis-comentarios__item--link' : ''}`}
                    {...(ruta && {
                      role: 'link',
                      tabIndex: 0,
                      title: 'Ir a los comentarios de su perfil',
                      onClick: abrir,
                      onKeyDown: (e: { key: string }) => { if (e.key === 'Enter') abrir() },
                    })}
                  >
                    <AvatarCirculo alt={c.persona?.nombre} tamano={TAMANO_AVATAR} />
                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="fw-bold small text-truncate">{c.persona?.nombre || 'Persona no encontrada'}</span>
                        {tipo && <BadgeCR label={tipo} pastel="primary" />}
                        <span className="small opacity-50 ms-auto text-nowrap" title={formatDate(new Date(c.createdAt), 'd MMMM yyyy, hh:mmam', 'd MMMM yyyy, hh:mmam')}>
                          {formatDate(new Date(c.createdAt), 'hh:mmam', 'hh:mmam')}
                        </span>
                      </div>
                      {/* El comentario como burbuja; respeta los saltos de línea */}
                      <p className="small mb-0 mt-1 px-3 py-2 rounded-3 text-break" style={{ whiteSpace: 'pre-wrap', background: 'rgba(128, 128, 128, 0.12)' }}>
                        {c.comentario}
                      </p>
                      {editado && <span className="small opacity-50">Editado</span>}
                    </div>
                  </article>
                )
              })}
            </section>
          ))}
        </div>
      </ModalCR.Body>
    </ModalCR>
  )
}

/** Ícono de comentarios del Topbar: al hacer click abre el modal con todos los comentarios del usuario */
export const ComentariosTopbar = () => {
  const [ver, setVer] = useState(false)
  return (
    <>
      <button type="button" className="topbar__icon me-2" title="Mis comentarios" aria-label="Mis comentarios" onClick={() => setVer(true)}>
        <IconCR name="comentarios" size={18} />
      </button>
      {ver && <ModalMisComentarios onHide={() => setVer(false)} />}
    </>
  )
}
