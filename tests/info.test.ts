import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { osservatoreTexts } from '../src/data/texts';
import { closeWeek, openDesk } from '../src/engine/rules/desk';
import { attendRegion } from '../src/engine/rules/deskWorld';
import { setBudgetLine } from '../src/engine/rules/economy';
import { dispatchFor, dispatchesLeft, infoOf, openDispatch } from '../src/engine/rules/info';
import { closeQuarter, startTrip } from '../src/engine/rules/pontificate';
import { createSave, validateSaveGame } from '../src/engine/save';
import { PRESS_HEADLINES, PRESS_NOTES, type GameState } from '../src/engine/types';
import { pontiffState, popeState } from './helpers';

const desk = (): GameState => openDesk(popeState(11, false), content);

describe("L'Osservatore Romano", () => {
  it('sale una edición al cerrar cada semana, numerada', () => {
    const first = closeWeek(desk(), content);
    const second = closeWeek(first, content);
    expect(infoOf(first).edicion?.numero).toBe(1);
    expect(infoOf(second).edicion?.numero).toBe(2);
    expect(validateSaveGame(createSave(1, second)).ok).toBe(true);
  });

  it('todo lo que publica tiene texto, y lo que calla no se imprime', () => {
    for (const key of [...PRESS_HEADLINES, ...PRESS_NOTES]) expect(osservatoreTexts.titulares[key].length).toBeGreaterThan(10);
    const edition = infoOf(closeWeek(desk(), content)).edicion!;
    for (const line of [edition.titular, ...edition.secundarios, ...edition.notas]) {
      expect(osservatoreTexts.titulares[line.clave]).not.toBe('');
    }
  });

  it('una caída de credibilidad se publica como eufemismo y se anota como silencio', () => {
    const start = closeWeek(desk(), content);
    const fallen = {
      ...start,
      world: { ...start.world, metrics: { ...start.world.metrics, credibilidadMoral: start.world.metrics.credibilidadMoral - 20 } },
    };
    const edition = infoOf(closeWeek(fallen, content)).edicion!;
    const printed = [edition.titular, ...edition.secundarios].map((l) => l.clave);
    expect(printed).toContain('CREDIBILIDAD_BAJA');
    expect(edition.silencios.map((l) => l.clave)).toContain('CREDIBILIDAD_CAE');
    expect(edition.editorial).toBe('SERENIDAD');
  });

  it('los recortes no salen en el diario', () => {
    const lean = setBudgetLine(desk(), 'CARIDAD', 'AUSTERO', content);
    const edition = infoOf(closeWeek(lean, content)).edicion!;
    expect(edition.silencios.map((l) => l.clave)).toContain('RECORTES');
  });

  it('un viaje apostólico abre la edición del trimestre', () => {
    const travelled = startTrip(pontiffState(), 'SECAM_AFRICA', content);
    const home = { ...travelled, pontificate: { ...travelled.pontificate!, viaje: null } };
    const edition = infoOf(closeQuarter(home, content)).edicion!;
    expect(edition.titular).toEqual({ clave: 'VIAJE', region: 'SECAM_AFRICA' });
  });
});

describe('despachos de las nunciaturas', () => {
  it('el presupuesto de nunciaturas decide cuántos se descifran', () => {
    expect(dispatchesLeft(desk(), content)).toBe(3);
    expect(dispatchesLeft(setBudgetLine(desk(), 'NUNCIATURAS', 'AUSTERO', content), content)).toBe(1);
    expect(dispatchesLeft(setBudgetLine(desk(), 'NUNCIATURAS', 'GENEROSO', content), content)).toBe(5);
  });

  it('no se pueden descifrar más de los que da el cupo, y el cupo vuelve cada periodo', () => {
    let state = setBudgetLine(desk(), 'NUNCIATURAS', 'AUSTERO', content);
    state = openDispatch(state, 'FABC_ASIA', content);
    expect(() => openDispatch(state, 'OCEANIA', content)).toThrow();
    expect(dispatchesLeft(closeWeek(state, content), content)).toBe(1);
  });

  it('actuar con el despacho leído mueve más la región', () => {
    const action = content.regionActions[0]!;
    const blind = attendRegion(desk(), 'SECAM_AFRICA', action.id, content);
    const informed = attendRegion(openDispatch(desk(), 'SECAM_AFRICA', content), 'SECAM_AFRICA', action.id, content);
    const moved = (s: GameState): number => {
      const before = desk().world.regions.SECAM_AFRICA;
      const after = s.world.regions.SECAM_AFRICA;
      return (
        Math.abs(after.vitalidadVocacional - before.vitalidadVocacional) +
        Math.abs(after.tensionDoctrinal - before.tensionDoctrinal) +
        Math.abs(after.libertadReligiosa - before.libertadReligiosa)
      );
    };
    expect(moved(informed)).toBeGreaterThanOrEqual(moved(blind));
  });

  it('el despacho avisa de lo que hará el presupuesto y recoge lo que el diario calló', () => {
    const lean = setBudgetLine(desk(), 'MISIONES', 'AUSTERO', content);
    const dispatch = dispatchFor(openDispatch(lean, 'SECAM_AFRICA', content), 'SECAM_AFRICA', content);
    expect(dispatch.pronostico).toContainEqual({ indicador: 'vitalidadVocacional', signo: -1 });
    expect(dispatch.seguridad).toBeGreaterThanOrEqual(0);
    expect(dispatch.seguridad).toBeLessThanOrEqual(100);
  });
});
