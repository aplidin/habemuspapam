import { useEffect, useRef } from 'react';

/**
 * Pila de capas que el botón «atrás» del navegador o del móvil va cerrando.
 * Mientras haya alguna abierta se mantiene una entrada propia en el historial;
 * al retroceder se cierra la de mayor profundidad en lugar de abandonar el juego.
 */
interface Layer {
  close: () => void;
  depth: number;
}

const layers: Layer[] = [];
/** Hay una entrada propia en el historial esperando al próximo «atrás». */
let armed = false;
/** Retroceso pedido por el propio juego para retirar esa entrada. */
let retiring = false;
let listening = false;
let blocked = false;

/** Mantiene una sola entrada de historial mientras haya algo que cerrar. */
function arm(): void {
  if (armed || retiring || blocked || layers.length === 0) return;
  try {
    window.history.pushState({ capa: true }, '');
    armed = true;
  } catch {
    // Sin acceso al historial (visor restringido): el juego sigue sin «atrás».
    blocked = true;
  }
}

function onPop(): void {
  armed = false;
  if (retiring) {
    retiring = false;
    arm();
    return;
  }
  let top: Layer | undefined;
  for (const layer of layers) if (!top || layer.depth >= top.depth) top = layer;
  if (top) {
    layers.splice(layers.indexOf(top), 1);
    top.close();
  }
  arm();
}

/** Si ya no queda nada abierto, retira la entrada para que «atrás» vuelva a ser del navegador. */
function settle(): void {
  if (layers.length > 0 || !armed || retiring) return;
  retiring = true;
  window.history.back();
}

/** Registra una capa y devuelve cómo retirarla cuando se cierra por otra vía. */
export function pushLayer(close: () => void, depth: number): () => void {
  if (typeof window === 'undefined') return () => undefined;
  if (!listening) {
    window.addEventListener('popstate', onPop);
    listening = true;
  }
  const layer: Layer = { close, depth };
  layers.push(layer);
  arm();
  return () => {
    const at = layers.indexOf(layer);
    if (at < 0) return;
    layers.splice(at, 1);
    // Se espera un instante: lo habitual es que otra capa ocupe su lugar.
    window.setTimeout(settle, 80);
  };
}

/** Profundidad de cada tipo de capa: gana la más alta al retroceder. */
export const DEPTH = { juego: 0, lugar: 10, app: 20, mensaje: 30, dialogo: 100 } as const;

/** Mientras `active` sea cierto, «atrás» llama a `onBack` en vez de salir. */
export function useBackLayer(active: boolean, onBack: () => void, depth: number): void {
  const ref = useRef(onBack);
  ref.current = onBack;
  useEffect(() => {
    if (!active) return undefined;
    return pushLayer(() => ref.current(), depth);
  }, [active, depth]);
}
