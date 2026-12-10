import type { GameContent } from '../types/content';
import type { CuriaPost, DraftQuality, EnactedLaw, GameState, LawDraft, LawScope, LawState, LawSubject } from '../types';
import { assertGoverning, blocksLeft, scaleEffect, spendBlocks } from './deskCore';
import { applyEffects } from './effects';
import { errandOdds, meetingBlock } from './governance';
import { lawsOf } from './laws';
import { createRng } from './rng';

/** Constituciones apostólicas: el Papa legisla y las reglas cambian para siempre. */

const withLaws = (state: GameState, leyes: LawState): GameState => ({ ...state, leyes });
const round = (value: number): number => Math.round(value * 100) / 100;

export type ConstitutionBlock = 'FUERA_DE_TIEMPO' | 'EN_CURSO' | 'LIMITE' | 'ESPACIADO' | 'SIN_TIEMPO';

/** Por qué el Papa no puede iniciar ahora una constitución, si es el caso. */
export function constitutionBlock(state: GameState, content: GameContent): ConstitutionBlock | null {
  if (state.world.act !== 'ACT_3_PONTIFICATE' || !state.pontificate || state.pontificate.fin) return 'FUERA_DE_TIEMPO';
  const rules = content.constitutions;
  const laws = lawsOf(state);
  if (laws.proyecto) return 'EN_CURSO';
  if (laws.promulgadas.length >= rules.maximo) return 'LIMITE';
  if (quartersToWait(state, content) > 0) return 'ESPACIADO';
  return blocksLeft(state) < 1 ? 'SIN_TIEMPO' : null;
}

/** Trimestres que faltan para poder legislar de nuevo tras la última promulgación. */
export function quartersToWait(state: GameState, content: GameContent): number {
  const last = lawsOf(state).promulgadas.reduce((max, law) => Math.max(max, law.turno), -Infinity);
  return Math.max(0, last + content.constitutions.espaciado - state.world.turn);
}

/** Materias sobre las que todavía no se ha legislado. */
export function openSubjects(state: GameState, content: GameContent): LawSubject[] {
  const done = lawsOf(state).promulgadas.map((law) => law.materia);
  return (Object.keys(content.constitutions.materias) as LawSubject[]).filter((id) => !done.includes(id));
}

/** `true` si ese prefecto puede encargarse de la redacción. */
export function canDraft(state: GameState, post: CuriaPost): boolean {
  const block = meetingBlock(state, post);
  return block !== 'VACANTE' && block !== 'DE_ENCARGO';
}

/** Encarga a un prefecto la redacción de una constitución. */
export function beginConstitution(state: GameState, materia: LawSubject, alcance: LawScope, redactor: CuriaPost, content: GameContent): GameState {
  assertGoverning(state);
  if (constitutionBlock(state, content)) throw new Error('Ahora no puedes iniciar una constitución apostólica.');
  if (!openSubjects(state, content).includes(materia)) throw new Error('Ya has legislado sobre esa materia.');
  if (!canDraft(state, redactor)) throw new Error('Ese prefecto no puede redactarla ahora.');
  const spent = spendBlocks(state);
  const proyecto: LawDraft = {
    materia,
    alcance,
    redactor,
    fase: 'REDACCION',
    vence: state.world.turn + content.constitutions.plazo[alcance],
    calidad: null,
    consultada: false,
  };
  return withLaws(spent, { ...lawsOf(spent), proyecto });
}

function draftReady(state: GameState): LawDraft {
  const draft = lawsOf(state).proyecto;
  if (!draft || draft.fase !== 'TEXTO' || !draft.calidad) throw new Error('No hay ningún texto sobre la mesa.');
  return draft;
}

/** Envía el texto a consulta de los cardenales: tarda un trimestre, suaviza la ley y desarma parte de la resistencia. */
export function consultConstitution(state: GameState, content: GameContent): GameState {
  assertGoverning(state);
  const draft = draftReady(state);
  if (draft.consultada) throw new Error('Ya la has sometido a consulta.');
  const spent = applyEffects(spendBlocks(state), [content.constitutions.consulta.efecto]);
  return withLaws(spent, { ...lawsOf(spent), proyecto: { ...draft, fase: 'CONSULTA', vence: state.world.turn + 1, consultada: true } });
}

