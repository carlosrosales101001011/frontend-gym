import React, { useEffect, useMemo, useState } from 'react';
import { BuscadorGlobal } from '@/components/BuscadorGlobal/BuscadorGlobal';
import { useSelector } from 'react-redux';
import type { RootState } from '@/stores/Store';
import type { moduloProps } from '@/routes/store/moduloSlice';
import { usePermisosStore } from '@/hook/usePermisosStore';
import IconCR, { type IconName } from '@/components/Icons/IconCR';
import ModalCR from '@/components/Modal/ModalCR';
import getDateHoy from '@/helpers/getDateHoy';
import { useAuth } from '@/hook/useAuth';
import { useSesionStore } from '@/hook/useSesionStore';
import { useUbicacionUsuario } from '@/hook/useUbicacionUsuario';
import { useIrAModulo } from '@/hook/useIrAModulo';
import { LogoEmpresa } from '@/components/LogoEmpresa/LogoEmpresa';
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay';
import { ModalMisComentarios } from '@/components/TopBar/ComentariosTopbar';
import { ModalMisActividades } from '@/components/TopBar/ModalMisActividades';
import { ModalMisNotificaciones, VigiaNotificaciones } from '@/components/TopBar/Notificaciones';
import { ModalAnuncios } from '@/components/Anuncios/ModalAnuncios';
import { ModalMiPerfil } from '@/pages/PerfilUser/ModalMiPerfil';
import { ID_TIPO_MODULO_EMPRESARIAL, ID_TIPO_MODULO_PERSONAL } from '@/stores/permisos/permisoSlice';

/**
 * NOTA DE INTEGRACIÓN
 * --------------------
 * El diseño de referencia muestra datos que hoy no existen en `moduloProps`
 * (contador de secciones, badges tipo "12 por aprobar", flag de "sin acceso",
 * usuario/planta/fecha del header). Para no inventar campos en tu store,
 * este componente los lee de forma opcional con `as any` y cae a valores
 * vacíos si no vienen. Cuando el backend los exponga, basta con tipar
 * `moduloProps` con esos campos y quitar los casts.
 *
 * Campos opcionales esperados por módulo (todos opcionales):
 *  - badge_texto?: string       -> "12 por aprobar", "3 bajo mínimo"
 *  - secciones?: number         -> "6" en la esquina de la tarjeta
 *  - sin_acceso?: boolean       -> pinta la tarjeta como bloqueada
 *  - notificaciones?: number    -> burbuja verde en módulos personales
 */

type ModuloExtra = {
  badge_texto?: string;
  secciones?: number;
  sin_acceso?: boolean;
  notificaciones?: number;
};

/** Módulos personales sin secciones: en vez de entrar, abren su modal (url de la tabla modulo) */
const URL_MODULO_COMENTARIOS = 'comentarios';
const URL_MODULO_AUDITORIA = 'auditoria-actividades';
const URL_MODULO_NOTIFICACIONES = 'notificaciones';
const URL_MODULO_ANUNCIOS = 'anuncios';
const URL_MODULO_MI_PERFIL = 'mi-perfil';
const MODULOS_CON_MODAL = [URL_MODULO_COMENTARIOS, URL_MODULO_AUDITORIA, URL_MODULO_NOTIFICACIONES, URL_MODULO_ANUNCIOS, URL_MODULO_MI_PERFIL];

const withExtra = (m: moduloProps) => m as moduloProps & ModuloExtra;

/** Módulos de un tipo, con los fijados primero */
const modulosDeTipo = (modulos: moduloProps[], id_tipo: number) => modulos
  .filter((m) => m.modulo?.id_tipo === id_tipo)
  .sort((a, b) => Number(!!b.is_fijado) - Number(!!a.is_fijado));

