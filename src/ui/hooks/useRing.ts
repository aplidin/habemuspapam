import { useEffect } from 'react';
import { create } from 'zustand';

const KEY = 'habemus-papam:timbre';

function remembered(): boolean {
  try {
    return globalThis.localStorage?.getItem(KEY) !== '0';
  } catch {
    return true;
  }
}

/** Preferencia del jugador: si el teléfono blanco suena o solo tiembla. */
export const useRingPrefs = create<{ sonido: boolean; setSonido: (on: boolean) => void }>((set) => ({
  sonido: remembered(),
  setSonido: (on) => {
    try {
      globalThis.localStorage?.setItem(KEY, on ? '1' : '0');
    } catch {
      // Sin almacenamiento, la preferencia dura lo que dure la página.
    }
    set({ sonido: on });
  },
}));

let context: AudioContext | null = null;
const rung = new Set<string>();

/** Dos timbrazos de teléfono antiguo, generados al vuelo: no hay archivo de sonido. */
function ring(): void {
  const Ctor = globalThis.AudioContext ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  context ??= new Ctor();
  const ctx = context;
  void ctx.resume().catch(() => undefined);
  const start = ctx.currentTime + 0.05;
  for (const burst of [0, 1.1]) {
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0, start + burst);
    gain.gain.linearRampToValueAtTime(0.12, start + burst + 0.03);
    gain.gain.setValueAtTime(0.12, start + burst + 0.62);
    gain.gain.linearRampToValueAtTime(0, start + burst + 0.7);
    // Dos tonos cercanos y un trémolo rápido imitan la campanilla.
    const tremolo = ctx.createOscillator();
    const depth = ctx.createGain();
    tremolo.frequency.value = 22;
    depth.gain.value = 0.08;
    tremolo.connect(depth).connect(gain.gain);
    tremolo.start(start + burst);
    tremolo.stop(start + burst + 0.7);
    for (const freq of [1250, 1560]) {
      const tone = ctx.createOscillator();
      tone.type = 'sine';
      tone.frequency.value = freq;
      tone.connect(gain);
      tone.start(start + burst);
      tone.stop(start + burst + 0.7);
    }
  }
}

/**
 * Hace sonar el teléfono una vez por llamada entrante. `id` identifica la
 * llamada (o es `null` si no suena), para no repetir el timbre al volver al despacho.
 */
export function useRing(id: string | null): void {
  const sonido = useRingPrefs((s) => s.sonido);
  useEffect(() => {
    if (!id || !sonido || rung.has(id)) return;
    rung.add(id);
    try {
      ring();
    } catch {
      // Sin audio, queda el temblor y el distintivo.
    }
  }, [id, sonido]);
}
