import { PageBreadCumb } from '@/components/PageBreadCumb/PageBreadCumb'
import { HeaderApp } from './components/HeaderApp'
import { BodyApp } from './components/BodyApp'

export const App = () => {
  return (
    <div className="p-2">
      <PageBreadCumb title="Comparativa de ventas mensuales"/>
      <HeaderApp/>
      <BodyApp/>
    </div>
  )
}