export const ModulosHome: React.FC = () => {
  const [selected, setSelected] = useState<number>(0);
  const { obtenerModulos, loadingModulos, cambiarFijado } = usePermisosStore();
  const { modulos } = useSelector((state: RootState) => state.PERMISO);

  useEffect(() => {
    obtenerModulos();
  }, []);

  const entrarAModulo = useIrAModulo();
  // Comentarios, Auditoría de actividades, Notificaciones, Anuncios y Mi perfil abren su modal ("Mis comentarios" / "Mis actividades" / "Mis notificaciones" / "Anuncios" / "Mi perfil"); null = ninguno
  const [modalAbierto, setModalAbierto] = useState<string | null>(null);
  const cerrarModal = () => setModalAbierto(null);
  const irAModulo = (modulo: moduloProps) => {
    const url = modulo.modulo?.url ?? '';
    if (MODULOS_CON_MODAL.includes(url) && !withExtra(modulo).sin_acceso) {
      setModalAbierto(url);
      return;
    }
    if (entrarAModulo(withExtra(modulo))) setSelected(modulo.id);
  };

  // const favoritos = useMemo(() => modulos.filter((f) => f.is_favorito), [modulos]);
  // Chincheta (se guarda en modulo_x_user.is_fijado): los módulos fijados van primero, manteniendo el orden entre ellos
  const alternarFijado = (id: number) => {
    const modulo = modulos.find((m) => m.id === id);
    if (modulo) cambiarFijado(id, !modulo.is_fijado);
  };
  const empresariales = useMemo(() => modulosDeTipo(modulos, ID_TIPO_MODULO_EMPRESARIAL), [modulos]);
  const personales = useMemo(() => modulosDeTipo(modulos, ID_TIPO_MODULO_PERSONAL), [modulos]);

  const fechaHoy = useMemo(() => {
    const { anio, dia, date, mes, hora, minuto } = getDateHoy();
    return `${dia} ${date} ${mes} ${anio} · ${hora}:${minuto.toString().padStart(2, '0')}`;
  }, []);

  // Distrito y ciudad del navegador del usuario; '' si no da permiso de ubicación
  const ubicacion = useUbicacionUsuario();
  const { nombreUsuario, obtenerUsuarioSesion } = useSesionStore();
  // Mientras /user/me (con guard) responde se ve un skeleton en lugar del nombre
  const [cargandoNombre, setCargandoNombre] = useState(true);
  useEffect(() => {
    obtenerUsuarioSesion().finally(() => setCargandoNombre(false));
  }, []);
  // Borra el token de localStorage; AuthGuard redirige solo a /login
  const { logout } = useAuth();

  return (
    <div className="nk-home">
      <style>{nkStyles}</style>
      {/* Sin Topbar no hay campanita: igual suenan las notificaciones que llegan */}
      <VigiaNotificaciones />
      <LoadingOverlay show={loadingModulos} texto='Cargando módulos' />
      {/* Se montan al abrirse: así recargan cada vez */}
      {modalAbierto === URL_MODULO_COMENTARIOS && <ModalMisComentarios onHide={cerrarModal} />}
      {modalAbierto === URL_MODULO_AUDITORIA && <ModalMisActividades show onHide={cerrarModal} />}
      {modalAbierto === URL_MODULO_NOTIFICACIONES && <ModalMisNotificaciones onHide={cerrarModal} />}
      {modalAbierto === URL_MODULO_ANUNCIOS && <ModalAnuncios onHide={cerrarModal} />}
      {modalAbierto === URL_MODULO_MI_PERFIL && <ModalMiPerfil onHide={cerrarModal} />}

      <header className="nk-header">
        <div className="nk-logo">
          <LogoEmpresa alto={50} />
        </div>
        
      </header>
      {/* Ctrl+K lo enfoca */}
      <BuscadorGlobal />
      {/* Fijo abajo a la derecha; en mobile queda solo el ícono */}
      <button type="button" className="nk-logout" onClick={logout} title="Cerrar sesión" aria-label="Cerrar sesión">
        <IconCR name="power" size={18} className="nk-logout-icon" />
        <span className="nk-logout-text">Cerrar sesión</span>
      </button>

      <main className="nk-main">
        <div className="nk-welcome">
          <div>
            <span className="nk-eyebrow">Bienvenido</span>
            <h1 className="nk-title">
              {/* Si ya estaba en el store (ej. al volver de un módulo) se muestra sin esperar */}
              {nombreUsuario || (cargandoNombre && <span className="skeleton-cr nk-title-skeleton" aria-label="Cargando usuario" />)}
            </h1>
          </div>
          <div className="nk-meta">{fechaHoy}{ubicacion && ` · ${ubicacion}`}</div>
        </div>
        {/* Empresariales a la izquierda y personales a la derecha; en pantallas chicas, uno debajo del otro */}
        <div className="nk-columns">
          <SeccionModulos titulo="Módulos empresariales" icono="modulos" modulos={empresariales} cargando={loadingModulos}
            selected={selected} onClick={irAModulo} onAlternarFijado={alternarFijado} />
          <SeccionModulos titulo="Módulos personales" icono="user" modulos={personales} cargando={loadingModulos}
            selected={selected} onClick={irAModulo} onAlternarFijado={alternarFijado} />
        </div>
      </main>
    </div>
  );
};

