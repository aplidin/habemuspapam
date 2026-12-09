import { useState } from 'react';
import { content, synodTexts } from '@data/index';
import { availableAssemblies, currentPhase } from '@engine/rules/assembly';
import type { GameState } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dossier } from '@ui/components/Dossier';
import { fill, plural } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';
import { BlockSeals } from './BreviaryModule';

/** Sínodos y concilio: convocatoria y los cuatro pasos de la asamblea en marcha. */
export function SynodModule({ state }: { state: GameState }) {
  const convoke = useGameStore((s) => s.convokeSynod);
  const advance = useGameStore((s) => s.advanceSynod);
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, run] = useBusy();
  const pont = state.pontificate;
  if (!pont) return null;

  const assembly = pont.asamblea;
  const def = content.assemblies.temas.find((theme) => theme.id === assembly?.id);
  const phase = currentPhase(state, content);
  const themes = availableAssemblies(state, content);
  const total = content.assemblies.fases.length;
  const held = pont.asambleasCelebradas.flatMap(
    (id) => content.assemblies.temas.find((theme) => theme.id === id) ?? [],
  );
  const cost = content.assemblies.temas.find((theme) => theme.id === choice)?.bloques ?? 1;

  const submit = (action: (id: string) => Promise<void>) => {
    if (!choice) return;
    run(async () => {
      await action(choice);
      setChoice(null);
    });
  };

  return (
    <Dossier title={synodTexts.titulo}>
      {assembly && def && phase ? (
        <>
          <p className="font-cifra text-xs font-semibold text-purpura">{synodTexts.enMarcha}</p>
          <p className="font-titulo text-base font-bold leading-snug">{def.titulo}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
            <BlockSeals left={assembly.fase} total={total} />
            {fill(synodTexts.paso, { n: assembly.fase + 1, total, titulo: phase.titulo.toLowerCase() })}
          </p>
          {assembly.avanzado ? (
            <p role="status" className="mt-3 text-sm font-semibold text-[#8a5a12]">
              {synodTexts.espera}
            </p>
          ) : (
            <form
              className="mt-3"
              onSubmit={(event) => {
                event.preventDefault();
                submit(advance);
              }}
            >
              <fieldset>
                <legend className="text-sm leading-relaxed">{phase.texto}</legend>
                <div className="mt-2 space-y-2">
                  {phase.opciones.map((option) => (
                    <ChoiceCard
                      key={option.id}
                      name="paso"
                      value={option.id}
                      checked={choice === option.id}
                      onSelect={() => setChoice(option.id)}
                      title={option.titulo}
                    >
                      {option.texto}
                    </ChoiceCard>
                  ))}
                </div>
              </fieldset>
              <p className="mt-2 text-sm text-tinta/75">{plural(def.bloques, synodTexts.coste)}</p>
              <div className="mt-2">
                <Button block type="submit" disabled={!choice || pont.bloques < def.bloques || busy}>
                  {synodTexts.decidir}
                </Button>
              </div>
            </form>
          )}
        </>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-tinta/80">{synodTexts.nota}</p>
          {themes.length === 0 ? (
            <p className="mt-3 text-sm italic text-tinta/75">{synodTexts.sinTemas}</p>
          ) : (
            <form
              className="mt-3"
              onSubmit={(event) => {
                event.preventDefault();
                submit(convoke);
              }}
            >
              <fieldset>
                <legend className="font-titulo text-sm font-bold tracking-wide">{synodTexts.elegir}</legend>
                <div className="mt-2 space-y-2">
                  {themes.map((theme) => (
                    <ChoiceCard
                      key={theme.id}
                      name="asamblea"
                      value={theme.id}
                      checked={choice === theme.id}
                      onSelect={() => setChoice(theme.id)}
                      title={theme.titulo}
                    >
                      {theme.texto} {plural(theme.bloques, synodTexts.coste)}
                    </ChoiceCard>
                  ))}
                </div>
              </fieldset>
              <div className="mt-3">
                <Button block type="submit" disabled={!choice || pont.bloques < cost || busy}>
                  {synodTexts.convocar}
                </Button>
              </div>
            </form>
          )}
        </>
      )}

      {held.length > 0 && (
        <div className="mt-4 border-t border-tinta/15 pt-3 text-sm">
          <p className="font-titulo font-bold tracking-wide">{synodTexts.celebradas}</p>
          <ul>
            {held.map((theme) => (
              <li key={theme.id}>
                {theme.titulo}
                {theme.concilio && pont.concilio ? ` · ${synodTexts.concilio[pont.concilio]}` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Dossier>
  );
}
