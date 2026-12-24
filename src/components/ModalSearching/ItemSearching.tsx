import React from 'react'
import IconCR from '@/components/Icons/IconCR'
import { FotoEncuadrada } from '@/components/Avatar/FotoEncuadrada'
import type { AjusteFoto } from '@/components/Avatar/encuadreFoto'

const TAMANO_AVATAR = 50

type ItemSearchingProps = {
  id: number;
  nombre: string;
  dni: string;
  avatar?: string;
  /** Encuadre de la foto (x, y, zoom); sin él se muestra centrada */
  ajusteAvatar?: AjusteFoto | null;
  email?:string;
  telefono?:string;
  onClick?: (id: number) => void;
  /** Oculta id, dni, email y telefono; muestra solo avatar y nombre. */
  soloNombre?: boolean;
  /** Diámetro del avatar en px (default 50); más chico para usarlo dentro de un campo */
  tamanoAvatar?: number;
}

export const ItemSearching: React.FC<ItemSearchingProps> = ({ id, nombre, dni, avatar, ajusteAvatar, email, telefono, onClick, soloNombre = false, tamanoAvatar = TAMANO_AVATAR }) => {
  return (
    <div
      className={`d-flex align-items-center w-100 p-1 rounded-2 item-hover-actual ${email}`}
      onClick={() => onClick?.(id)}
    >
      <div className="d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: tamanoAvatar, height: tamanoAvatar, borderRadius: '50%', overflow: 'hidden', backgroundColor: 'var(--cr-input-bg)' }}>
        {avatar ? (
          <FotoEncuadrada src={avatar} alt={nombre} tamano={tamanoAvatar} ajuste={ajusteAvatar} ampliable />
        ) : (
          <IconCR name="user" size={18} />
        )}
      </div>
      <div className="mx-2 flex-grow-1" style={{ minWidth: 0 }}>
        {/* Solo nombre (dentro de un campo): una línea, cortada con "…" */}
        <div className={`fw-bold color-mode-actual ${soloNombre ? 'text-truncate' : ''}`} style={{ fontSize: soloNombre ? '14px' : '15px' }} title={nombre}>{nombre}</div>
        {!soloNombre && (
          <p className=" color-mode-actual d-flex flex-column m-0" style={{ fontSize: '12px' }}>
            <span className=''>
              {dni.trim().length===0?``:`Dni: ${dni}`}
            </span>
            <span className=''>
            {telefono?.trim().length===0?'':`Telefono: ${telefono}`}
            </span>

          </p>
        )}
      </div>
      {/* {!soloNombre && (
        <div className=" color-mode-actual" style={{ fontSize: '12px' }}>#{id}</div>
      )} */}
    </div>
  )
}
