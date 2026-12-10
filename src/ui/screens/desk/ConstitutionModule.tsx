import { Stamp } from 'lucide-react';
import { useState } from 'react';
import { content, curiaPostLabels, lawTexts as t } from '@data/index';
import {
  canDraft,
  constitutionBlock,
  draftForce,
  draftResistance,
  openSubjects,
  quartersToWait,
} from '@engine/rules/constitution';
import { errandOdds } from '@engine/rules/governance';
import { lawsOf } from '@engine/rules/laws';
import { CURIA_POSTS, LAW_SCOPES, type CuriaPost, type GameState, type LawScope, type LawSubject } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dossier } from '@ui/components/Dossier';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

const quarters = (n: number) => ({ n, trimestres: n === 1 ? t.trimestre.uno : t.trimestre.varios });
const forceLabel = (force: number): string =>
  force >= 0.9 ? t.fuerzas.plena : force >= 0.6 ? t.fuerzas.notable : force >= 0.35 ? t.fuerzas.rebajada : t.fuerzas.minima;

/** Constituciones apostólicas: el proyecto en curso, el texto por promulgar y las ya vigentes. */
export function ConstitutionModule({ state }: { state: GameState }) {
  const store = useGameStore();
  const [materia, setMateria] = useState<LawSubject | null>(null);
  const [alcance, setAlcance] = useState<LawScope | null>(null);
  const [redactor, setRedactor] = useState<CuriaPost | null>(null);
  const [busy, run] = useBusy();

  const laws = lawsOf(state);
  const draft = laws.proyecto;
  const gate = constitutionBlock(state, content);
  const subjects = openSubjects(state, content);
  const authority = (state.world.metrics.credibilidadMoral + state.world.metrics.cohesionCurial) / 2;
  const seatName = (post: CuriaPost) => state.world.curiaAppointments[post].titularNombre ?? curiaPostLabels[post];

  return (
    <Dossier title={t.titulo} index={1}>
      <p className="text-sm leading-relaxed text-tinta/80">{t.intro}</p>
      <p className="mt-1 text-sm italic text-tinta/70">{t.limite}</p>

      {laws.promulgadas.length > 0 && (
        <section className="mt-3">
          <h4 className="font-titulo text-sm font-bold">{t.promulgadas}</h4>
          <ul className="mt-1 divide-y divide-tinta/10 text-sm">
            {laws.promulgadas.map((law) => (
              <li key={law.materia} className="py-2">
                <p className="font-titulo font-bold">
                  <span lang="la">«{t.materias[law.materia].nombre}»</span> · {t.alcances[law.alcance].titulo.toLowerCase()}
                </p>
                <p>{t.materias[law.materia].cambia}</p>
                <p className="mt-1 font-semibold">
                  {law.resistencia > 0
                    ? fill(t.estado.resistencia, { fuerza: forceLabel(law.fuerza), ...quarters(law.resistencia) })
                    : fill(t.estado.vigor, { fuerza: forceLabel(law.fuerza) })}
                </p>
                {law.resistencia > 0 && authority < content.constitutions.resistencia.umbralAutoridad && (
                  <p className="text-purpura">{t.autoridad}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {draft && draft.fase !== 'TEXTO' && (
        <p role="status" className="mt-3 border-l-2 border-oro pl-3 text-sm font-semibold">
          {fill(draft.fase === 'REDACCION' ? t.enRedaccion : t.enConsulta, {
            redactor: seatName(draft.redactor),
            titulo: t.materias[draft.materia].nombre,
            n: draft.vence,
          })}
        </p>
      )}

      {draft && draft.fase === 'TEXTO' && draft.calidad && (
        <section className="mt-3 rounded-sm border-2 border-purpura p-3">
          <h4 className="font-titulo text-sm font-bold">
            {t.texto}: <span lang="la">«{t.materias[draft.materia].nombre}»</span>
          </h4>
          <p className={`mt-1 text-sm leading-relaxed ${draft.calidad === 'FILTRADO' ? 'font-semibold text-purpura' : ''}`}>{t.calidades[draft.calidad]}</p>
          {draft.consultada && <p className="mt-1 text-sm">{t.consultada}</p>}
          <p className="mt-2 text-sm font-semibold">
            {draftResistance(draft, content) > 0
              ? fill(t.prevision, { fuerza: forceLabel(draftForce(draft, content)), ...quarters(draftResistance(draft, content)) })
              : fill(t.previsionSinResistencia, { fuerza: forceLabel(draftForce(draft, content)) })}
          </p>
          <p className="mt-1 text-sm">{t.materias[draft.materia].cuesta}</p>
          <div className="mt-3 space-y-2">
            <Button block disabled={busy || state.pontificate === null || (state.pontificate?.bloques ?? 0) < 1} onClick={() => run(store.promulgateConstitution)} icon={<Stamp size={16} aria-hidden="true" />}>
              {t.promulgar}
            </Button>
            {!draft.consultada && (
              <div>
                <Button block variant="tinta" disabled={busy || (state.pontificate?.bloques ?? 0) < 1} onClick={() => run(store.consultCardinals)}>
                  {t.consultar}
                </Button>
                <p className="mt-1 text-xs text-tinta/70">{t.consultarNota}</p>
              </div>
            )}
            <div>
              <Button block variant="tinta" disabled={busy} onClick={() => run(store.shelveDraft)}>
                {t.archivar}
              </Button>
              <p className="mt-1 text-xs text-tinta/70">{t.archivarNota}</p>
            </div>
          </div>
        </section>
      )}

      {!draft && gate && gate !== 'SIN_TIEMPO' && (
        <p role="status" className="mt-3 text-sm font-semibold text-[#8a5a12]">
          {fill(t.bloqueos[gate], quarters(quartersToWait(state, content)))}
        </p>
      )}

      {!draft && (gate === null || gate === 'SIN_TIEMPO') && (
        <form
          className="mt-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (materia && alcance && redactor) {
              run(async () => {
                await store.startConstitution(materia, alcance, redactor);
                setMateria(null);
                setAlcance(null);
                setRedactor(null);
              });
            }
          }}
        >
          <fieldset>
            <legend className="font-titulo text-sm font-bold">{t.materia}</legend>
            <div className="mt-2 space-y-2">
              {subjects.map((id) => (
                <ChoiceCard key={id} name="constitucion-materia" value={id} checked={materia === id} onSelect={() => setMateria(id)} title={t.materias[id].asunto}>
                  <span lang="la" className="italic">«{t.materias[id].nombre}». </span>
                  {t.materias[id].cambia} {t.materias[id].cuesta}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-4">
            <legend className="font-titulo text-sm font-bold">{t.alcance}</legend>
            <div className="mt-2 space-y-2">
              {LAW_SCOPES.map((id) => (
                <ChoiceCard key={id} name="constitucion-alcance" value={id} checked={alcance === id} onSelect={() => setAlcance(id)} title={t.alcances[id].titulo}>
                  {t.alcances[id].nota}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-4">
            <legend className="font-titulo text-sm font-bold">{t.redactor}</legend>
            <p className="mt-1 text-sm text-tinta/75">{t.redactorNota}</p>
            <div className="mt-2 space-y-2">
              {CURIA_POSTS.filter((post) => canDraft(state, post)).map((post) => {
                const odds = errandOdds(state, post, content);
                const forecast = odds.logrado >= 0.6 ? t.pronostico.alto : odds.malogrado >= 0.25 ? t.pronostico.bajo : t.pronostico.medio;
                return (
                  <ChoiceCard key={post} name="constitucion-redactor" value={post} checked={redactor === post} onSelect={() => setRedactor(post)} title={seatName(post)} aside={forecast}>
                    {curiaPostLabels[post]}
                  </ChoiceCard>
                );
              })}
            </div>
          </fieldset>
          {gate === 'SIN_TIEMPO' && (
            <p role="status" className="mt-3 text-sm font-semibold text-[#8a5a12]">
              {t.bloqueos.SIN_TIEMPO}
            </p>
          )}
          <div className="mt-3">
            <Button block type="submit" disabled={!materia || !alcance || !redactor || gate !== null || busy}>
              {t.iniciar}
            </Button>
          </div>
        </form>
      )}
    </Dossier>
  );
}
