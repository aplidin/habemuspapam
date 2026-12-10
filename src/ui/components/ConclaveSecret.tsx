import { useState, type ReactNode } from 'react';
import { content, devTexts } from '@data/index';
import { electNow, swayConclave } from '@engine/rules/cheats';
import { useGameStore } from '@store/gameStore';
import { useBusy } from '@ui/hooks/useBusy';
import { useSecretTaps } from '@ui/hooks/useSecretTaps';
import { Button } from './Button';
import { Dialog } from './Dialog';

const t = devTexts.conclave;

/**
 * Secreto del cónclave: diez toques en la chimenea abren dos trucos para salir
 * elegido. Devuelve lo que necesita la pantalla: el botón de la escena y el diálogo.
 */
export function useConclaveSecret(): { escena: { rotulo: string; accion: () => void }; dialogo: ReactNode } {
  const commit = useGameStore((s) => s.commit);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, run] = useBusy();
  const tap = useSecretTaps(() => {
    setDone(false);
    setOpen(true);
  });

  const dialogo = (
    <Dialog
      open={open}
      onClose={() => setOpen(false)}
      title={t.titulo}
      actions={
        <Button variant="tinta" onClick={() => setOpen(false)}>
          {devTexts.cerrar}
        </Button>
      }
    >
      <p className="text-sm leading-relaxed text-tinta/80">{t.nota}</p>
      <div className="mt-3 space-y-3">
        <div>
          <Button
            block
            variant="tinta"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await commit(swayConclave);
                setDone(true);
              })
            }
          >
            {t.soplo.titulo}
          </Button>
          <p className="mt-1 text-sm leading-relaxed">{t.soplo.nota}</p>
          {done && (
            <p role="status" className="mt-1 text-sm font-semibold text-[#2f5a3a]">
              {t.hecho}
            </p>
          )}
        </div>
        <div>
          <Button
            block
            disabled={busy}
            onClick={() =>
              run(async () => {
                setOpen(false);
                await commit((state) => electNow(state, content));
              })
            }
          >
            {t.acepto.titulo}
          </Button>
          <p className="mt-1 text-sm leading-relaxed">{t.acepto.nota}</p>
        </div>
      </div>
    </Dialog>
  );

  return { escena: { rotulo: t.chimenea, accion: tap }, dialogo };
}
