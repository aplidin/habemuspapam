import { useId, useState } from 'react';
import { content, dossierOf, tearsTexts } from '@data/index';
import {
  PAPAL_NAME_MAX,
  inspectAccession,
  resolvePapalName,
} from '@engine/rules/accession';
import type { AccessionChoices, PapalArms, Residence } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { ArmsDesigner } from '@ui/components/ArmsDesigner';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dossier } from '@ui/components/Dossier';
import { GameScreen } from '@ui/components/GameScreen';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

const { accession } = content;

interface Draft {
  nombreId: string | null;
  nombrePropio: string;
  lemaId: string | null;
  residencia: Residence | null;
  bendicionId: string | null;
  escudo: PapalArms;
  signos: string[];
}

const PLAIN_ARMS: PapalArms = {
  particion: 'pleno',
  esmaltes: ['azur', 'plata'],
  mueble: 'cruz',
  metal: 'oro',
  cruz: 'doble',
  timbre: 'MITRA',
};

/** Escudo de partida: el del cardenal elegido si lo tenía, o uno liso. */
function startingArms(nombre: string, heredado: boolean): PapalArms {
  const cardinal = heredado ? content.cardinals.find((c) => c.nombre === nombre) : undefined;
  return cardinal ? { ...dossierOf(cardinal.id).escudo, timbre: 'MITRA' } : PLAIN_ARMS;
}

const toChoices = (draft: Draft): AccessionChoices => ({
  nombreId: draft.nombreId ?? '',
  nombrePropio: draft.nombrePropio,
  lemaId: draft.lemaId ?? '',
  residencia: draft.residencia ?? ('' as Residence),
  bendicionId: draft.bendicionId ?? '',
  escudo: draft.escudo,
  signos: draft.signos,
});

