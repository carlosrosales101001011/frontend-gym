import '@/App.css'
import '@/assets/scss/app.scss';
// import { DataTableView } from '@/pages/Gestion/DataTableView';
import { AppRoutes } from '@/routes';
import { ContenedorAlertasCR } from '@/components/Alerta/AlertaCR';
import { ContenedorNotificacionesCR } from '@/components/Notification/NotificationCR';
function App() {
  return (
    <>
    <AppRoutes/>
    <ContenedorAlertasCR/>
    <ContenedorNotificacionesCR/>
    </>
  )
}

export default App
