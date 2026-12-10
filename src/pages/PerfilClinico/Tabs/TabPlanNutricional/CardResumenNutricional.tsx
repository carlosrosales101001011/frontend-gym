import { Col, Row } from 'react-bootstrap'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { CardSeccionCR } from '@/components/CardSeccion/CardSeccionCR'
import { useThemeStore } from '@/components/TopBar/useThemeStore'
import type { RecetaProps } from '@/pages/GestionRecetas/store/recetaSlice'
import type { ComidaPaciente } from '../../hook/usePacienteAlimentacion'

/** Kcal por gramo de cada macro */
const KCAL_POR_GRAMO = { proteinas_g: 4, carbohidratos_g: 4, grasas_g: 9 } as const
type Macro = keyof typeof KCAL_POR_GRAMO

/** Orden fijo y color de cada macro (paleta categórica validada para daltonismo, en claro y oscuro) */
const MACROS: { campo: Macro, nombre: string, claro: string, oscuro: string }[] = [
  { campo: 'proteinas_g', nombre: 'Proteína', claro: '#257de0', oscuro: '#338ced' },
  { campo: 'carbohidratos_g', nombre: 'Carbohidratos', claro: '#f47230', oscuro: '#e76624' },
  { campo: 'grasas_g', nombre: 'Grasas', claro: '#00b894', oscuro: '#00a888' },
]

const redondear = (valor: number) => Math.round(valor * 10) / 10

type CardResumenNutricionalProps = {
  comidas: ComidaPaciente[]
  recetas: RecetaProps[]
}

/**
 * Resumen nutricional del día: suma 1 porción de la receta de cada comida.
 * La dona reparte las kcal entre proteína, carbohidratos y grasas; al lado, los gramos y el % de cada uno.
 */
export const CardResumenNutricional = ({ comidas, recetas }: CardResumenNutricionalProps) => {
  const oscuro = useThemeStore((s) => s.theme) === 'dark'

  // Gramos del día de cada macro y kcal totales (por porción de cada receta)
  const totales = comidas.reduce(
    (acc, comida) => {
      const porPorcion = recetas.find((r) => r.id === comida.id_receta)?.nutricion?.por_porcion
      if (!porPorcion) return acc
      return {
        kcal: acc.kcal + Number(porPorcion.kcal || 0),
        proteinas_g: acc.proteinas_g + Number(porPorcion.proteinas_g || 0),
        carbohidratos_g: acc.carbohidratos_g + Number(porPorcion.carbohidratos_g || 0),
        grasas_g: acc.grasas_g + Number(porPorcion.grasas_g || 0),
      }
    },
    { kcal: 0, proteinas_g: 0, carbohidratos_g: 0, grasas_g: 0 },
  )

  const segmentos = MACROS.map(({ campo, nombre, claro, oscuro: colorOscuro }) => ({
    nombre,
    color: oscuro ? colorOscuro : claro,
    gramos: redondear(totales[campo]),
    kcal: totales[campo] * KCAL_POR_GRAMO[campo],
  }))
  const kcalMacros = segmentos.reduce((suma, s) => suma + s.kcal, 0)
  const porcentaje = (kcal: number) => (kcalMacros ? Math.round((kcal / kcalMacros) * 100) : 0)

  return (
    <CardSeccionCR titulo="Resumen nutricional diario" className="mb-3">
      {kcalMacros === 0 ? (
        <p className="text-muted mb-0">Agrega comidas con receta para ver el resumen del día.</p>
      ) : (
        <Row className="g-3 align-items-center">
          <Col xs={12} sm={6}>
          <div className="position-relative" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segmentos}
                  dataKey="kcal"
                  nameKey="nombre"
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={2}
                  cornerRadius={4}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {segmentos.map((s) => <Cell key={s.nombre} fill={s.color} />)}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const s = payload[0].payload as (typeof segmentos)[number]
                    return (
                      <div className="card-mode-actual rounded shadow-sm px-3 py-2 small">
                        <div className="fw-semibold">{s.nombre}</div>
                        <div>{s.gramos} g · {Math.round(s.kcal)} kcal · {porcentaje(s.kcal)}%</div>
                      </div>
                    )
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Kcal del día al centro de la dona */}
            <div className="position-absolute top-50 start-50 translate-middle text-center" style={{ pointerEvents: 'none' }}>
              <div className="fw-bold" style={{ fontSize: 28, lineHeight: 1.1 }}>{Math.round(totales.kcal)}</div>
              <div className="small opacity-75">kcal del día</div>
            </div>
          </div>
          </Col>
          <Col xs={12} sm={6}>
          {/* Leyenda con los datos: el color nunca es lo único que identifica a cada macro */}
          <table className="table table-sm mb-0 small">
            <thead>
              <tr>
                <th>Macro</th>
                <th className="text-end">Gramos</th>
                <th className="text-end">% kcal</th>
              </tr>
            </thead>
            <tbody>
              {segmentos.map((s) => (
                <tr key={s.nombre}>
                  <td>
                    <span className="d-inline-block rounded-circle me-2 align-middle" style={{ width: 10, height: 10, background: s.color }} />
                    {s.nombre}
                  </td>
                  <td className="text-end">{s.gramos} g</td>
                  <td className="text-end">{porcentaje(s.kcal)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-muted small mt-2">Suma 1 porción de la receta de cada comida.</div>
          </Col>
        </Row>
      )}
    </CardSeccionCR>
  )
}