/** Sala de las Lágrimas: nombre pontificio, lema, residencia y primera bendición. */
export function TearsScreen() {
  const save = useGameStore((s) => s.activeSave);
  const acceptElection = useGameStore((s) => s.acceptElection);
  const [draft, setDraft] = useState<Draft>(() => ({
    escudo: startingArms(
      save?.state.player?.nombreSecular ?? '',
      save?.state.conclave.asumido === true,
    ),
    signos: [],
    nombreId: null,
    nombrePropio: '',
    lemaId: null,
    residencia: null,
    bendicionId: null,
  }));
  const [busy, run] = useBusy();
  const nameId = useId();
  const helpId = useId();

  if (!save?.state.player) return null;
  const { player, conclave } = save.state;
  if (!player) return null;

  const choices = toChoices(draft);
  const issues = inspectAccession(choices, content);
  const papalName = resolvePapalName(choices, content);
  const freeName = accession.nombres.find((n) => n.id === draft.nombreId)?.libre === true;

  return (
    <GameScreen
      escena="logia"
      antetitulo={tearsTexts.antetitulo}
      titulo={tearsTexts.titulo}
      proemio={
        conclave.asumido
          ? fill(tearsTexts.proemioAsumido, { nombre: player.nombreSecular })
          : tearsTexts.proemio
      }
    >
      <form
        className="grid gap-4 lg:grid-cols-2 lg:items-start"
        onSubmit={(event) => {
          event.preventDefault();
          if (issues.length === 0) run(() => acceptElection(choices));
        }}
      >
        <Dossier title={tearsTexts.nombre} className="lg:row-span-2">
          <fieldset>
            <legend className="text-sm italic leading-relaxed text-tinta/85">
              {tearsTexts.nombrePregunta}
            </legend>
            <div className="mt-2 space-y-2">
              {accession.nombres.map((option) => (
                <ChoiceCard
                  key={option.id}
                  name="nombre"
                  value={option.id}
                  checked={draft.nombreId === option.id}
                  onSelect={() => setDraft((d) => ({ ...d, nombreId: option.id }))}
                  title={option.libre ? tearsTexts.nombreLibre : option.nombre}
                >
                  {option.evocacion}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
          {freeName && (
            <div className="mt-3">
              <label htmlFor={nameId} className="font-titulo text-sm font-bold tracking-wide">
                {tearsTexts.nombreLibreCampo}
              </label>
              <input
                id={nameId}
                type="text"
                name="nombre-pontificio"
                autoComplete="off"
                spellCheck={false}
                maxLength={PAPAL_NAME_MAX}
                placeholder={tearsTexts.nombreLibreEjemplo}
                aria-describedby={helpId}
                value={draft.nombrePropio}
                onChange={(event) => setDraft((d) => ({ ...d, nombrePropio: event.target.value }))}
                className="mt-1 block min-h-[44px] w-full rounded-sm border border-tinta/30 bg-white/60 px-3 py-2 text-base text-tinta"
              />
              <p id={helpId} className="mt-1 text-sm text-tinta/75">
                {tearsTexts.nombreLibreAyuda}
              </p>
            </div>
          )}
        </Dossier>

        <Dossier title={tearsTexts.lema} index={1}>
          <fieldset>
            <legend className="text-sm leading-relaxed text-tinta/85">{tearsTexts.lemaPregunta}</legend>
            <div className="mt-2 space-y-2">
              {accession.lemas.map((option) => (
                <ChoiceCard
                  key={option.id}
                  name="lema"
                  value={option.id}
                  checked={draft.lemaId === option.id}
                  onSelect={() => setDraft((d) => ({ ...d, lemaId: option.id }))}
                  title={option.lema}
                >
                  {option.traduccion}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
        </Dossier>

        <Dossier title={tearsTexts.escudo} index={2} className="lg:col-span-2">
          <p className="mb-3 text-sm leading-relaxed text-tinta/85">
            {conclave.asumido ? tearsTexts.escudoHeredado : tearsTexts.escudoPregunta}
          </p>
          <ArmsDesigner
            value={draft.escudo}
            onChange={(escudo) => setDraft((d) => ({ ...d, escudo }))}
            lema={accession.lemas.find((l) => l.id === draft.lemaId)?.lema ?? null}
          />
        </Dossier>

        <Dossier title={tearsTexts.signos} index={3}>
          <fieldset>
            <legend className="text-sm leading-relaxed text-tinta/85">{tearsTexts.signosPregunta}</legend>
            <div className="mt-2 space-y-2">
              {accession.signos.map((sign) => {
                const worn = draft.signos.includes(sign.id);
                return (
                  <label
                    key={sign.id}
                    className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-sm border px-4 py-3 text-sm ${worn ? 'border-purpura bg-purpura/10' : 'border-tinta/20 hover:bg-tinta/5'}`}
                  >
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-[#7A1C24]"
                      checked={worn}
                      onChange={() =>
                        setDraft((d) => ({
                          ...d,
                          signos: worn ? d.signos.filter((id) => id !== sign.id) : [...d.signos, sign.id],
                        }))
                      }
                    />
                    <span>
                      <span className="block font-titulo font-bold">{sign.nombre}</span>
                      <span className="block leading-relaxed">{sign.descripcion}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {draft.signos.length === 0 && (
              <p className="mt-2 text-sm italic text-tinta/75">{tearsTexts.signosNinguno}</p>
            )}
          </fieldset>
        </Dossier>

        <Dossier title={tearsTexts.residencia} index={4}>
          <fieldset>
            <legend className="text-sm leading-relaxed text-tinta/85">
              {tearsTexts.residenciaPregunta}
            </legend>
            <div className="mt-2 space-y-2">
              {accession.residencias.map((option) => (
                <ChoiceCard
                  key={option.id}
                  name="residencia"
                  value={option.id}
                  checked={draft.residencia === option.id}
                  onSelect={() => setDraft((d) => ({ ...d, residencia: option.id }))}
                  title={option.nombre}
                >
                  {option.descripcion}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
        </Dossier>

        <Dossier title={tearsTexts.bendicion} index={5}>
          <fieldset>
            <legend className="text-sm leading-relaxed text-tinta/85">
              {tearsTexts.bendicionPregunta}
            </legend>
            <div className="mt-2 space-y-2">
              {accession.bendiciones.map((option) => (
                <ChoiceCard
                  key={option.id}
                  name="bendicion"
                  value={option.id}
                  checked={draft.bendicionId === option.id}
                  onSelect={() => setDraft((d) => ({ ...d, bendicionId: option.id }))}
                  title={option.titulo}
                >
                  {option.texto}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
          <div className="mt-5 border-t border-tinta/15 pt-4">
            <Button block type="submit" disabled={issues.length > 0 || busy}>
              {issues.length === 0 && papalName
                ? `${tearsTexts.confirmar} como ${papalName}`
                : tearsTexts.confirmar}
            </Button>
            {issues.length > 0 && (
              <p role="status" className="mt-2 text-sm text-tinta/80">
                {fill(tearsTexts.incompleto, {
                  faltan: issues.map((issue) => tearsTexts.faltas[issue]).join(', '),
                })}
              </p>
            )}
          </div>
        </Dossier>
      </form>
    </GameScreen>
  );
}
