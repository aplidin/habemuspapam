import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import {
  beginConstitution,
  constitutionBlock,
  consultConstitution,
  draftForce,
  openSubjects,
  promulgate,
  quartersToWait,
  settleConstitution,
  shelveConstitution,
} from '../src/engine/rules/constitution';
import { openDesk } from '../src/engine/rules/desk';
import { ledgerFor } from '../src/engine/rules/economy';
import { errandOdds, isBiased } from '../src/engine/rules/governance';
import { inboxOf } from '../src/engine/rules/inbox';
import { lawForce, lawsOf } from '../src/engine/rules/laws';
import { closeQuarter } from '../src/engine/rules/pontificate';
import { createSave, migrateSave, validateSaveGame } from '../src/engine/save';
import type { EnactedLaw, GameState, LawDraft } from '../src/engine/types';
import { pontiffState, popeState } from './helpers';

const pope = (seed = 11): GameState => pontiffState(seed);
const seat = (state: GameState, competencia: number, lealtad: number): GameState => ({
  ...state,
  world: {
    ...state.world,
    curiaAppointments: { ...state.world.curiaAppointments, ECONOMIA: { ...state.world.curiaAppointments.ECONOMIA, competencia, lealtad } },
  },
});
const withDraft = (state: GameState, draft: Partial<LawDraft>): GameState => ({
  ...state,
  leyes: {
    ...lawsOf(state),
    proyecto: { materia: 'HACIENDA', alcance: 'FONDO', redactor: 'ECONOMIA', fase: 'TEXTO', vence: state.world.turn, calidad: 'SOLIDO', consultada: false, ...draft },
  },
});
const withLaw = (state: GameState, law: Partial<EnactedLaw>): GameState => ({
  ...state,
  leyes: { proyecto: null, promulgadas: [{ materia: 'HACIENDA', alcance: 'FONDO', turno: state.world.turn, fuerza: 1, resistencia: 0, ...law }] },
});

