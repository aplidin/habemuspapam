/**
 * `true` cuando el juego corre incrustado en el marco de otra página
 * (la versión online alojada). Ahí no hay Service Worker ni instalación PWA.
 */
export function isEmbedded(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/**
 * `true` cuando el juego se ha abierto como archivo suelto (doble clic sobre
 * index.html). Ahí todo va dentro del propio archivo: ya es offline sin más.
 */
export function isLocalFile(): boolean {
  return typeof location !== 'undefined' && location.protocol === 'file:';
}
