import { AdvisorForecast } from '@ui/components/AdvisorForecast';
import { Mail } from 'lucide-react';
import { useState } from 'react';
import { content, deskTexts } from '@data/index';
import type { GameState } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dialog } from '@ui/components/Dialog';
import { Dossier } from '@ui/components/Dossier';
import { plural } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

/** Bandeja de dosieres lacrados: cada uno pide una firma y cuesta un bloque. */
export function DossierModule({ state }: { state: GameState }) {
  const signDossier = useGameStore((s) => s.signDossier);
  const [openId, setOpenId] = useState<string | null>(null);
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, run] = useBusy();
  const desk = state.hundredDays;
  if (!desk) return null;

  const week = state.world.turn;
  const tray = desk.bandeja
    .map((pending) => ({ pending, def: content.dossiers.find((d) => d.id === pending.id) }))
    .flatMap(({ pending, def }) => (def ? [{ pending, def }] : []))
    .sort((a, b) => a.pending.vence - b.pending.vence);
  const current = tray.find((entry) => entry.def.id === openId) ?? null;
  const noTime = desk.bloques <= 0;

  const deadline = (vence: number): string =>
    vence <= week ? deskTexts.venceHoy : plural(vence - week, deskTexts.vence);

  return (
    <Dossier title={deskTexts.bandeja}>
      {tray.length === 0 ? (
        <p className="text-sm italic text-tinta/75">{deskTexts.bandejaVacia}</p>
      ) : (
        <ul className="space-y-2">
          {tray.map(({ pending, def }) => (
            <li key={def.id}>
              <button
                type="button"
                onClick={() => {
                  setOpenId(def.id);
                  setChoice(null);
                }}
                className="flex min-h-[44px] w-full items-start gap-3 rounded-sm border border-tinta/20 px-3 py-3 text-left text-sm transition-colors hover:bg-tinta/5"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-purpura text-pergamino shadow-[inset_0_-2px_4px_rgba(0,0,0,0.35)]"
                >
                  <Mail size={14} />
                </span>
                <span className="min-w-0">
                  <span className="block font-titulo font-bold">{def.titulo}</span>
                  <span className="block text-tinta/75">{def.remitente}</span>
                  <span
                    className={`block font-cifra text-xs ${pending.vence <= week ? 'font-semibold text-purpura' : 'text-tinta/70'}`}
                  >
                    {deadline(pending.vence)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={current !== null}
        onClose={() => setOpenId(null)}
        title={current?.def.titulo ?? ''}
        wide
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setOpenId(null)}>
              {deskTexts.dejar}
            </Button>
            <Button
              disabled={!choice || noTime || busy}
              onClick={() =>
                current &&
                choice &&
                run(async () => {
                  await signDossier(current.def.id, choice);
                  setOpenId(null);
                })
              }
            >
              {deskTexts.firmar}
            </Button>
          </>
        }
      >
        {current && (
          <>
            <p className="font-cifra text-xs text-tinta/70">
              {current.def.remitente} · {deadline(current.pending.vence)}
            </p>
            <p className="mt-2 leading-relaxed">{current.def.texto}</p>
            <fieldset className="mt-4">
              <legend className="sr-only">Tu decisión</legend>
              <div className="space-y-2">
                {current.def.opciones.map((option) => (
                  <ChoiceCard
                    key={option.id}
                    name="decision"
                    value={option.id}
                    checked={choice === option.id}
                    onSelect={() => setChoice(option.id)}
                    title={option.titulo}
                  >
                    {option.texto}
                    <AdvisorForecast state={state} effect={option.efecto} />
                  </ChoiceCard>
                ))}
              </div>
            </fieldset>
            {noTime && (
              <p role="status" className="mt-3 text-sm font-semibold text-purpura">
                {deskTexts.sinTiempo}
              </p>
            )}
          </>
        )}
      </Dialog>
    </Dossier>
  );
}
