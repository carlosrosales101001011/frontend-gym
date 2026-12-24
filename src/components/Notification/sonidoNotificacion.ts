/** Un solo AudioContext para toda la app (el navegador limita cuántos se pueden crear) */
let contexto: AudioContext | null = null

/** Una nota corta: sube rápido y se apaga suave, para que no suene a pitido */
const tocarNota = (ctx: AudioContext, frecuencia: number, inicio: number, duracion: number, pico = 0.12, forma: OscillatorType = 'sine') => {
  const oscilador = ctx.createOscillator()
  const volumen = ctx.createGain()
  oscilador.type = forma
  oscilador.frequency.setValueAtTime(frecuencia, inicio)
  volumen.gain.setValueAtTime(0, inicio)
  volumen.gain.linearRampToValueAtTime(pico, inicio + 0.015)
  volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion)
  oscilador.connect(volumen).connect(ctx.destination)
  oscilador.start(inicio)
  oscilador.stop(inicio + duracion)
}

/** Qué suena: 'ding' (corto, mensajes del sistema) o 'aviso' (campanita de 1.5 s, notificaciones que llegan) */
export type TonoNotificacion = 'ding' | 'aviso'

/** Campanita de 1.5 s: tres notas que suben (Do, Mi, Sol) y la última se queda sonando; un armónico suave le da brillo */
const tocarAviso = (ctx: AudioContext, ahora: number) => {
  const notas = [1046.5, 1318.5, 1568]
  notas.forEach((frecuencia, i) => {
    const inicio = ahora + i * 0.15
    // La última dura hasta completar 1.5 s
    const duracion = i === notas.length - 1 ? 1.5 - i * 0.15 : 0.6
    tocarNota(ctx, frecuencia, inicio, duracion, 0.1)
    tocarNota(ctx, frecuencia * 2, inicio, duracion * 0.6, 0.025, 'triangle')
  })
}

/**
 * "Ding" de dos notas, o con tono 'aviso' la campanita de 1.5 s (sin archivos de audio: lo genera el navegador).
 * Si el navegador no deja reproducir (sin interacción previa del usuario o sin Web Audio), no hace nada.
 */
export const reproducirSonidoNotificacion = (tono: TonoNotificacion = 'ding') => {
  try {
    contexto ??= new AudioContext()
    const ctx = contexto
    if (ctx.state === 'suspended') void ctx.resume()
    const ahora = ctx.currentTime
    if (tono === 'aviso') return tocarAviso(ctx, ahora)
    tocarNota(ctx, 880, ahora, 0.25)
    tocarNota(ctx, 1318.5, ahora + 0.09, 0.35)
  } catch {
    // Sin sonido: la notificación igual se muestra
  }
}
