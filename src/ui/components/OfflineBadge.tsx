import { CloudOff, LoaderCircle, ShieldCheck, Wifi } from 'lucide-react';
import { useOfflineStatus } from '@ui/hooks/useOfflineStatus';

/** Estado de la instalación offline, dicho en palabras. */
export function OfflineBadge() {
  const { online, readiness } = useOfflineStatus();

  let icon = <Wifi size={16} aria-hidden="true" />;
  let text = 'Con conexión · el modo sin conexión no está disponible en este navegador';
  if (readiness === 'READY') {
    icon = online ? (
      <ShieldCheck size={16} aria-hidden="true" />
    ) : (
      <CloudOff size={16} aria-hidden="true" />
    );
    text = online ? 'Lista para jugar sin conexión' : 'Sin conexión · jugando desde este dispositivo';
  } else if (readiness === 'EMBEDDED') {
    text = 'Versión online · las partidas se guardan en este navegador';
  } else if (readiness === 'PREPARING') {
    icon = <LoaderCircle size={16} aria-hidden="true" className="motion-safe:animate-spin" />;
    text = 'Preparando el modo sin conexión…';
  }

  return (
    <p role="status" className="inline-flex items-center gap-2 font-cifra text-xs text-papal/70">
      <span className="text-oro">{icon}</span>
      {text}
    </p>
  );
}
