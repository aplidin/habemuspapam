import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { leaderDossiers } from '../src/data/phone';
import { ringPhone } from '../src/engine/rules/cheats';
import { closeWeek, openDesk } from '../src/engine/rules/desk';
import { answerCall, callBlock, dealOdds, phoneOf, placeCall, settlePhone, troubledCountries } from '../src/engine/rules/phone';
import { createSave, migrateSave, validateSaveGame } from '../src/engine/save';
import type { GameState, RegionId } from '../src/engine/types';
import { popeState } from './helpers';

const start = (): GameState => openDesk(popeState(11, false), content);
const withFreedom = (state: GameState, region: RegionId, value: number): GameState => ({
  ...state,
  world: { ...state.world, regions: { ...state.world.regions, [region]: { ...state.world.regions[region], libertadReligiosa: value } } },
});
const freedom = (state: GameState, region: RegionId): number => state.world.regions[region].libertadReligiosa;

describe('teléfono blanco', () => {
  it('cada país tiene mandatario con ficha y región válida', () => {
    for (const country of content.phone.paises) {
      expect(leaderDossiers[country.id]?.nombre).toBeTruthy();
      expect(start().world.regions[country.region]).toBeDefined();
    }
  });

  it('la agenda solo lista los frentes abiertos, el más grave primero', () => {
    const calm = content.phone.paises.reduce((s, p) => withFreedom(s, p.region, 90), start());
    const quiet = { ...calm, telefono: { ...phoneOf(calm, content), trato: Object.fromEntries(content.phone.paises.map((p) => [p.id, 70])) } };
    expect(troubledCountries(quiet, content)).toHaveLength(0);
    const hot = withFreedom(quiet, 'OCEANIA', 20);
    expect(troubledCountries(hot, content)[0]?.id).toBe('australia');
  });

  it('una llamada gasta un bloque y no deja hacer otra en el periodo', () => {
    const state = start();
    const called = placeCall(state, 'francia', 'GESTO', content);
    expect(called.hundredDays?.bloques).toBe((state.hundredDays?.bloques ?? 0) - 1);
    expect(callBlock(called, content)).toBe('YA_LLAMASTE');
    expect(() => placeCall(called, 'irak', 'GESTO', content)).toThrow();
    expect(callBlock(closeWeek(called, content), content)).not.toBe('YA_LLAMASTE');
  });

  it('la firmeza da credibilidad y enfría el trato; con un hostil hay represalia', () => {
    const state = start();
    const firm = placeCall(state, 'nicaragua', 'FIRMEZA', content);
    expect(firm.world.metrics.credibilidadMoral).toBeGreaterThan(state.world.metrics.credibilidadMoral);
    expect(phoneOf(firm, content).trato.nicaragua).toBeLessThan(phoneOf(state, content).trato.nicaragua ?? 0);
    expect(freedom(firm, 'CELAM_LATAM')).toBeLessThan(freedom(state, 'CELAM_LATAM'));
    expect(phoneOf(firm, content).registro.at(-1)?.resultado).toBe('FIRME_REPRESALIA');
    const respected = placeCall(state, 'irak', 'FIRMEZA', content);
    expect(freedom(respected, 'MENA_ORIENTE_MEDIO')).toBeGreaterThanOrEqual(freedom(state, 'MENA_ORIENTE_MEDIO'));
  });

  it('el gesto mejora el trato y con él las probabilidades de acuerdo', () => {
    const state = start();
    const warm = placeCall(state, 'china', 'GESTO', content);
    expect(dealOdds(warm, 'china', content)).toBeGreaterThan(dealOdds(state, 'china', content));
  });

  it('negociar acaba en acuerdo con compromiso o en fracaso, nunca en otra cosa', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 30; seed += 1) {
      const state = openDesk(popeState(seed, false), content);
      const after = placeCall(state, 'irak', 'NEGOCIAR', content);
      const result = phoneOf(after, content).registro.at(-1)?.resultado ?? '';
      seen.add(result);
      if (result === 'ACUERDO') {
        expect(phoneOf(after, content).compromisos).toHaveLength(1);
        expect(freedom(after, 'MENA_ORIENTE_MEDIO')).toBeGreaterThan(freedom(state, 'MENA_ORIENTE_MEDIO'));
        expect(after.world.metrics.credibilidadMoral).toBeLessThan(state.world.metrics.credibilidadMoral);
      } else {
        expect(result).toBe('SIN_ACUERDO');
        expect(phoneOf(after, content).compromisos).toHaveLength(0);
      }
    }
    expect(seen).toEqual(new Set(['ACUERDO', 'SIN_ACUERDO']));
  });

  it('un compromiso vence: el mandatario cumple o incumple y desaparece de la lista', () => {
    const state = start();
    const pact = { ...state, telefono: { ...phoneOf(state, content), compromisos: [{ pais: 'irak', vence: state.world.turn + 1 }] } };
    const after = closeWeek(pact, content);
    expect(phoneOf(after, content).compromisos).toHaveLength(0);
    expect(['CUMPLE', 'INCUMPLE']).toContain(phoneOf(after, content).registro.at(-1)?.resultado);
  });

  it('descolgar no gasta tiempo y apaga el timbre; ignorar la llamada se paga', () => {
    const ringing = ringPhone(start(), content);
    const caller = phoneOf(ringing, content).entrante;
    expect(caller).not.toBeNull();
    const answered = answerCall(ringing, 'GESTO', content);
    expect(answered.hundredDays?.bloques).toBe(ringing.hundredDays?.bloques);
    expect(phoneOf(answered, content).entrante).toBeNull();
    const ignored = settlePhone(ringing, ringing, content);
    expect(phoneOf(ignored, content).registro.some((r) => r.resultado === 'IGNORADA')).toBe(true);
    expect(ignored.world.metrics.credibilidadMoral).toBeLessThan(ringing.world.metrics.credibilidadMoral);
    expect(() => answerCall(start(), 'GESTO', content)).toThrow();
  });

  it('solo suena por algo grave y nunca dos veces seguidas el mismo país', () => {
    const calm = content.phone.paises.reduce((s, p) => withFreedom(s, p.region, 80), start());
    for (let i = 0; i < 6; i += 1) expect(phoneOf(settlePhone(calm, { ...calm, rngSeed: i }, content), content).entrante).toBeNull();
    const grave = withFreedom(calm, 'OCEANIA', 10);
    const callers = new Set<string | null>();
    for (let i = 0; i < 40; i += 1) callers.add(phoneOf(settlePhone(grave, { ...grave, rngSeed: i }, content), content).entrante);
    expect(callers).toEqual(new Set([null, 'australia']));
    const repeat = { ...grave, telefono: { ...phoneOf(grave, content), ultimoEntrante: 'australia' } };
    for (let i = 0; i < 20; i += 1) expect(phoneOf(settlePhone(repeat, { ...repeat, rngSeed: i }, content), content).entrante).toBeNull();
  });

  it('la partida con teléfono se guarda y una versión 15 se migra', () => {
    const state = placeCall(ringPhone(start(), content), 'francia', 'FIRMEZA', content);
    expect(validateSaveGame(createSave(1, state)).ok).toBe(true);
    const old = JSON.parse(JSON.stringify(createSave(1, start())));
    old.schemaVersion = 15;
    delete old.state.telefono;
    const result = validateSaveGame(migrateSave(old));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.state.telefono).toBeNull();
  });
});
