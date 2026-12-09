import { Sunrise } from 'lucide-react';
import { useId, useState } from 'react';
import { blocLabels, content, creationTexts, languageLabels, nightTexts } from '@data/index';
import { describeAffinity } from '@engine/narrative/descriptors';
import { candidateName, lastTally, papabili, votesNeeded } from '@engine/rules/conclave';
import { nightOptions, type NightRequest } from '@engine/rules/night';
import { PLAYER_CANDIDATE, type Cardinal, type NightAction, type NightEvent } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { CharacterSheet } from '@ui/components/CharacterSheet';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dialog } from '@ui/components/Dialog';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { GameScreen } from '@ui/components/GameScreen';
import { Medallion } from '@ui/components/Medallion';
import { TallyList } from '@ui/components/TallyList';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

/** Noche en Casa Santa Marta: dos conversaciones antes del siguiente escrutinio. */
export function NightScreen() {
  const save = useGameStore((s) => s.activeSave);
  const nightAction = useGameStore((s) => s.nightAction);
  const awaitDawn = useGameStore((s) => s.awaitDawn);
  const [visiting, setVisiting] = useState<string | null>(null);
  const [approach, setApproach] = useState<NightAction | null>(null);
  const [recommended, setRecommended] = useState('');
  const [busy, run] = useBusy();
  const recommendId = useId();

  if (!save?.state.player) return null;
  const { state } = save;
  const { player, world, conclave } = state;
  if (!player) return null;

  const cardinals = world.collegeOfCardinals;
  const left = conclave.noche.acciones;
  const background = content.creation.trasfondos.find((b) => b.id === player.trasfondo);
  const host = cardinals.find((c) => c.id === visiting) ?? null;
  const options = host ? nightOptions(state, host.id) : [];
  const candidates = papabili(state)
    .filter((id) => id !== PLAYER_CANDIDATE)
    .slice(0, 8);
  const offer = host ? content.rules.pactos[host.bloque] : null;

  const sharedLanguage = (cardinal: Cardinal) =>
    cardinal.idiomas.find((language) => player.idiomas.includes(language));

  const intention = (cardinal: Cardinal): string | null => {
    const target = conclave.intenciones[cardinal.id];
    if (conclave.comprometidos.includes(cardinal.id)) return nightTexts.comprometido;
    if (!conclave.conocidos.includes(cardinal.id) || !target) return null;
    if (target === PLAYER_CANDIDATE) return nightTexts.teApoya;
    if (target === cardinal.id) return nightTexts.intencionPropia;
    return fill(nightTexts.intencion, { nombre: candidateName(target, state) });
  };

  const describeEvent = (event: NightEvent): string => {
    const texts = nightTexts.resultados[event.accion];
    const base = fill(event.exito ? texts.exito : texts.fracaso, {
      nombre: event.cardinalId ? candidateName(event.cardinalId, state) : '',
      candidato: event.candidato ? candidateName(event.candidato, state) : '',
    });
    return event.filtrado ? `${base} ${nightTexts.filtrado}` : base;
  };

  const open = (cardinal: Cardinal) => {
    setVisiting(cardinal.id);
    setApproach(null);
    setRecommended(candidates.find((id) => id !== cardinal.id) ?? candidates[0] ?? '');
  };

  const act = (request: NightRequest) =>
    run(async () => {
      await nightAction(request);
      setVisiting(null);
    });

  const ready = approach !== null && (approach !== 'RECOMENDAR' || recommended !== '');

  return (
    <GameScreen
      escena="santa-marta"
      antetitulo={fill(nightTexts.antetitulo, { turno: world.turn })}
      titulo={nightTexts.titulo}
      proemio={nightTexts.proemio}
      accion={
        <Button
          variant="oro"
          disabled={busy}
          onClick={() => run(awaitDawn)}
          icon={<Sunrise size={16} aria-hidden="true" />}
        >
          {nightTexts.amanecer}
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <Dossier title={nightTexts.colegio} className="lg:col-span-2">
          <p role="status" className="font-titulo text-sm font-bold tracking-wide">
            {left <= 0
              ? nightTexts.acciones.cero
              : left === 1
                ? nightTexts.acciones.uno
                : fill(nightTexts.acciones.varias, { n: left })}
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {cardinals.map((cardinal) => {
              const visited = conclave.noche.eventos.some((e) => e.cardinalId === cardinal.id);
              const language = sharedLanguage(cardinal);
              const mood = describeAffinity(cardinal.afinidadJugador);
              const plan = intention(cardinal);
              return (
                <li key={cardinal.id} className="flex items-start gap-3 rounded-sm border border-tinta/20 py-2 pl-3">
                  <Medallion nombre={cardinal.nombre} bloque={cardinal.bloque} id={cardinal.id} ficha />
                  <button
                    type="button"
                    disabled={left <= 0 || visited || busy}
                    onClick={() => open(cardinal)}
                    className="-my-2 min-h-[44px] flex-1 self-stretch rounded-sm py-2 pr-3 text-left text-sm transition-colors hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    <span className="block min-w-0">
                    <span className="block font-titulo font-bold">{cardinal.nombre}</span>
                    <span className="block text-tinta/75">
                      {cardinal.sede} · {blocLabels[cardinal.bloque].nombre}
                    </span>
                    <span className="block">
                      Te mira <span className={TONE_CLASS[mood.tono]}>{mood.etiqueta}</span>.{' '}
                      {language
                        ? fill(nightTexts.lenguaComun, { lengua: languageLabels[language].toLowerCase() })
                        : nightTexts.sinLengua}
                    </span>
                    {plan && <span className="block font-semibold text-purpura">{plan}</span>}
                    {visited && <span className="block italic text-tinta/75">{nightTexts.visitado}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 border-t border-tinta/15 pt-4">
            <Button
              variant="tinta"
              disabled={left <= 0 || busy}
              onClick={() => act({ accion: 'ORAR', cardinalId: null, candidato: null })}
            >
              {nightTexts.orar}
            </Button>
            <p className="mt-1 text-sm text-tinta/75">{nightTexts.orarNota}</p>
          </div>
        </Dossier>

        <div className="space-y-4">
          <Dossier title={nightTexts.bitacora} index={1}>
            {conclave.noche.eventos.length === 0 ? (
              <p className="text-sm italic text-tinta/75">{nightTexts.bitacoraVacia}</p>
            ) : (
              <ol aria-live="polite" className="space-y-3 text-sm leading-relaxed">
                {conclave.noche.eventos.map((event, index) => (
                  <li key={index}>{describeEvent(event)}</li>
                ))}
              </ol>
            )}
          </Dossier>

          <Dossier title="El recuento de hoy" index={2}>
            <TallyList tally={lastTally(conclave)} state={state} needed={votesNeeded(content)} />
          </Dossier>

          <Dossier title={creationTexts.ficha} index={3}>
            <CharacterSheet
              player={player}
              trayectoria={background?.nombre ?? ''}
              sinNombre={creationTexts.sinNombre}
            />
          </Dossier>
        </div>
      </div>

      <Dialog
        open={host !== null}
        onClose={() => setVisiting(null)}
        title={host?.nombre ?? ''}
        wide
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setVisiting(null)}>
              Dejarlo para otra noche
            </Button>
            <Button
              disabled={!ready || busy}
              onClick={() =>
                host &&
                approach &&
                act({
                  accion: approach,
                  cardinalId: host.id,
                  candidato: approach === 'RECOMENDAR' ? recommended : null,
                })
              }
            >
              Llamar a su puerta
            </Button>
          </>
        }
      >
        {host && (
          <>
            <div className="flex items-center gap-3">
              <Medallion nombre={host.nombre} bloque={host.bloque} id={host.id} size="lg" />
              <p className="text-sm italic">{host.personalidad.rasgo}</p>
            </div>
            <fieldset className="mt-3">
              <legend className="sr-only">Cómo abordar la conversación</legend>
              <div className="space-y-2">
                {options.map(({ accion, bloqueo }) =>
                  bloqueo ? (
                    <div
                      key={accion}
                      className="rounded-sm border border-dashed border-tinta/25 px-4 py-3 text-sm text-tinta/65"
                    >
                      <p className="font-titulo font-bold">{nightTexts.opciones[accion].titulo}</p>
                      <p>{nightTexts.bloqueos[bloqueo]}</p>
                    </div>
                  ) : (
                    <ChoiceCard
                      key={accion}
                      name="abordaje"
                      value={accion}
                      checked={approach === accion}
                      onSelect={() => setApproach(accion)}
                      title={nightTexts.opciones[accion].titulo}
                    >
                      {nightTexts.opciones[accion].texto}
                      {accion === 'PACTO' && offer && (
                        <span className="mt-1 block font-semibold text-purpura">
                          {fill(nightTexts.pactoOferta, { promesa: offer.descripcion })}
                        </span>
                      )}
                    </ChoiceCard>
                  ),
                )}
              </div>
            </fieldset>
            {approach === 'RECOMENDAR' && (
              <div className="mt-3">
                <label htmlFor={recommendId} className="font-titulo text-sm font-bold tracking-wide">
                  {nightTexts.elegirCandidato}
                </label>
                <select
                  id={recommendId}
                  value={recommended}
                  onChange={(event) => setRecommended(event.target.value)}
                  className="mt-1 block min-h-[44px] w-full rounded-sm border border-tinta/30 bg-white/60 px-3 py-2 text-base text-tinta"
                >
                  {candidates.map((id) => (
                    <option key={id} value={id}>
                      {id === host.id ? `${candidateName(id, state)} (él mismo)` : candidateName(id, state)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </>
        )}
      </Dialog>
    </GameScreen>
  );
}
