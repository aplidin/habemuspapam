import { Feather } from 'lucide-react';
import { useId, useState } from 'react';
import { blocLabels, content, creationTexts, scrutinyTexts } from '@data/index';
import { candidateName, lastTally, papabili, votesNeeded } from '@engine/rules/conclave';
import { PLAYER_CANDIDATE } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { CharacterSheet } from '@ui/components/CharacterSheet';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dossier } from '@ui/components/Dossier';
import { useConclaveSecret } from '@ui/components/ConclaveSecret';
import { GameScreen } from '@ui/components/GameScreen';
import { TallyList } from '@ui/components/TallyList';
import { fill, plural } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

const OTHER = '__otro__';

/** Capilla Sixtina: el jugador escribe un nombre y deposita su papeleta. */
export function ScrutinyScreen() {
  const save = useGameStore((s) => s.activeSave);
  const castVote = useGameStore((s) => s.castVote);
  const [choice, setChoice] = useState<string | null>(null);
  const [other, setOther] = useState('');
  const [busy, run] = useBusy();
  const secret = useConclaveSecret();
  const otherId = useId();

  if (!save?.state.player) return null;
  const { state } = save;
  const { player, world, conclave } = state;
  if (!player) return null;

  const turn = world.turn;
  const needed = votesNeeded(content);
  const tally = lastTally(conclave);
  const cardinals = world.collegeOfCardinals;
  const named = papabili(state).filter((id) => id !== PLAYER_CANDIDATE).slice(0, 6);
  const rest = cardinals.filter((c) => !named.includes(c.id));
  const background = content.creation.trasfondos.find((b) => b.id === player.trasfondo);
  const vote = choice === OTHER ? other : choice;
  const overreach = player.ambicionPercibida > content.conclave.umbralAmbicion;
  const { rules } = content;

  return (
    <GameScreen
      escena="sixtina"
      alTocarEscena={secret.escena}
      antetitulo={fill(scrutinyTexts.antetitulo, { turno: turn })}
      titulo={scrutinyTexts.titulo}
      proemio={fill(scrutinyTexts.proemio, {
        necesarios: needed,
        electores: content.conclave.totalElectores,
      })}
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <Dossier title={scrutinyTexts.papeleta} className="lg:col-span-2">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (vote) run(() => castVote(vote));
            }}
          >
            <fieldset>
              <legend className="text-sm leading-relaxed text-tinta/85">
                {scrutinyTexts.papeletaNota}
              </legend>
              <div className="mt-3 space-y-2">
                {named.map((id) => {
                  const cardinal = cardinals.find((c) => c.id === id);
                  return (
                    <ChoiceCard
                      key={id}
                      name="voto"
                      value={id}
                      checked={choice === id}
                      onSelect={() => setChoice(id)}
                      title={candidateName(id, state)}
                      aside={tally[id] ? `${tally[id]} votos ayer` : undefined}
                    >
                      {cardinal ? `${cardinal.sede} · ${blocLabels[cardinal.bloque].nombre}` : null}
                    </ChoiceCard>
                  );
                })}
                <ChoiceCard
                  name="voto"
                  value={PLAYER_CANDIDATE}
                  checked={choice === PLAYER_CANDIDATE}
                  onSelect={() => setChoice(PLAYER_CANDIDATE)}
                  title={scrutinyTexts.tuMismo}
                  aside={tally[PLAYER_CANDIDATE] ? `${tally[PLAYER_CANDIDATE]} votos ayer` : undefined}
                >
                  {scrutinyTexts.tuMismoNota}
                </ChoiceCard>
                {rest.length > 0 && (
                  <ChoiceCard
                    name="voto"
                    value={OTHER}
                    checked={choice === OTHER}
                    onSelect={() => {
                      setChoice(OTHER);
                      setOther((current) => current || (rest[0]?.id ?? ''));
                    }}
                    title={scrutinyTexts.otro}
                  />
                )}
              </div>
            </fieldset>

            {choice === OTHER && (
              <div className="mt-3">
                <label htmlFor={otherId} className="sr-only">
                  {scrutinyTexts.otro}
                </label>
                <select
                  id={otherId}
                  value={other}
                  onChange={(event) => setOther(event.target.value)}
                  className="block min-h-[44px] w-full rounded-sm border border-tinta/30 bg-white/60 px-3 py-2 text-base text-tinta"
                >
                  {rest.map((cardinal) => (
                    <option key={cardinal.id} value={cardinal.id}>
                      {cardinal.nombre} · {blocLabels[cardinal.bloque].nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-5 border-t border-tinta/15 pt-4">
              <Button
                block
                type="submit"
                disabled={!vote || busy}
                icon={<Feather size={16} aria-hidden="true" />}
              >
                {scrutinyTexts.depositar}
              </Button>
            </div>
          </form>
        </Dossier>

        <div className="space-y-4">
          <Dossier title={turn === 1 ? scrutinyTexts.suenan : scrutinyTexts.anterior} index={1}>
            {turn === 1 ? (
              <>
                <p className="text-sm leading-relaxed text-tinta/80">{scrutinyTexts.suenanNota}</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {papabili(state).map((id) => {
                    const cardinal = cardinals.find((c) => c.id === id);
                    return (
                      <li key={id}>
                        <span className="font-titulo font-bold">{candidateName(id, state)}</span>
                        <span className="text-tinta/70">
                          {id === PLAYER_CANDIDATE
                            ? ' · tú'
                            : cardinal
                              ? ` · ${blocLabels[cardinal.bloque].nombre}`
                              : ''}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <>
                <TallyList tally={tally} state={state} needed={needed} />
                <p className="mt-3 border-t border-tinta/15 pt-3 text-sm leading-relaxed">
                  {conclave.cambios === 0
                    ? scrutinyTexts.sinCambios
                    : plural(conclave.cambios, scrutinyTexts.cambios)}
                </p>
              </>
            )}
            {turn >= rules.balotajeDesde && (
              <p role="status" className="mt-3 text-sm font-semibold leading-relaxed text-[#8a5a12]">
                {turn >= rules.cierreDesde ? scrutinyTexts.cierre : scrutinyTexts.balotaje}
              </p>
            )}
          </Dossier>

          <Dossier title={creationTexts.ficha} index={2}>
            <CharacterSheet
              player={player}
              trayectoria={background?.nombre ?? ''}
              sinNombre={creationTexts.sinNombre}
            />
            {overreach && (
              <p role="status" className="mt-3 text-sm font-semibold leading-relaxed text-purpura">
                {scrutinyTexts.ambicionAlta}
              </p>
            )}
          </Dossier>
        </div>
      </div>
      {secret.dialogo}
    </GameScreen>
  );
}
