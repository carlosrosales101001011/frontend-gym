import axios, { AxiosError } from 'axios';
import { STORAGE_KEY } from '@/providers/AuthProvider';
import { formatearNombres } from '@/helpers/formatoNombres';
import { mostrarNotificacion } from '@/components/Notification/notificaciones';

const ErrorCodeMessages: { [key: number]: string } = {
	401: 'Invalid credentials',
	403: 'Access Forbidden',
	404: 'Resource or page not found',
};

let ultimoCodigoError: number | undefined;
/** Código HTTP (404, 500...) de la última petición que falló; undefined si no hubo respuesta (sin conexión, tiempo agotado) */
export const codigoUltimoError = () => ultimoCodigoError;

/** Mensaje de éxito de cada acción, de mayor a menor prioridad: si un guardado hace varias, gana la primera de la lista */
const MENSAJES = [
	{ accion: 'registrar', concepto: 'Datos registrados correctamente.', verbo: 'registrados' },
	{ accion: 'actualizar', concepto: 'Datos actualizados correctamente.', verbo: 'actualizados' },
	{ accion: 'eliminar', concepto: 'Datos eliminados correctamente.', verbo: 'eliminados' },
] as const;
type Accion = typeof MENSAJES[number]['accion'];
/** Peticiones que no muestran el mensaje: sesión y subidas/ajustes/borrados de archivos o fotos */
// /notification/mias: marcar como leídas desde la campanita no es un guardado que se avise
const RUTAS_SIN_MENSAJE = ['/login', '/logout', '/forget-password', '/blob-storage', '/avatar/', '/notification/mias'];
/** Espera tras la última petición exitosa: un guardado con varias peticiones seguidas muestra un solo mensaje */
const ESPERA_MENSAJE = 400;
let mensajePendiente: { espera: ReturnType<typeof setTimeout>, prioridad: number } | undefined;

/** Qué hizo la petición: POST registra, PUT/PATCH actualizan, DELETE (o PATCH a /delete/, borrado lógico) elimina */
const accionDe = (metodo: string, url: string): Accion | undefined => {
	if (metodo === 'delete' || (metodo === 'patch' && url.includes('/delete/'))) return 'eliminar';
	if (metodo === 'post') return 'registrar';
	if (metodo === 'put' || metodo === 'patch') return 'actualizar';
	return undefined;
};

/** Avisa que se guardó (una vez por guardado, con el mensaje de mayor prioridad de ese guardado) */
const avisarGuardado = (metodo = '', url = '') => {
	const accion = accionDe(metodo, url);
	if (!accion || RUTAS_SIN_MENSAJE.some((ruta) => url.includes(ruta))) return;
	const prioridad = Math.min(MENSAJES.findIndex((m) => m.accion === accion), mensajePendiente?.prioridad ?? Infinity);
	clearTimeout(mensajePendiente?.espera);
	mensajePendiente = {
		prioridad,
		espera: setTimeout(() => {
			mensajePendiente = undefined;
			// Notificación (no alerta): no tapa la pantalla. El verbo se ve en negrita y mayúscula
			const { concepto, verbo } = MENSAJES[prioridad];
			mostrarNotificacion({ header: '¡Listo!', concepto, resaltar: verbo });
		}, ESPERA_MENSAJE),
	};
};

function HttpClient() {
	const _errorHandler = (error: AxiosError) =>{
		ultimoCodigoError = error.response?.status;
		// Si falla un paso del guardado, no se avisa que se guardó
		clearTimeout(mensajePendiente?.espera);
		mensajePendiente = undefined;
		// Token vencido o inválido: se cierra la sesión y se va al login (salvo en el propio login,
		// donde un 401 solo significa credenciales incorrectas)
		const esLogin = !!error.config?.url?.includes('/user/login');
		if (error.response?.status === 401 && !esLogin) {
			localStorage.removeItem(STORAGE_KEY);
			if (!window.location.pathname.startsWith('/login')) window.location.replace('/login');
		}
		// En el login se muestra el motivo del back ("Credenciales no válidas", usuario inactivo)
		const mensajeBack = (error.response?.data as { message?: string })?.message;
		if (esLogin && typeof mensajeBack === 'string' && mensajeBack) return Promise.reject(mensajeBack);
		return Promise.reject(
			Object.keys(ErrorCodeMessages).includes(`${error.status}`)
				? ErrorCodeMessages[error.status??0]
				: (error.response?.data as {message: ''})?.message || error.message
		);
	}

const _httpClient = axios.create({
	baseURL: import.meta.env.VITE_API_URL,
	timeout: 6000,
	headers: {
		'Content-Type': 'application/json',
	},
});
console.log({bb: import.meta.env.VITE_API_URL});

_httpClient.interceptors.request.use((config) => {
	const token = localStorage.getItem(STORAGE_KEY);
	if (token && config.headers) {
		  config.headers['authorization'] = `Bearer ${token}`;
	}
	// deja que el navegador ponga el Content-Type (con boundary) cuando el body es FormData,
	// en vez del 'application/json' fijo por defecto de la instancia
	if (config.data instanceof FormData && config.headers) {
		delete config.headers['Content-Type'];
	}
	return config;
});

_httpClient.interceptors.response.use((response) => {
		// Nombres, direcciones y nombres de catálogo llegan como "Nombre Apellido" a todas las pantallas
		// (y así se copian); la base no se toca. Ver helpers/formatoNombres.ts
		response.data = formatearNombres(response.data);
		avisarGuardado(response.config.method, response.config.url);
		return response;
	}, _errorHandler);
	return {
		get: (url: string, config = {}) => _httpClient.get(`/api${url}`, config),
		post: (url: string, data: object, config = {}) => _httpClient.post(`/api${url}`, data, config),
		patch: (url: string, config = {}) => _httpClient.patch(`/api${url}`, config),
		put: (url: string, config = {}) => _httpClient.put(`/api${url}`, config),
		delete: (url: string, config = {}) => _httpClient.delete(`/api${url}`, config),
		client: _httpClient,
	};
}

export default HttpClient();