type ItemClickProps = {
  opt: moduloProps;
  isActive: boolean;
  onClick: (m: moduloProps) => void;
};

// const FavoritoCard: React.FC<ItemClickProps> = ({ opt, isActive, onClick }) => {
//   const color = colorPorTexto(opt.modulo.label);
//   // const extra = withExtra(opt);
//   return (
//     <button
//       type="button"
//       className={`nk-fav-card${isActive ? ' is-active' : ''}`}
//       onClick={() => onClick(opt)}
//       style={{ borderColor: isActive ? color.fg : undefined }}
//     >
//       <span className="nk-fav-star">★</span>
//       <span className="nk-icon-badge" style={{ background: color.fg }}>
//         <IconCR name={opt.modulo.icono || 'no-icon'} size={20} />
//       </span>
//       <span className="nk-fav-title">{opt.modulo.label}</span>
//       {/* {opt.modulo.descripcion && <span className="nk-fav-desc">{opt.modulo.descripcion}</span>} */}
//       {/* {extra.badge_texto && <span className="nk-fav-badge" style={{ color: color.fg }}>{extra.badge_texto}aaaa</span>} */}
//     </button>
//   );
// };

/** Módulos que se ven en la página (si hay más fijados que esto, se ven todos los fijados) */
const MODULOS_VISIBLES = 5;

type SeccionModulosProps = {
  titulo: string;
  icono: IconName;
  /** Con los fijados primero */
  modulos: moduloProps[];
  cargando: boolean;
  selected: number;
  onClick: (m: moduloProps) => void;
  onAlternarFijado?: (id: number) => void;
};

/** Una columna del Home: los primeros módulos y, si hay más, una tarjeta que los abre todos en un modal */
const SeccionModulos: React.FC<SeccionModulosProps> = ({ titulo, icono, modulos, cargando, selected, onClick, onAlternarFijado }) => {
  const [verModal, setVerModal] = useState(false);
  const cantidadVisible = Math.max(MODULOS_VISIBLES, modulos.filter((m) => m.is_fijado).length);
  const ocultos = Math.max(0, modulos.length - cantidadVisible);

  const pintarModulo = (opt: moduloProps) => (
    <ModuloCard key={opt.id} opt={opt} isActive={selected === opt.id} onClick={onClick}
      fijado={!!opt.is_fijado} onAlternarFijado={onAlternarFijado} />
  );

  return (
    <section>
      <h2 className="nk-section-label">
        <IconCR name={icono} size={15} />
        {titulo}
        <span className="nk-count-pill">{modulos.length}</span>
      </h2>
      <div className="nk-modulo-grid">
        {modulos.slice(0, cantidadVisible).map(pintarModulo)}
        {ocultos > 0 && (
          <button type="button" className="nk-mod-card card-mode-actual" onClick={() => setVerModal(true)}>
            <span className="nk-mod-top nk-icon-badge nk-icon-badge--sm icono-modulo">
              <IconCR name="plus" size={22} className="" />
            </span>
            <span className="nk-mod-title">
              Ver {ocultos} {ocultos === 1 ? 'módulo' : 'módulos'} más...
            </span>
          </button>
        )}
      </div>
      {verModal && (
        <ModalCR show onHide={() => setVerModal(false)} size="xl" position="center" style={{ maxWidth: 1300 }}>
          <ModalCR.Header>
            <ModalCR.Title>{titulo}</ModalCR.Title>
          </ModalCR.Header>
          <ModalCR.Body>
            <div className="nk-modulo-grid nk-modulo-grid--modal">{modulos.map(pintarModulo)}</div>
          </ModalCR.Body>
        </ModalCR>
      )}
      {!cargando && modulos.length === 0 && <p className="opacity-75 mb-0">No tienes {titulo.toLowerCase()}.</p>}
    </section>
  );
};

