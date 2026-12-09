import { PenLine, Stamp } from 'lucide-react';
import { useState } from 'react';
import { attributeLabels, content, encyclicalTexts } from '@data/index';
import { encyclicalPhase, type EncyclicalDecision } from '@engine/rules/deskWorld';
import type { EncyclicalChoiceDef, GameState } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dossier } from '@ui/components/Dossier';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';
import { BlockSeals } from './BreviaryModule';

const { encyclical } = content;

/** Proyecto de la primera encíclica: tema, borrador, redacción, alcance y firma. */
export function EncyclicalModule({ state }: { state: GameState }) {
  const decideLetter = useGameStore((s) => s.decideLetter);
  const draftLetter = useGameStore((s) => s.draftLetter);
  const promulgateLetter = useGameStore((s) => s.promulgateLetter);
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, run] = useBusy();
  const desk = state.hundredDays;
  if (!desk) return null;

  const letter = desk.enciclica;
  const phase = encyclicalPhase(letter, content);
  const theme = encyclical.temas.find((t) => t.id === letter.tema);
  const drafting = encyclical.redacciones.find((r) => r.id === letter.redaccion);
  const reach = encyclical.alcances.find((a) => a.id === letter.alcance);
  const noTime = desk.bloques <= 0;

  const decide = (decision: EncyclicalDecision) => {
    if (!choice) return;
    run(async () => {
      await decideLetter(decision, choice);
      setChoice(null);
    });
  };

  const picker = (
    decision: EncyclicalDecision,
    legend: string,
    note: string,
    options: readonly EncyclicalChoiceDef[],
  ) => (
    <form
      className="mt-3"
      onSubmit={(event) => {
        event.preventDefault();
        decide(decision);
      }}
    >
      <fieldset>
        <legend className="font-titulo text-sm font-bold tracking-wide">{legend}</legend>
        <p className="text-sm text-tinta/80">{note}</p>
        <div className="mt-2 space-y-2">
          {options.map((option) => (
            <ChoiceCard
              key={option.id}
              name={decision}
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
      <div className="mt-3">
        <Button block type="submit" disabled={!choice || busy}>
          {encyclicalTexts.decidir}
        </Button>
      </div>
    </form>
  );

  return (
    <Dossier title={encyclicalTexts.titulo}>
      {phase === 'SIN_TEMA' ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            decide('tema');
          }}
        >
          <fieldset>
            <legend className="text-sm leading-relaxed text-tinta/85">{encyclicalTexts.sinTema}</legend>
            <div className="mt-2 space-y-2">
              {encyclical.temas.map((option) => (
                <ChoiceCard
                  key={option.id}
                  name="tema"
                  value={option.id}
                  checked={choice === option.id}
                  onSelect={() => setChoice(option.id)}
                  title={option.titulo}
                  aside={attributeLabels[option.atributo].nombre}
                >
                  <span className="font-semibold">{option.asunto}.</span> {option.texto}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
          <div className="mt-3">
            <Button block type="submit" disabled={!choice || busy}>
              {encyclicalTexts.elegirTema}
            </Button>
          </div>
        </form>
      ) : (
        <>
          <p lang="la" className="font-titulo text-lg font-bold italic leading-snug">
            {theme?.titulo}
          </p>
          <p className="text-sm text-tinta/80">{theme?.asunto}.</p>
          {(drafting || reach) && (
            <ul className="mt-2 text-sm">
              {drafting && (
                <li>
                  {encyclicalTexts.pluma}: {drafting.titulo.toLowerCase()}.
                </li>
              )}
              {reach && (
                <li>
                  {encyclicalTexts.tono}: {reach.titulo.toLowerCase()}.
                </li>
              )}
            </ul>
          )}

          {phase !== 'PUBLICADA' && (
            <p role="status" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
              <BlockSeals left={letter.progreso} total={encyclical.sesiones} />
              {fill(encyclicalTexts.progreso, { hechas: letter.progreso, total: encyclical.sesiones })}
            </p>
          )}

          {phase === 'DECIDIR_REDACCION' &&
            picker('redaccion', encyclicalTexts.redaccion, encyclicalTexts.redaccionNota, encyclical.redacciones)}
          {phase === 'DECIDIR_ALCANCE' &&
            picker('alcance', encyclicalTexts.alcance, encyclicalTexts.alcanceNota, encyclical.alcances)}

          {phase === 'BORRADOR' && (
            <div className="mt-3">
              <Button
                block
                variant="tinta"
                disabled={noTime || busy}
                onClick={() => run(draftLetter)}
                icon={<PenLine size={16} aria-hidden="true" />}
              >
                {encyclicalTexts.trabajar}
              </Button>
            </div>
          )}

          {phase === 'LISTA' && (
            <div className="mt-3">
              <p className="text-sm leading-relaxed">{encyclicalTexts.lista}</p>
              <div className="mt-2">
                <Button
                  block
                  disabled={noTime || busy}
                  onClick={() => run(promulgateLetter)}
                  icon={<Stamp size={16} aria-hidden="true" />}
                >
                  {encyclicalTexts.promulgar}
                </Button>
              </div>
            </div>
          )}

          {phase === 'PUBLICADA' && (
            <p className="mt-3 text-sm font-semibold leading-relaxed text-[#2f5a3a]">
              {encyclicalTexts.promulgada}
            </p>
          )}
        </>
      )}
    </Dossier>
  );
}
