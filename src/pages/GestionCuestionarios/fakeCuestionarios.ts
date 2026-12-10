/** publicado: su link recibe respuestas · no_publicado: sin link público, no recibe respuestas */
export const ESTADOS_CUESTIONARIO = ['publicado', 'no_publicado'] as const
export type EstadoCuestionario = typeof ESTADOS_CUESTIONARIO[number]

/** Cuestionario (de ejemplo: el backend todavía no los guarda) */
export type CuestionarioProps = {
  id: number,
  estado: EstadoCuestionario,
  /** yyyy-MM-dd */
  fecha: string,
  /** yyyy-MM-dd: última vez que se editó */
  ultima_actualizacion: string,
  nombre: string,
  /** Link público para contestarlo */
  link: string,
  n_preguntas: number,
  /** Total de preguntas respondidas, sumando a todos los participantes (máximo n_preguntas × participantes) */
  preguntas_contestadas: number,
  /** Nombres de los usuarios que ya lo contestaron */
  usuarios_contestaron: string[],
  /** Datos del formulario de agregar (los de ejemplo no los traen) */
  descripcion?: string,
  /** Una de CATEGORIAS_CUESTIONARIO */
  categoria?: string,
  /** Las respuestas no guardan quién contestó */
  anonimo?: boolean,
  una_respuesta_por_persona?: boolean,
}

/** Categorías de ejemplo para el formulario (todavía no hay terminología en el backend) */
export const CATEGORIAS_CUESTIONARIO = ['Nutrición', 'Hábitos', 'Actividad física', 'Sueño', 'Salud digestiva', 'Bienestar emocional', 'Satisfacción', 'Otro']

export const linkDe = (slug: string) => `https://forms.tribu1.com/cuestionario/${slug}`

/** Lista de ejemplo para /gestion-cuestionario */
export const FAKE_CUESTIONARIOS: CuestionarioProps[] = [
  {
    id: 1,
    estado: 'no_publicado',
    fecha: '2026-11-04',
    ultima_actualizacion: '2026-11-18',
    nombre: 'Hábitos alimentarios',
    link: linkDe('habitos-alimentarios'),
    n_preguntas: 15,
    preguntas_contestadas: 54,
    usuarios_contestaron: ['Katia Quichca Merge', 'Luis Ramos Pérez', 'Ana Torres Vega', 'Diego Salas Cruz'],
  },
  {
    id: 2,
    estado: 'publicado',
    fecha: '2026-11-10',
    ultima_actualizacion: '2026-11-29',
    nombre: 'Frecuencia de consumo de alimentos',
    link: linkDe('frecuencia-consumo'),
    n_preguntas: 22,
    preguntas_contestadas: 40,
    usuarios_contestaron: ['Katia Quichca Merge', 'María Fernández Ríos'],
  },
  {
    id: 3,
    estado: 'publicado',
    fecha: '2026-11-15',
    ultima_actualizacion: '2026-11-15',
    nombre: 'Calidad de sueño',
    link: linkDe('calidad-sueno'),
    n_preguntas: 8,
    preguntas_contestadas: 38,
    usuarios_contestaron: ['Luis Ramos Pérez', 'Ana Torres Vega', 'Jorge Huamán Soto', 'Rosa Medina Lazo', 'Carlos Vílchez Paz'],
  },
  {
    id: 4,
    estado: 'no_publicado',
    fecha: '2026-11-20',
    ultima_actualizacion: '2026-11-22',
    nombre: 'Actividad física (IPAQ corto)',
    link: linkDe('actividad-fisica'),
    n_preguntas: 7,
    preguntas_contestadas: 7,
    usuarios_contestaron: ['Diego Salas Cruz'],
  },
  {
    id: 5,
    estado: 'publicado',
    fecha: '2026-11-25',
    ultima_actualizacion: '2026-12-01',
    nombre: 'Satisfacción con el plan nutricional',
    link: linkDe('satisfaccion-plan'),
    n_preguntas: 10,
    preguntas_contestadas: 27,
    usuarios_contestaron: ['Katia Quichca Merge', 'María Fernández Ríos', 'Rosa Medina Lazo'],
  },
  {
    id: 6,
    estado: 'no_publicado',
    fecha: '2026-12-01',
    ultima_actualizacion: '2026-12-02',
    nombre: 'Estrés y ansiedad por la comida',
    link: linkDe('estres-ansiedad'),
    n_preguntas: 12,
    preguntas_contestadas: 0,
    usuarios_contestaron: [],
  },
  {
    id: 7,
    estado: 'no_publicado',
    fecha: '2026-12-02',
    ultima_actualizacion: '2026-12-03',
    nombre: 'Síntomas digestivos',
    link: linkDe('sintomas-digestivos'),
    n_preguntas: 9,
    preguntas_contestadas: 0,
    usuarios_contestaron: [],
  },
]
