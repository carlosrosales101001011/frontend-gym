import { useDispatch } from "react-redux";
import httpClient from "@/common/helpers/httpClient";
import Swal from "sweetalert2";
import { mensajeError } from "@/helpers/mensajeError";
import { onSetModulos, onSetModuloFijado, onSetSecciones, type moduloProp, type SeccionProp } from "@/stores/permisos/permisoSlice";
import { useRef, useState } from "react";

/** Las url de sección se comparan sin la "/" inicial (en la base se guardan sin ella) */
const sinBarra = (url: string) => url.replace(/^\//, '');

export const usePermisosStore = () => {
    const dispatch = useDispatch()
    const [loadingSecciones, setLoadingSecciones] = useState(true);
    const [loadingModulos, setLoadingModulos] = useState(true);
    // Número de la última petición de secciones: si llega tarde una respuesta vieja, se descarta
    const ultimaPeticionSecciones = useRef(0);
    
      const hasModule = (id: number, misModulos:moduloProp[]):boolean =>{
        return misModulos.some((m) => m.id === id);
      }
      const hasSeccion = (url:string, id_modulo: number, secciones:SeccionProp[]):boolean=>{
        return secciones.some((m) => sinBarra(m.seccion.url) === sinBarra(url) && m.id_modulouser===id_modulo);
      }
      const hasSeccionxURL = (url:string, secciones:SeccionProp[]):boolean=>{
        return secciones.some((m) => sinBarra(m.seccion.url) === sinBarra(url));
      }
      const obtenerEntidades = async()=>{
        try {     
          console.log('permisos');
          const { data } = await httpClient.get(`/entidad-x-user/user/`)
          
          console.log({data});
          
        } catch (error) {
          console.log(error);
        }
      }
      const obtenerModulos = async()=>{
        try {
          setLoadingModulos(true);
          const {data} = await httpClient.get(`/modulo-x-user/user/`)
          dispatch(onSetModulos(data))
        } catch (error) {
            console.log(error);
        }finally {
          setLoadingModulos(false);
        }
      }
      /**
       * Chincheta del Home: guarda is_fijado del módulo (id de modulo_x_user). Cambia al instante y,
       * si el backend falla, vuelve como estaba y avisa.
       */
      const cambiarFijado = async (id: number, is_fijado: boolean) => {
        dispatch(onSetModuloFijado({ id, is_fijado }))
        try {
          await httpClient.patch(`/modulo-x-user/me/id/${id}/fijado`, { is_fijado })
        } catch (error) {
          dispatch(onSetModuloFijado({ id, is_fijado: !is_fijado }))
          await Swal.fire({ icon: 'error', title: 'No se pudo guardar la chincheta', html: mensajeError(error) })
        }
      }
      /**
       * Secciones del módulo (uid de modulo_x_user); el backend solo las devuelve si el módulo es del usuario.
       * delModulo = true (módulos personales): las del módulo (seccion_x_modulo), iguales para todos sus usuarios;
       * false (empresariales): las asignadas al usuario (seccion_x_modulouser). Las dos llegan con la misma forma.
       */
      const obtenerSeccionesxUidModulo = async(uid_modulo:string, delModulo = false)=>{
        const peticion = ++ultimaPeticionSecciones.current;
        const esLaUltima = () => peticion === ultimaPeticionSecciones.current;
        try {
          setLoadingSecciones(true);
          const ruta = delModulo ? '/seccion-x-modulo/user/modulo/uid/' : '/seccion-x-modulouser/user/modulo/uid/'
          const {data} = await httpClient.get(`${ruta}${uid_modulo}`)
          if (esLaUltima()) dispatch(onSetSecciones(data))
        } catch (error) {
            console.log(error);
            // Sin secciones: ProtectedRoutes manda al home (y no se queda con las del módulo anterior)
            if (esLaUltima()) dispatch(onSetSecciones([]))
        } finally {
          if (esLaUltima()) setLoadingSecciones(false);
        }
      }
  return {
    obtenerModulos,
    cambiarFijado,
    obtenerSeccionesxUidModulo,
    obtenerEntidades,
    hasSeccionxURL,
    hasModule,
    hasSeccion,
    loadingSecciones,
    loadingModulos
  }
}
