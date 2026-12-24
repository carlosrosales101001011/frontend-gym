import dayjs from 'dayjs'

/** Anuncio de la empresa para sus usuarios (de ejemplo: el backend todavía no los guarda) */
export type AnuncioProps = {
  id: number,
  titulo: string,
  /** Puede tener saltos de línea */
  contenido: string,
  /** Quién lo publicó */
  autor: string,
  /** Área que lo publica */
  area: string,
  /** yyyy-MM-ddTHH:mm */
  fecha: string,
  /** Se resalta en la lista */
  importante: boolean,
}

/** Fecha relativa a hoy, para que los datos de ejemplo no envejezcan: enDias(-1, '09:00') = ayer a las 9 */
const enDias = (dias: number, hora: string) => `${dayjs().add(dias, 'day').format('YYYY-MM-DD')}T${hora}`

/** Del más reciente al más antiguo */
export const FAKE_ANUNCIOS: AnuncioProps[] = [
  {
    id: 1, titulo: 'Horario de atención por fiestas', importante: true, autor: 'Gerencia', area: 'Administración', fecha: enDias(0, '08:30'),
    contenido: 'El 24 y el 31 de diciembre atenderemos de 7:00 a 13:00.\nEl 25 de diciembre y el 1 de enero el centro estará cerrado.',
  },
  {
    id: 2, titulo: 'Nueva sala de evaluación nutricional', importante: false, autor: 'Carla Ríos', area: 'Nutrición', fecha: enDias(0, '07:45'),
    contenido: 'Desde esta semana las evaluaciones se hacen en la sala 2 del segundo piso, con la nueva balanza de bioimpedancia.',
  },
  {
    id: 3, titulo: 'Reunión general de fin de año', importante: true, autor: 'Gerencia', area: 'Administración', fecha: enDias(-1, '16:20'),
    contenido: 'El viernes a las 18:00 en el salón principal: resultados del año y metas para el próximo.\nLa asistencia es obligatoria para todo el personal.',
  },
  {
    id: 4, titulo: 'Actualización del sistema', importante: false, autor: 'Soporte', area: 'Sistemas', fecha: enDias(-1, '10:05'),
    contenido: 'Ya puedes fijar tus módulos favoritos con la chincheta del inicio para tenerlos a la mano en "Mis módulos".',
  },
  {
    id: 5, titulo: 'Campaña de referidos', importante: false, autor: 'Luis Paredes', area: 'Ventas', fecha: enDias(-4, '12:00'),
    contenido: 'Cada cliente que traiga a un amigo recibe una semana gratis de membresía. Válido hasta el 31 de enero.',
  },
  {
    id: 6, titulo: 'Mantenimiento de máquinas', importante: false, autor: 'Jorge Huamán', area: 'Operaciones', fecha: enDias(-9, '09:30'),
    contenido: 'El sábado por la mañana se hará mantenimiento a las caminadoras. La zona de cardio estará cerrada de 6:00 a 10:00.',
  },
]
