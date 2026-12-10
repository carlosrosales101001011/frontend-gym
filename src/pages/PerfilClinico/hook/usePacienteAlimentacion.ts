import { useState } from 'react'
import Swal from 'sweetalert2'
import httpClient from '@/common/helpers/httpClient'
import { alertaError, mostrarAlerta } from '@/components/Alerta/alertas'
import type { RecetaProps } from '@/pages/GestionRecetas/store/recetaSlice'

/** Comida del plan de alimentación del paciente (/paciente-alimentacion) */
export type ComidaPaciente = {
  id: number,
  id_cli: number,
  id_receta: number,
  /** HH:mm (el backend la devuelve como HH:mm:ss) */
  hora: string,
  /** Desayuno, Media mañana, Almuerzo... */
  nombre_hora: string,
  titulo_receta?: string | null,
}

export type DatosComida = Pick<ComidaPaciente, 'id_receta' | 'hora' | 'nombre_hora'>

/** Máximo de recetas para elegir en el modal */
const MAX_RECETAS = 1000

/** Comidas del paciente (ordenadas por hora) y las recetas para elegir (con foto y nutrición) */
export const usePacienteAlimentacion = () => {
  const [comidas, setComidas] = useState<ComidaPaciente[]>([])
  const [recetas, setRecetas] = useState<RecetaProps[]>([])
  const [cargando, setCargando] = useState(false)

  const cargar = async (id_cli: number) => {
    setCargando(true)
    try {
      const { data } = await httpClient.get(`/paciente-alimentacion/cliente/${id_cli}`)
      setComidas((data as ComidaPaciente[]).map((c) => ({ ...c, hora: String(c.hora).slice(0, 5) })))
    } catch (error) {
      console.log(error)
      alertaError()
    } finally {
      setCargando(false)
    }
  }

  const cargarRecetas = async () => {
    try {
      const { data } = await httpClient.get('/recetas', { params: { show: MAX_RECETAS } })
      setRecetas(data.lista as RecetaProps[])
    } catch (error) {
      console.log(error)
    }
  }

  /** Crea la comida y recarga la lista. Devuelve true si se guardó */
  const agregar = async (id_cli: number, datos: DatosComida) => {
    try {
      await httpClient.post('/paciente-alimentacion', { id_cli, ...datos })
      mostrarAlerta({ variante: 'success', concepto: 'Comida agregada' })
      await cargar(id_cli)
      return true
    } catch (error) {
      console.log(error)
      alertaError()
      return false
    }
  }

  /** Guarda solo lo que cambió y recarga (el orden por hora puede cambiar). Devuelve true si se guardó */
  const actualizar = async (id_cli: number, id: number, cambios: Partial<DatosComida>) => {
    try {
      await httpClient.patch(`/paciente-alimentacion/id/${id}`, cambios)
      await cargar(id_cli)
      return true
    } catch (error) {
      console.log(error)
      alertaError()
      return false
    }
  }

  /** Pide confirmación y elimina (borrado lógico) */
  const eliminar = async (id_cli: number, comida: ComidaPaciente) => {
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar?',
      text: `Se quitará ${comida.nombre_hora} (${comida.hora}) del plan.`,
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    })
    if (!isConfirmed) return
    try {
      await httpClient.delete(`/paciente-alimentacion/id/${comida.id}`)
      mostrarAlerta({ variante: 'success', concepto: 'Eliminado con éxito' })
      await cargar(id_cli)
    } catch (error) {
      console.log(error)
      alertaError()
    }
  }

  return { comidas, recetas, cargando, cargar, cargarRecetas, agregar, actualizar, eliminar }
}
