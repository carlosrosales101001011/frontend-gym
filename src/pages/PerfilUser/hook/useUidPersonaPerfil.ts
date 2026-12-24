import { useEffect, useState } from 'react'
import { usePersonaPerfil, type PersonaPerfilProps } from './usePersonaPerfil'
import { usePerfilUsuarioContexto } from './perfilUsuarioContexto'

/** Uids de la persona que ubican sus datos relacionados (comentarios, contactos de emergencia) */
type CampoUid = 'uid_comentario' | 'uid_contactoEmergencia' | 'uid_archivos'

/**
 * Uid de la persona del perfil (del contexto: la URL o el modal "Mi perfil") que una pestaña pasa a su componente.
 * Se vuelve a pedir cada vez que la pestaña se activa.
 * undefined = cargando; '' = la persona no lo tiene.
 */
export const useUidPersonaPerfil = (campo: CampoUid, activo: boolean) => {
  const { uid_person } = usePerfilUsuarioContexto()
  const { obtenerPersona } = usePersonaPerfil()
  const [uid, setUid] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (!activo || !uid_person) return
    let vigente = true
    obtenerPersona(uid_person)
      .then((persona: PersonaPerfilProps | null) => { if (vigente) setUid(persona?.[campo] ?? '') })
      .catch(() => { if (vigente) setUid('') })
    return () => { vigente = false }
  }, [activo, uid_person, campo])

  return uid
}