type ModuloCardProps = ItemClickProps & {
  /** Chincheta negra (fijado) o contorneada */
  fijado?: boolean;
  /** Sin esta función no se muestra la chincheta (módulos personales: "Mis módulos" solo lista empresariales) */
  onAlternarFijado?: (id: number) => void;
};

const ModuloCard: React.FC<ModuloCardProps> = ({ opt, isActive, onClick, fijado = false, onAlternarFijado }) => {
  const extra = withExtra(opt);
  const bloqueado = !!extra.sin_acceso;
  return (
    <button
      type="button"
      className={`nk-mod-card${isActive ? ' is-active' : ''}${bloqueado ? ' is-locked' : ''} card-mode-actual`}
      onClick={() => onClick(opt)}
      disabled={bloqueado}
    >
      <div className="nk-mod-top">
        <span className={`nk-icon-badge nk-icon-badge--sm icono-modulo${bloqueado ? ' icono-modulo--bloqueado' : ''}`}>
          <IconCR name={opt.modulo.icono || 'no-icon'} size={22} className="" />
        </span>
      </div>
      <div className="nk-mod-texto">
        <span className="nk-mod-title">{opt.modulo.label}</span>
        {
          opt.modulo.descripcion && <span className="nk-mod-desc" title={opt.modulo.descripcion}>{opt.modulo.descripcion}</span>
        }
      </div>
      {/* Chincheta al lado derecho (solo en el Home): solo ella fija/desfija, sin entrar al módulo.
          span (no button): la tarjeta ya es un botón */}
      {onAlternarFijado && (
        <span
          role="button"
          tabIndex={0}
          className={`nk-mod-pin${fijado ? ' is-fijado' : ''}`}
          title={fijado ? 'Quitar de fijados' : 'Fijar módulo'}
          aria-label={fijado ? 'Quitar de fijados' : 'Fijar módulo'}
          aria-pressed={fijado}
          onClick={(e) => { e.stopPropagation(); onAlternarFijado(opt.id); }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            e.stopPropagation();
            onAlternarFijado(opt.id);
          }}
        >
          <IconCR name={fijado ? 'fijado' : 'fijadoVacio'} size={17} className="" />
        </span>
      )}
    </button>
  );
};

