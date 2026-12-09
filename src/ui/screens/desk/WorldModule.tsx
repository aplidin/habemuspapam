import { useState } from 'react';
import {
  attributeLabels,
  content,
  regionLabels,
  worldTexts,
} from '@data/index';
import { crisisOptions, crisisOutcome } from '@engine/rules/deskWorld';
import { CRISIS_TRACKS, type GameState, type RegionId } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dialog } from '@ui/components/Dialog';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { WorldMap, regionReadings } from '@ui/art/WorldMap';
import { fill, plural } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

function CrisisPanel({ state }: { state: GameState }) {
  const moveInCrisis = useGameStore((s) => s.moveInCrisis);
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, run] = useBusy();
  const crisis = state.hundredDays?.crisis;
  if (!crisis) return null;
  const def = content.crisis;
  const week = state.world.turn;
  const stages = def.etapas.filter((stage) => stage.semana <= week);
  const options = crisisOptions(state, content);
  const outcome = crisis.desenlace ? def.desenlaces.find((o) => o.id === crisis.desenlace) : null;
  const heading = crisisOutcome(crisis, content);

  const progress = (points: number): string => {
    const ratio = points / def.umbral;
    const step = points <= 0 ? 0 : ratio < 0.5 ? 1 : ratio < 1 ? 2 : 3;
    return worldTexts.avance[step] ?? '';
  };

  return (
    <Dossier title={def.titulo} className="border-2 border-purpura">
      {outcome ? (
        <>
          <p className="font-titulo text-sm font-bold tracking-wide text-purpura">
            {worldTexts.desenlace}: {outcome.titulo}
          </p>
          <p className="mt-2 text-sm leading-relaxed">{outcome.texto}</p>
        </>
      ) : (
        <>
          <p className="font-cifra text-xs font-semibold text-purpura">
            {fill(worldTexts.crisisSemana, {
              n: Math.min(week, def.hasta) - def.desde + 1,
              total: def.hasta - def.desde + 1,
            })}
          </p>
          <ol className="mt-2 space-y-3 text-sm leading-relaxed">
            {stages.map((stage) => (
              <li key={stage.semana}>
                <span className="font-titulo font-bold">{stage.titulo}. </span>
                {stage.texto}
              </li>
            ))}
          </ol>

          <ul className="mt-4 border-t border-tinta/15 pt-3 text-sm">
            {CRISIS_TRACKS.map((track) => (
              <li key={track}>
                {worldTexts.vias[track]}:{' '}
                <span className="font-semibold">{progress(crisis.puntos[track])}</span>.
              </li>
            ))}
          </ul>
          <p className="mt-1 text-sm text-tinta/75">
            {worldTexts.viasNota} Hoy todo apunta a: <span className="font-semibold">{heading.titulo.toLowerCase()}</span>.
          </p>

          {crisis.actuado ? (
            <p role="status" className="mt-4 text-sm font-semibold text-[#8a5a12]">
              {worldTexts.yaActuaste}
            </p>
          ) : (
            <form
              className="mt-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (choice) run(() => moveInCrisis(choice));
              }}
            >
              {CRISIS_TRACKS.map((track) => (
                <fieldset key={track} className="mt-3">
                  <legend className="font-titulo text-sm font-bold tracking-wide">
                    {worldTexts.vias[track]}
                  </legend>
                  <div className="mt-1 space-y-2">
                    {options
                      .filter((o) => o.def.via === track)
                      .map(({ def: action, bloqueo }) =>
                        bloqueo ? (
                          <div
                            key={action.id}
                            className="rounded-sm border border-dashed border-tinta/25 px-4 py-2 text-sm text-tinta/65"
                          >
                            <p className="font-titulo font-bold">{action.titulo}</p>
                            <p>{worldTexts.bloqueos[bloqueo]}</p>
                          </div>
                        ) : (
                          <ChoiceCard
                            key={action.id}
                            name="crisis"
                            value={action.id}
                            checked={choice === action.id}
                            onSelect={() => setChoice(action.id)}
                            title={action.titulo}
                            aside={plural(action.bloques, worldTexts.bloques)}
                          >
                            {action.texto}
                          </ChoiceCard>
                        ),
                      )}
                  </div>
                </fieldset>
              ))}
              <div className="mt-4">
                <Button block type="submit" disabled={!choice || busy}>
                  {worldTexts.mover}
                </Button>
              </div>
            </form>
          )}
        </>
      )}
    </Dossier>
  );
}

/** Mapa regional y, cuando estalla, la gran crisis internacional. */
export function WorldModule({ state }: { state: GameState }) {
  const attendToRegion = useGameStore((s) => s.attendToRegion);
  const [openRegion, setOpenRegion] = useState<RegionId | null>(null);
  const [action, setAction] = useState<string | null>(null);
  const [busy, run] = useBusy();
  const desk = state.hundredDays;
  if (!desk) return null;

  const region = openRegion ? state.world.regions[openRegion] : null;
  const attended = openRegion ? desk.regionesAtendidas.includes(openRegion) : false;
  const noTime = desk.bloques <= 0;

  return (
    <div className="space-y-4">
      <CrisisPanel state={state} />

      <Dossier title={worldTexts.mapa} index={1}>
        <p className="text-sm leading-relaxed text-tinta/80">{worldTexts.mapaNota}</p>
        <p className="mt-1 text-sm italic text-tinta/70">{worldTexts.mapaLeyenda}</p>
        <div className="mt-3">
          <WorldMap
            regions={state.world.regions}
            selected={openRegion}
            onSelect={(id) => {
              setOpenRegion(id);
              setAction(null);
            }}
            notes={Object.fromEntries(desk.regionesAtendidas.map((id) => [id, worldTexts.atendida]))}
          />
        </div>
      </Dossier>

      <Dialog
        open={openRegion !== null}
        onClose={() => setOpenRegion(null)}
        title={openRegion ? regionLabels[openRegion].nombre : ''}
        wide
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setOpenRegion(null)}>
              {worldTexts.cerrar}
            </Button>
            <Button
              disabled={!action || attended || noTime || busy}
              onClick={() =>
                openRegion &&
                action &&
                run(async () => {
                  await attendToRegion(openRegion, action);
                  setOpenRegion(null);
                })
              }
            >
              {worldTexts.actuar}
            </Button>
          </>
        }
      >
        {region && (
          <>
            <ul className="space-y-1 text-sm">
              {regionReadings(region).map(({ label, reading }) => (
                <li key={label}>
                  {label}: <span className={TONE_CLASS[reading.tono]}>{reading.etiqueta}</span>.
                </li>
              ))}
            </ul>
            {attended ? (
              <p role="status" className="mt-3 text-sm font-semibold text-[#8a5a12]">
                {worldTexts.atendida}
              </p>
            ) : (
              <fieldset className="mt-3">
                <legend className="sr-only">Qué hacer por esta región</legend>
                <div className="space-y-2">
                  {content.regionActions.map((option) => (
                    <ChoiceCard
                      key={option.id}
                      name="gesto"
                      value={option.id}
                      checked={action === option.id}
                      onSelect={() => setAction(option.id)}
                      title={option.titulo}
                      aside={attributeLabels[option.atributo].nombre}
                    >
                      {option.texto}
                    </ChoiceCard>
                  ))}
                </div>
              </fieldset>
            )}
          </>
        )}
      </Dialog>
    </div>
  );
}