/** Fuerza con que entraría en vigor el texto que hay sobre la mesa. */
export function draftForce(draft: LawDraft, content: GameContent): number {
  const rules = content.constitutions;
  const quality = rules.calidad[draft.calidad ?? 'AGUADO'];
  return round(rules.fuerza[draft.alcance] * quality * (draft.consultada ? rules.consulta.factor : 1));
}

/** Trimestres de resistencia que provocaría el texto que hay sobre la mesa. */
export function draftResistance(draft: LawDraft, content: GameContent): number {
  const rules = content.constitutions;
  return Math.max(0, rules.resistencia.trimestres[draft.alcance] + (draft.consultada ? rules.consulta.resistencia : 0));
}

/** Promulga la constitución: las reglas cambian desde hoy. */
export function promulgate(state: GameState, content: GameContent): GameState {
  assertGoverning(state);
  const draft = draftReady(state);
  const rules = content.constitutions;
  const law: EnactedLaw = {
    materia: draft.materia,
    alcance: draft.alcance,
    turno: state.world.turn,
    fuerza: draftForce(draft, content),
    resistencia: draftResistance(draft, content),
  };
  const spent = spendBlocks(state);
  const applied = applyEffects(spent, [scaleEffect(rules.materias[draft.materia].alPromulgar, rules.fuerza[draft.alcance])]);
  const laws = lawsOf(applied);
  return {
    ...withLaws(applied, { proyecto: null, promulgadas: [...laws.promulgadas, law] }),
    chronicle: [...applied.chronicle, { act: applied.world.act, turn: applied.world.turn, texto: content.chronicle.constitucion[draft.materia] }],
  };
}

/** Archiva el proyecto sin promulgarlo. */
export function shelveConstitution(state: GameState, content: GameContent): GameState {
  assertGoverning(state);
  const laws = lawsOf(state);
  if (!laws.proyecto) throw new Error('No hay ningún proyecto que archivar.');
  return withLaws(applyEffects(state, [content.constitutions.archivar]), { ...laws, proyecto: null });
}

function deliver(state: GameState, draft: LawDraft, rng: () => number, content: GameContent): GameState {
  const odds = errandOdds(state, draft.redactor, content);
  const roll = rng();
  const calidad: DraftQuality = roll < odds.logrado ? 'SOLIDO' : roll > 1 - odds.malogrado ? 'FILTRADO' : 'AGUADO';
  const next = calidad === 'FILTRADO' ? applyEffects(state, [content.constitutions.filtracion]) : state;
  return withLaws(next, { ...lawsOf(next), proyecto: { ...draft, fase: 'TEXTO', calidad } });
}

/**
 * Cierre del trimestre: el redactor entrega, vuelve la consulta y las leyes
 * recién promulgadas encuentran resistencia; con poca autoridad, pierden fuerza.
 */
export function settleConstitution(after: GameState, content: GameContent): GameState {
  if (after.world.act !== 'ACT_3_PONTIFICATE' || !after.leyes) return after;
  const rules = content.constitutions;
  const turn = after.world.turn;
  const rng = createRng(after.rngSeed, 17000 + turn);
  let state = after;

  const draft = lawsOf(state).proyecto;
  if (draft && draft.fase !== 'TEXTO' && draft.vence <= turn) {
    state = draft.fase === 'REDACCION' ? deliver(state, draft, rng, content) : withLaws(state, { ...lawsOf(state), proyecto: { ...draft, fase: 'TEXTO' } });
  }

  const resisted = lawsOf(state).promulgadas.filter((law) => law.resistencia > 0 && law.turno < turn);
  if (resisted.length > 0) {
    const authority = (state.world.metrics.credibilidadMoral + state.world.metrics.cohesionCurial) / 2;
    const weak = authority < rules.resistencia.umbralAutoridad;
    state = applyEffects(state, resisted.map(() => rules.resistencia.efecto));
    const laws = lawsOf(state);
    state = withLaws(state, {
      ...laws,
      promulgadas: laws.promulgadas.map((law) =>
        resisted.includes(law)
          ? { ...law, resistencia: law.resistencia - 1, fuerza: weak ? round(law.fuerza * rules.resistencia.desgaste) : law.fuerza }
          : law,
      ),
    });
  }
  return state;
}
