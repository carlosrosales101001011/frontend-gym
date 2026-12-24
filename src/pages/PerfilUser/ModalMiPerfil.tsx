import { lazy, Suspense } from 'react'
import ModalCR from '@/components/Modal/ModalCR'
import { LoadingOverlay } from '@/components/Loading/LoadingOverlay'
import { useSesionStore } from '@/hook/useSesionStore'

// La página de perfil se carga recién al abrir el modal (no pesa en el home)
const PerfilUsuario = lazy(() => import('./App').then((m) => ({ default: m.App })))

/** Módulo "Mi perfil" del home: el perfil completo del usuario logueado (tarjeta y pestañas) dentro de un modal */
export const ModalMiPerfil = ({ onHide }: { onHide: () => void }) => {
  const { usuario } = useSesionStore()
  const uuid = usuario?.uuid

  return (
    <ModalCR onHide={onHide} show size="xl" position="center" style={{ maxWidth: 1300 }}>
      <ModalCR.Header>
        <ModalCR.Title>Mi perfil</ModalCR.Title>
      </ModalCR.Header>
      <ModalCR.Body>
        {uuid ? (
          <Suspense fallback={<div className="position-relative" style={{ height: '78vh' }}><LoadingOverlay show interno texto="Cargando perfil" /></div>}>
            <PerfilUsuario uidPersona={uuid} enModal />
          </Suspense>
        ) : (
          <p className="text-center text-muted my-4">No se pudo abrir tu perfil. Vuelve a intentarlo en unos segundos.</p>
        )}
      </ModalCR.Body>
    </ModalCR>
  )
}
