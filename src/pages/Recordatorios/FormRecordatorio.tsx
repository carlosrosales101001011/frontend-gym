import { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { InputCR } from '@/components/TextFields/InputCR'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import { useForm } from '@/hook/useForm'
import { useTerminologiaPersona } from '@/hook/usePropiedadesStore'
import type { NuevoRecordatorio } from './hook/useRecordatorios'

export type DatosRecordatorio = Omit<NuevoRecordatorio, 'repeticion' | 'referencia_id'> & {
  /** Nombre del tipo elegido (para mostrarlo sin volver a buscarlo) */
  label_tipo: string
}

/** Por defecto, dentro de una hora en punto */
const fechaPorDefecto = () => dayjs().add(1, 'hour').startOf('hour').format('YYYY-MM-DDTHH:mm')
const VACIO = { titulo: '', id_tipo: 0, descripcion: '', fecha: '' }

type FormRecordatorioProps = {
  /** Para empezar de nuevo, quien lo usa le cambia la key (el select no se limpia solo con reset) */
  onGuardar: (datos: DatosRecordatorio) => Promise<void> | void
  onCancelar?: () => void
  labelGuardar?: string
}

/** Campos de un recordatorio (avisa una vez): título, tipo, descripción y fecha y hora de programación */
export const FormRecordatorio = ({ onGuardar, onCancelar, labelGuardar = 'Guardar' }: FormRecordatorioProps) => {
  const { data: tipos, cargar: cargarTipos } = useTerminologiaPersona('tiposRecordatorio')
  const [guardando, setGuardando] = useState(false)
  useEffect(() => { cargarTipos() }, [cargarTipos])

  const { register, handleSubmit, formState: { errors } } = useForm<typeof VACIO>({
    mode: 'all',
    defaultValues: { ...VACIO, fecha: fechaPorDefecto() },
  })

  const guardar = async (datos: typeof VACIO) => {
    const id_tipo = Number(datos.id_tipo)
    setGuardando(true)
    await onGuardar({ ...datos, id_tipo, label_tipo: tipos.find((t) => Number(t.value) === id_tipo)?.label ?? '' })
    setGuardando(false)
  }

  return (
    <form onSubmit={handleSubmit(guardar)}>
      <InputCR {...register('titulo', { required: 'Escribe un título', validate: (v) => !!String(v).trim() || 'Escribe un título' })}
        label="Título" required messageErrors={errors.titulo?.message as string} />
      <InputSelectCR {...register('id_tipo', { validate: (v) => Number(v) > 0 || 'Elige un tipo' })}
        label="Tipo" options={tipos} messageErrors={errors.id_tipo?.message as string} />
      <InputCR {...register('descripcion')} label="Descripción" type="text-area" />
      <InputCR {...register('fecha', {
        required: 'Elige la fecha y hora',
        validate: (v) => dayjs(String(v)).isAfter(dayjs()) || 'Tiene que ser una fecha y hora futura',
      })}
        label="Fecha y hora de programación" type="datetime" required messageErrors={errors.fecha?.message as string} />
      <div className="d-flex align-items-center mt-3">
        <ButtonCR type="submit" label={guardando ? 'Guardando...' : labelGuardar} disabled={guardando} />
        {onCancelar && <ButtonCR label="Cancelar" variant="link" onClick={onCancelar} />}
      </div>
    </form>
  )
}