const nkStyles = `
.nk-home {
  min-height: 100vh;
  color: #1F2421;
}
.nk-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center; /* solo lleva el logo de la empresa, centrado */
  gap: 24px;
  padding: 24px 28px 9px;
}
.nk-logo { display: flex; align-items: center; gap: 10px; }
.nk-logout {
  position: fixed; right: 24px; bottom: 24px; z-index: 1030;
  display: inline-flex; align-items: center; gap: 8px;
  height: 44px; padding: 0 18px 0 14px;
  border: none; border-radius: 999px;
  background: var(--bs-primary); cursor: pointer;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
  transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
}
.nk-logout, .nk-logout * { color: #fff !important; }
.nk-logout:hover { filter: brightness(0.9); transform: translateY(-2px); box-shadow: 0 12px 24px rgba(0, 0, 0, 0.3); }
.nk-logout:active { transform: translateY(0); }
.nk-logout-text { font-size: 13px; font-weight: 600; }

.nk-main { max-width: 1500px; margin: 0 auto; padding: 10px 24px; }
.nk-welcome { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 28px; }
.nk-eyebrow { font-size: 11px; letter-spacing: 0.08em; color: #A6A192; font-weight: 700; text-transform: uppercase; }
.nk-title { font-size: 30px; margin: 4px 0 0; font-weight: 700; }
.nk-title-skeleton { display: inline-block; width: 260px; max-width: 70vw; height: 30px; vertical-align: middle; }
.nk-meta { font-size: 13px; color: #8B8B83; }

.nk-section { margin-bottom: 28px; }
.nk-section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.nk-section-label {
  display: flex; align-items: center; gap: 8px; margin: 0 0 12px; font-size: 13px; font-weight: 600;
}
.nk-section-label--muted { color: #8B8B83; }
.nk-count-pill {
  padding: 1px 8px; border-radius: 999px; background: rgba(128, 128, 128, 0.15); font-size: 11px; font-weight: 600;
}

.nk-fav-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; }
.nk-fav-card, .nk-fav-add {
  position: relative; text-align: center; border-radius: 12px; padding: 16px;
  display: flex; flex-direction: row; gap: 6px; cursor: pointer;
}
.nk-fav-card {
  background: #EEF6F0; border: 1px solid #DCEBDF; min-height: 80px;
}
.nk-fav-card.is-active { box-shadow: 0 0 0 2px rgba(30,122,82,0.25); }
.nk-fav-star { position: absolute; top: 12px; right: 14px; color: #1E7A52; font-size: 13px; }
.nk-fav-title { font-weight: 700; font-size: 14px; margin-top: 2px; }
.nk-fav-desc { font-size: 12px; color: #6E7A72; }
.nk-fav-badge { font-size: 12px; font-weight: 600; margin-top: 4px; }
.nk-fav-add {
  border: 1.5px dashed #DDD8CB; background: transparent; align-items: center; justify-content: center;
  color: #A6A192; font-size: 13px; min-height: 80px;
}
.nk-fav-add span:first-child { font-size: 18px; margin-bottom: 4px; }

.nk-columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 40px; align-items: start; padding-bottom: 80px; }
.nk-modulo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 275px), 1fr)); gap: 12px; }
.nk-mod-card {
  display: flex; align-items: center; gap: 12px; min-width: 0; padding: 13px 15px; text-align: left; cursor: pointer;
  background: #fff; border: 1px solid #EBE7DD; border-radius: 10px;
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}
.nk-mod-card:not(.is-locked):hover { border-color: var(--bs-primary); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); }
.nk-mod-card.is-active { border-color: var(--bs-primary); }
.nk-mod-card.is-locked { cursor: not-allowed; background: #FBFAF6; color: #A6A192; }
.nk-mod-top { flex-shrink: 0; }
.nk-mod-texto { display: flex; flex-direction: column; flex: 1; min-width: 0; }
/* Modal con todos los módulos: 5 columnas y la descripción completa */
.nk-modulo-grid--modal { grid-template-columns: repeat(5, minmax(0, 1fr)); }
.nk-modulo-grid--modal .nk-mod-card { align-items: flex-start; }
.nk-modulo-grid--modal .nk-mod-desc { white-space: normal; }
@media (max-width: 1100px) { .nk-modulo-grid--modal { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 767.98px) { .nk-modulo-grid--modal { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 480px) { .nk-modulo-grid--modal { grid-template-columns: minmax(0, 1fr); } }
.nk-mod-pin {
  display: inline-flex; margin-right: -4px; padding: 6px; flex-shrink: 0;
  border-radius: 8px; color: #9a9a9a; cursor: pointer;
}
.nk-mod-pin:hover { background: rgba(0, 0, 0, .06); color: #000; }
.nk-mod-pin.is-fijado { color: #000; }
.nk-mod-pin svg { color: inherit !important; }
.nk-mod-title { font-weight: 600; font-size: 16px; line-height: 1.35; }
.nk-mod-card.is-locked .nk-mod-title { color: inherit; }
.nk-mod-desc { font-size: 13.5px; line-height: 1.35; color: #8B8B83; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.nk-count-badge {
  background: #F5F3EC; color: #6E6A5C; font-size: 11px; font-weight: 700;
  border-radius: 999px; padding: 1px 8px;
}
.nk-locked-pill {
  background: #F0EEE6; color: #A6A192; font-size: 10.5px; font-weight: 600;
  border-radius: 999px; padding: 2px 8px;
}

.nk-icon-badge {
  width: 36px; height: 36px; border-radius: 9px; display: flex; align-items: center; justify-content: center; color: #fff;
}
.nk-icon-badge--sm { width: 38px; height: 38px; border-radius: 10px; }

@media (max-width: 960px) {
  .nk-columns { grid-template-columns: minmax(0, 1fr); gap: 28px; }
}
@media (max-width: 640px) {
  .nk-header { flex-wrap: wrap; }
  .nk-logout { right: 16px; bottom: 16px; width: 48px; height: 48px; padding: 0; justify-content: center; }
  .nk-logout-text { display: none; }
}
`;

export default ModulosHome;