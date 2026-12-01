/** Valor de una medida: número guardado o texto que se está escribiendo */
type Medida = number | string | null | undefined

/** Número de una medida (acepta coma decimal); null si está vacía o no es válida */
const aNumero = (medida: Medida) => {
  const texto = String(medida ?? '').trim()
  const numero = Number(texto.replace(',', '.'))
  return texto && Number.isFinite(numero) ? numero : null
}

/** IMC = peso (kg) / talla² (m), con 1 decimal; vacío si falta un dato */
export const calcularImc = (peso: Medida, talla: Medida) => {
  const kg = aNumero(peso)
  const m = aNumero(talla)
  return kg && m ? (kg / (m * m)).toFixed(1) : ''
}

/** Clasificación del IMC (OMS) y su color de Bootstrap: verde normal, amarillo bajo peso o sobrepeso, rojo obesidad */
export const clasificarImc = (imc: string) => {
  const valor = aNumero(imc)
  if (valor === null) return null
  if (valor < 18.5) return { texto: 'Bajo peso', color: 'warning' } as const
  if (valor < 25) return { texto: 'Normal', color: 'success' } as const
  if (valor < 30) return { texto: 'Sobrepeso', color: 'warning' } as const
  return { texto: 'Obesidad', color: 'danger' } as const
}

/** PGC (porcentaje de grasa corporal) = masa grasa corporal (kg) / peso (kg) × 100, con 1 decimal; vacío si falta un dato */
export const calcularPgc = (masaGrasa: Medida, peso: Medida) => {
  const grasa = aNumero(masaGrasa)
  const kg = aNumero(peso)
  return grasa !== null && kg ? ((grasa / kg) * 100).toFixed(1) : ''
}

/** Colores de los tramos de las barras: fondo pastel y texto del mismo color 50% más oscuro */
export const COLORES_RANGO = {
  azul: { fondo: '#a7c7e7', texto: '#536373' },
  verde: { fondo: '#b4e4b4', texto: '#5a725a' },
  mostaza: { fondo: '#f2d479', texto: '#796a3c' },
  rojo: { fondo: '#f4a6a6', texto: '#7a5353' },
} as const
export type ColorRango = keyof typeof COLORES_RANGO

/** Tramo de una barra de rangos: hasta qué valor llega, su nombre y su color */
export type RangoMedida = { hasta: number, texto: string, color: ColorRango }
/** Escala de una barra: desde dónde empieza y sus tramos de menor a mayor (el último llega hasta el final) */
export type EscalaMedida = { desde: number, rangos: RangoMedida[] }

/** Escala del IMC (OMS), igual que clasificarImc */
export const ESCALA_IMC: EscalaMedida = {
  desde: 15,
  rangos: [
    { hasta: 18.5, texto: 'Bajo peso', color: 'azul' },
    { hasta: 25, texto: 'Normal', color: 'verde' },
    { hasta: 30, texto: 'Sobrepeso', color: 'mostaza' },
    { hasta: 40, texto: 'Obesidad', color: 'rojo' },
  ],
}

/** Escala del PGC según el sexo (rangos de InBody): el normal de la mujer es más alto */
export const ESCALA_PGC: Record<'masculino' | 'femenino', EscalaMedida> = {
  masculino: {
    desde: 0,
    rangos: [
      { hasta: 10, texto: 'Bajo', color: 'azul' },
      { hasta: 20, texto: 'Normal', color: 'verde' },
      { hasta: 40, texto: 'Alto', color: 'rojo' },
    ],
  },
  femenino: {
    desde: 5,
    rangos: [
      { hasta: 18, texto: 'Bajo', color: 'azul' },
      { hasta: 28, texto: 'Normal', color: 'verde' },
      { hasta: 50, texto: 'Alto', color: 'rojo' },
    ],
  },
}

/** Escala del PGC según el sexo de la terminología ("Masculino" / "Femenino"); null si no está registrado */
export const escalaPgcDeSexo = (sexo?: string | null) => {
  const texto = sexo?.trim().toLowerCase()
  if (texto?.startsWith('fem')) return ESCALA_PGC.femenino
  if (texto?.startsWith('mas')) return ESCALA_PGC.masculino
  return null
}

/** Posición (0 a 100 %) de un número en la escala; si se sale, queda en el borde */
export const posicionEnEscala = (numero: number, { desde, rangos }: EscalaMedida) => {
  const hasta = rangos[rangos.length - 1].hasta
  return Math.min(100, Math.max(0, ((numero - desde) / (hasta - desde)) * 100))
}

/** Tramo de la escala donde cae el valor (el primero o el último si se sale); null si no hay valor */
export const clasificarEnEscala = (valor: Medida, { rangos }: EscalaMedida) => {
  const numero = aNumero(valor)
  if (numero === null) return null
  return rangos.find((r) => numero < r.hasta) ?? rangos[rangos.length - 1]
}

/** Relación cintura-cadera = cintura (cm) / cadera (cm), con 2 decimales; vacío si falta un dato */
export const calcularCinturaCadera = (cintura: Medida, cadera: Medida) => {
  const cmCintura = aNumero(cintura)
  const cmCadera = aNumero(cadera)
  return cmCintura && cmCadera ? (cmCintura / cmCadera).toFixed(2) : ''
}
