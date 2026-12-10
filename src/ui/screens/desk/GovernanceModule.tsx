import { useState } from 'react';
import { content, curiaPostLabels, governanceTexts as t } from '@data/index';
import { describeLevel, describeRisk } from '@engine/narrative/descriptors';
import { blocksLeft } from '@engine/rules/deskCore';
import {
  canReason,
  currentProposal,
  diagnosisBand,
  errandOdds,
  errandTerm,
  fraternityBlock,
  govOf,
  isBiased,
  meetingBlock,
  waywardCardinal,
} from '@engine/rules/governance';
import {
  CORRECTIONS,
  CURIA_POSTS,
  FRATERNITY_STEPS,
  MEETING_ANSWERS,
  type Correction,
  type CuriaPost,
  type FraternityStep,
  type GameState,
  type MeetingAnswer,
} from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { Medallion } from '@ui/components/Medallion';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

const rules = content.governance;

export function Meetings({ state }: { state: GameState }) {
  const summonPrefect = useGameStore((s) => s.summonPrefect);
  const answerPrefect = useGameStore((s) => s.answerPrefect);
  const archiveReport = useGameStore((s) => s.archiveReport);
  const [answer, setAnswer] = useState<MeetingAnswer | null>(null);
  const [busy, run] = useBusy();
  const gov = govOf(state);
  const meeting = gov.reunion;
  const proposal = currentProposal(state, content);

  if (meeting && proposal) {
    const seat = state.world.curiaAppointments[meeting.puesto];
    const brief = rules.prefectos[meeting.puesto];
    const skill = describeLevel(seat.competencia);
    const odds = errandOdds(state, meeting.puesto, content);
    const outcome = odds.logrado >= 0.6 ? t.resultado.alto : odds.malogrado >= 0.25 ? t.resultado.bajo : t.resultado.medio;
    const term = errandTerm(state, content);
    const quarter = state.world.act === 'ACT_3_PONTIFICATE';
    const reasoned = canReason(state, meeting.puesto, content);
    const biased = isBiased(state, meeting.puesto, content);
    return (
      <Dossier title={fill(t.enSala, { nombre: seat.titularNombre })} className="border-2 border-purpura">
        <p className="font-titulo text-xs font-bold text-tinta/70">{curiaPostLabels[meeting.puesto]}</p>
        <dl className="mt-2 space-y-3 text-sm leading-relaxed">
          <div>
            <dt className="font-titulo text-xs font-bold text-tinta/70">{t.diagnostico}</dt>
            <dd className="italic">«{brief.diagnostico[diagnosisBand(state, meeting.puesto, content)]}»</dd>
          </div>
          <div>
            <dt className="font-titulo text-xs font-bold text-tinta/70">{t.propone}</dt>
            <dd>
              <span className="font-titulo font-bold">{proposal.titulo}. </span>
              {proposal.texto}
            </dd>
          </div>
          <div>
            <dt className="font-titulo text-xs font-bold text-tinta/70">{t.advierte}</dt>
            <dd className="italic">«{proposal.advertencia}»</dd>
          </div>
        </dl>
        <p className="mt-3 text-sm">
          {fill(t.competencia, { nivel: skill.etiqueta, resultado: outcome })} {fill(t.plazo[quarter ? 'trimestre' : 'semana'], { n: term })}
        </p>
        {(gov.aceptadas[proposal.id] ?? 0) > 0 && <p className="mt-1 text-sm italic text-tinta/75">{t.repetida}</p>}
        {biased && (
          <p className="mt-1 text-sm font-semibold text-purpura">
            {brief.sesgo} {t.sesgado}
          </p>
        )}
        <form
          className="mt-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (answer) run(async () => { await answerPrefect(answer); setAnswer(null); });
          }}
        >
          <fieldset>
            <legend className="sr-only">{t.propone}</legend>
            <div className="space-y-2">
              {MEETING_ANSWERS.map((option) =>
                option === 'RAZONAR' && !reasoned ? (
                  <div key={option} className="rounded-sm border border-dashed border-tinta/25 px-4 py-2 text-sm text-tinta/65">
                    <p className="font-titulo font-bold">{t.respuestas[option].titulo}</p>
                    <p>{t.sinCriterio}</p>
                  </div>
                ) : (
                  <ChoiceCard
                    key={option}
                    name="respuesta-prefecto"
                    value={option}
                    checked={answer === option}
                    onSelect={() => setAnswer(option)}
                    title={t.respuestas[option].titulo}
                  >
                    {t.respuestas[option].nota}
                  </ChoiceCard>
                ),
              )}
            </div>
          </fieldset>
          <div className="mt-3">
            <Button block type="submit" disabled={!answer || busy}>
              {answer ? t.respuestas[answer].titulo : t.respuestas.ACEPTAR.titulo}
            </Button>
          </div>
        </form>
      </Dossier>
    );
  }

  const quarter = state.world.act === 'ACT_3_PONTIFICATE';
  const titleOf = (post: CuriaPost, id: string) => rules.prefectos[post].propuestas.find((p) => p.id === id)?.titulo ?? '';

  return (
    <Dossier title={t.reuniones}>
      <p className="text-sm leading-relaxed text-tinta/80">{t.reunionesNota}</p>
      {gov.informes.length > 0 && (
        <section className="mt-3 rounded-sm border border-oro/60 bg-oro/10 p-3">
          <h4 className="font-titulo text-sm font-bold">{t.informes}</h4>
          <ul className="mt-1 divide-y divide-tinta/10 text-sm">
            {gov.informes.map((report) => (
              <li key={`${report.puesto}-${report.propuesta}-${report.turno}`} className="py-2">
                <p className="font-semibold">
                  {curiaPostLabels[report.puesto]}: «{titleOf(report.puesto, report.propuesta)}»
                </p>
                <p className={report.resultado === 'MALOGRADO' ? 'text-purpura' : ''}>{t.resultados[report.resultado]}</p>
                <div className="mt-1">
                  <Button variant="tinta" disabled={busy} onClick={() => run(() => archiveReport(report.puesto, report.propuesta))}>
                    {t.enterado}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {gov.encargos.length > 0 && (
        <section className="mt-3">
          <h4 className="font-titulo text-sm font-bold">{t.encargos}</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
            {gov.encargos.map((errand) => (
              <li key={`${errand.puesto}-${errand.propuesta}`}>
                {fill(t.encargo[quarter ? 'trimestre' : 'semana'], {
                  puesto: curiaPostLabels[errand.puesto],
                  titulo: titleOf(errand.puesto, errand.propuesta),
                  n: errand.vence,
                })}
              </li>
            ))}
          </ul>
        </section>
      )}
      {gov.sinReunion > 0 && (
        <p role="status" className="mt-2 text-sm font-semibold text-[#8a5a12]">
          {gov.sinReunion === 1 ? t.ignorados.uno : fill(t.ignorados.varios, { n: gov.sinReunion })}
        </p>
      )}
      <ul className="mt-2 divide-y divide-tinta/10">
        {CURIA_POSTS.map((post) => {
          const seat = state.world.curiaAppointments[post];
          const block = meetingBlock(state, post);
          return (
            <li key={post} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0 leading-tight">
                <span className="block font-titulo font-bold">{curiaPostLabels[post]}</span>
                <span className="block text-tinta/75">{block === 'VACANTE' ? t.bloqueos.VACANTE : seat.titularNombre}</span>
                {block && block !== 'VACANTE' && <span className="block text-xs italic text-tinta/65">{t.bloqueos[block]}</span>}
              </span>
              <Button
                variant="tinta"
                disabled={block !== null || busy}
                aria-label={fill(t.recibirAria, { puesto: curiaPostLabels[post] })}
                onClick={() => run(() => summonPrefect(post))}
              >
                {t.recibir}
              </Button>
            </li>
          );
        })}
      </ul>
    </Dossier>
  );
}

export function Wayward({ state }: { state: GameState }) {
  const correctWayward = useGameStore((s) => s.correctWayward);
  const [choice, setChoice] = useState<Correction | null>(null);
  const [busy, run] = useBusy();
  const wayward = govOf(state).discolo;
  const cardinal = waywardCardinal(state);
  if (!wayward || !cardinal) return null;
  const noTime = blocksLeft(state) < 1;
  const chosen = choice ? rules.discolos.correcciones[choice] : null;

  return (
    <Dossier title={t.discolo} index={1} className="border-2 border-purpura">
      <div className="flex items-start gap-3">
        <Medallion nombre={cardinal.nombre} bloque={cardinal.bloque} id={cardinal.id} ficha />
        <p className="text-sm leading-relaxed">
          {fill(t.discoloTexto, { nombre: cardinal.nombre, motivo: rules.discolos.motivos[wayward.motivo].texto })}
        </p>
      </div>
      <form
        className="mt-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (choice) run(async () => { await correctWayward(choice); setChoice(null); });
        }}
      >
        <fieldset>
          <legend className="sr-only">{t.discolo}</legend>
          <div className="space-y-2">
            {CORRECTIONS.map((option) => (
              <ChoiceCard
                key={option}
                name="correccion"
                value={option}
                checked={choice === option}
                onSelect={() => setChoice(option)}
                title={rules.discolos.correcciones[option].titulo}
              >
                {rules.discolos.correcciones[option].texto}
              </ChoiceCard>
            ))}
          </div>
        </fieldset>
        <div className="mt-3">
          <Button block type="submit" disabled={!chosen || busy || (chosen.bloques > 0 && noTime)}>
            {t.corregir}
          </Button>
          {chosen && chosen.bloques > 0 && noTime && <p className="mt-1 text-sm text-tinta/75">{t.sinTiempo}</p>}
          <p className="mt-2 text-sm italic text-tinta/75">{t.discoloNota}</p>
        </div>
      </form>
    </Dossier>
  );
}

export function Fraternity({ state }: { state: GameState }) {
  const moveOnFraternity = useGameStore((s) => s.moveOnFraternity);
  const [step, setStep] = useState<FraternityStep | null>(null);
  const [busy, run] = useBusy();
  const fraternity = govOf(state).fraternidad;
  if (!fraternity) return null;
  const def = rules.fraternidad;

  if (fraternity.desenlace) {
    const outcome = def.desenlaces[fraternity.desenlace];
    return (
      <Dossier title={def.nombre} index={2}>
        <p className="font-titulo text-sm font-bold text-purpura">
          {t.desenlace}: {outcome.titulo}
        </p>
        <p className="mt-2 text-sm leading-relaxed">{outcome.texto}</p>
      </Dossier>
    );
  }

  const defiance = describeRisk(fraternity.rebeldia);
  const sympathy = describeRisk(fraternity.victimismo);
  return (
    <Dossier title={t.fraternidad} index={2} className="border-2 border-purpura">
      <p className="font-titulo text-sm font-bold">{def.nombre}</p>
      <p className="mt-1 text-sm leading-relaxed">{def.presentacion}</p>
      <ul className="mt-3 text-sm">
        <li>
          {t.rebeldia} <span className={TONE_CLASS[defiance.tono]}>{defiance.etiqueta}</span>.
        </li>
        <li>
          {t.victimismo} <span className={TONE_CLASS[sympathy.tono]}>{sympathy.etiqueta}</span>.
        </li>
        <li>
          {t.pasosDados}:{' '}
          {fraternity.pasos.length === 0
            ? t.ningunPaso
            : `${fraternity.pasos.map((id) => def.pasos[id].titulo.toLowerCase()).join(', ')}.`}
        </li>
      </ul>
      <p className="mt-2 text-sm italic text-tinta/75">{t.escalada}</p>

      {fraternity.actuado ? (
        <p role="status" className="mt-3 text-sm font-semibold text-[#8a5a12]">
          {t.yaActuado}
        </p>
      ) : (
        <form
          className="mt-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (step) run(async () => { await moveOnFraternity(step); setStep(null); });
          }}
        >
          <fieldset>
            <legend className="sr-only">{t.fraternidad}</legend>
            <div className="space-y-2">
              {FRATERNITY_STEPS.map((option) => {
                const block = fraternityBlock(state, option, content);
                return block ? (
                  <div key={option} className="rounded-sm border border-dashed border-tinta/25 px-4 py-2 text-sm text-tinta/65">
                    <p className="font-titulo font-bold">{def.pasos[option].titulo}</p>
                    <p>{t.bloqueosPaso[block]}</p>
                  </div>
                ) : (
                  <ChoiceCard
                    key={option}
                    name="paso-fraternidad"
                    value={option}
                    checked={step === option}
                    onSelect={() => setStep(option)}
                    title={def.pasos[option].titulo}
                  >
                    {def.pasos[option].texto}
                  </ChoiceCard>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-3">
            <Button block type="submit" disabled={!step || busy}>
              {t.darPaso}
            </Button>
          </div>
        </form>
      )}
    </Dossier>
  );
}

/** Prefectos, cardenales díscolos y fraternidades rebeldes. */
export function GovernanceModule({ state }: { state: GameState }) {
  return (
    <div className="space-y-4">
      <Wayward state={state} />
      <Fraternity state={state} />
      <Meetings state={state} />
    </div>
  );
}