describe('constituciones apostólicas', () => {
  it('solo se preparan durante el pontificado', () => {
    expect(constitutionBlock(openDesk(popeState(11, false), content), content)).toBe('FUERA_DE_TIEMPO');
    expect(constitutionBlock(pope(), content)).toBeNull();
  });

  it('encargar la redacción gasta un bloque y fija la entrega según el alcance', () => {
    const state = pope();
    const short = beginConstitution(state, 'CURIA', 'PRUDENTE', 'SECRETARIO_DE_ESTADO', content);
    const long = beginConstitution(state, 'CURIA', 'FONDO', 'SECRETARIO_DE_ESTADO', content);
    expect(short.pontificate?.bloques).toBe((state.pontificate?.bloques ?? 0) - 1);
    expect(lawsOf(short).proyecto?.vence).toBe(state.world.turn + 1);
    expect(lawsOf(long).proyecto?.vence).toBe(state.world.turn + 2);
    expect(constitutionBlock(short, content)).toBe('EN_CURSO');
    expect(() => beginConstitution(short, 'HACIENDA', 'FONDO', 'ECONOMIA', content)).toThrow();
  });

  it('el redactor entrega a su plazo y el texto llega al correo', () => {
    const started = beginConstitution(pope(), 'HACIENDA', 'PRUDENTE', 'ECONOMIA', content);
    const next = closeQuarter(started, content);
    const draft = lawsOf(next).proyecto;
    expect(draft?.fase).toBe('TEXTO');
    expect(draft?.calidad).not.toBeNull();
    expect(inboxOf(next, content).some((m) => m.tipo === 'CONSTITUCION')).toBe(true);
  });

  it('un buen redactor entrega textos sólidos; uno malo, filtrados', () => {
    const tally = (competencia: number, lealtad: number) => {
      const count: Record<string, number> = { SOLIDO: 0, AGUADO: 0, FILTRADO: 0 };
      for (let seed = 1; seed <= 50; seed += 1) {
        const state = withDraft(seat(pope(11), competencia, lealtad), { fase: 'REDACCION', calidad: null, vence: 0 });
        const quality = lawsOf(settleConstitution({ ...state, rngSeed: seed }, content)).proyecto?.calidad ?? '';
        count[quality] = (count[quality] ?? 0) + 1;
      }
      return count;
    };
    const good = tally(95, 95);
    const bad = tally(10, 10);
    expect(good.SOLIDO).toBeGreaterThan(35);
    expect(bad.FILTRADO).toBeGreaterThan(good.FILTRADO ?? 0);
    expect(bad.FILTRADO).toBeGreaterThan(12);
  });

  it('la consulta tarda un trimestre, suaviza la ley y quita resistencia', () => {
    const ready = withDraft(pope(), {});
    const direct = promulgate(ready, content);
    const consulted = consultConstitution(ready, content);
    expect(lawsOf(consulted).proyecto?.fase).toBe('CONSULTA');
    expect(() => promulgate(consulted, content)).toThrow();
    const back = closeQuarter(consulted, content);
    expect(lawsOf(back).proyecto?.fase).toBe('TEXTO');
    const soft = promulgate(back, content);
    expect(lawsOf(soft).promulgadas[0]?.fuerza).toBeLessThan(lawsOf(direct).promulgadas[0]?.fuerza ?? 0);
    expect(lawsOf(soft).promulgadas[0]?.resistencia).toBeLessThan(lawsOf(direct).promulgadas[0]?.resistencia ?? 0);
    expect(() => consultConstitution(back, content)).toThrow();
  });

  it('promulgar aplica el coste, deja crónica y cambia las reglas', () => {
    const ready = withDraft(pope(), {});
    const done = promulgate(ready, content);
    expect(done.world.metrics.credibilidadMoral).toBeGreaterThan(ready.world.metrics.credibilidadMoral);
    expect(done.world.metrics.cohesionCurial).toBeLessThan(ready.world.metrics.cohesionCurial);
    expect(done.chronicle.at(-1)?.texto).toContain('Rationem Reddere');
    expect(lawForce(done, 'HACIENDA')).toBe(1);
    expect(lawForce(done, 'CURIA')).toBe(0);
    expect(openSubjects(done, content)).toEqual(['CURIA']);
  });

  it('una reforma prudente o un texto aguado rigen con menos fuerza', () => {
    const base = pope();
    const full = draftForce(lawsOf(withDraft(base, {})).proyecto as LawDraft, content);
    expect(draftForce(lawsOf(withDraft(base, { alcance: 'PRUDENTE' })).proyecto as LawDraft, content)).toBeLessThan(full);
    expect(draftForce(lawsOf(withDraft(base, { calidad: 'AGUADO' })).proyecto as LawDraft, content)).toBeLessThan(full);
  });

  it('la de hacienda abarata la estructura y ata la cartera', () => {
    const base = pope();
    const line = (state: GameState, clave: string, side: 'ingresos' | 'gastos') => ledgerFor(state, content)[side].find((l) => l.clave === clave)?.importe ?? 0;
    const law = withLaw(base, {});
    expect(line(law, 'ESTRUCTURA', 'gastos')).toBeLessThan(line(base, 'ESTRUCTURA', 'gastos'));
    expect(line(law, 'CARTERA', 'ingresos')).toBeLessThanOrEqual(line(base, 'CARTERA', 'ingresos'));
    const half = withLaw(base, { fuerza: 0.5 });
    expect(line(half, 'ESTRUCTURA', 'gastos')).toBeGreaterThan(line(law, 'ESTRUCTURA', 'gastos'));
  });

  it('la de la Curia mejora los encargos y tolera menos feudos', () => {
    const base = seat(pope(), 50, 40);
    const law = withLaw(base, { materia: 'CURIA' });
    expect(errandOdds(law, 'ECONOMIA', content).logrado).toBeGreaterThan(errandOdds(base, 'ECONOMIA', content).logrado);
    expect(errandOdds(law, 'ECONOMIA', content).malogrado).toBeLessThanOrEqual(errandOdds(base, 'ECONOMIA', content).malogrado);
    expect(isBiased(base, 'ECONOMIA', content)).toBe(true);
    expect(isBiased(law, 'ECONOMIA', content)).toBe(false);
  });

  it('la resistencia dura lo que toca y, con poca autoridad, desgasta la ley', () => {
    const weak = (state: GameState): GameState => ({ ...state, world: { ...state.world, metrics: { ...state.world.metrics, credibilidadMoral: 10, cohesionCurial: 10 } } });
    const strong = (state: GameState): GameState => ({ ...state, world: { ...state.world, metrics: { ...state.world.metrics, credibilidadMoral: 80, cohesionCurial: 80 } } });
    const law = withLaw(pope(), { resistencia: 2, turno: 0 });
    const held = settleConstitution(strong(law), content);
    expect(lawsOf(held).promulgadas[0]).toMatchObject({ resistencia: 1, fuerza: 1 });
    expect(held.world.metrics.cohesionCurial).toBeLessThan(80);
    const worn = settleConstitution(weak(law), content);
    expect(lawsOf(worn).promulgadas[0]?.fuerza).toBeLessThan(1);
    const done = settleConstitution(settleConstitution(strong(law), content), content);
    expect(lawsOf(done).promulgadas[0]?.resistencia).toBe(0);
    expect(settleConstitution(done, content)).toBe(done);
  });

  it('caben dos, espaciadas, y nunca dos veces la misma materia', () => {
    const first = promulgate(withDraft(pope(), {}), content);
    expect(constitutionBlock(first, content)).toBe('ESPACIADO');
    expect(quartersToWait(first, content)).toBe(content.constitutions.espaciado);
    const later = { ...first, world: { ...first.world, turn: first.world.turn + content.constitutions.espaciado } };
    expect(constitutionBlock(later, content)).toBeNull();
    expect(() => beginConstitution(later, 'HACIENDA', 'FONDO', 'ECONOMIA', content)).toThrow();
    const second = promulgate(withDraft(later, { materia: 'CURIA' }), content);
    const muchLater = { ...second, world: { ...second.world, turn: second.world.turn + 40 } };
    expect(constitutionBlock(muchLater, content)).toBe('LIMITE');
  });

  it('archivar cuesta credibilidad y deja libre el cuaderno', () => {
    const ready = withDraft(pope(), {});
    const shelved = shelveConstitution(ready, content);
    expect(lawsOf(shelved).proyecto).toBeNull();
    expect(shelved.world.metrics.credibilidadMoral).toBeLessThan(ready.world.metrics.credibilidadMoral);
  });

  it('se guarda, y una partida de la versión 18 se migra', () => {
    const state = promulgate(withDraft(pope(), {}), content);
    expect(validateSaveGame(createSave(1, withDraft(state, { materia: 'CURIA' }))).ok).toBe(true);
    const old = JSON.parse(JSON.stringify(createSave(1, pope())));
    old.schemaVersion = 18;
    delete old.state.leyes;
    const result = validateSaveGame(migrateSave(old));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.state.leyes).toBeNull();
  });
});
