import { mkdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { closeWeek, openDesk, resolveDossier } from '../src/engine/rules/desk';
import { attendRegion } from '../src/engine/rules/deskWorld';
import { economyOf, propertyBlock, reserves, sellProperty, setBudgetLine, setPortfolio } from '../src/engine/rules/economy';
import {
  actOnFraternity,
  answerMeeting,
  conveneMeeting,
  correctCardinal,
  fraternityBlock,
  govOf,
  meetingBlock,
} from '../src/engine/rules/governance';
import { dispatchFor, dispatchesLeft, openDispatch } from '../src/engine/rules/info';
import { beginActThree, closeQuarter, resolveMatter, restInQuarter } from '../src/engine/rules/pontificate';
import { createSave, serializeSave, validateSaveGame } from '../src/engine/save';
import {
  BUDGET_LINES,
  CURIA_POSTS,
  METRIC_IDS,
  REGION_IDS,
  type BudgetLevel,
  type Correction,
  type FraternityStep,
  type GameState,
  type Portfolio,
} from '../src/engine/types';
import { popeState } from './helpers';

/**
 * Partidas completas jugadas por un autómata, con todas las capas a la vez:
 * hacienda, prensa, despachos y gobierno. Comprueba que nada se rompe y deja
 * un informe de equilibrio en /tmp/habemus-campaign.txt.
 */

interface Strategy {
  nombre: string;
  presupuesto: BudgetLevel;
  cartera: Portfolio;
  correccion: Correction;
  fraternidad: FraternityStep[];
  /** Si es `false`, el Papa solo cierra periodos. */
  gobierna: boolean;
  /** Vende patrimonio y recorta la Curia cuando las reservas bajan de aquí. */
  alarma: number;
}

const STRATEGIES: Strategy[] = [
  { nombre: 'ausente', presupuesto: 'ORDINARIO', cartera: 'PRUDENTE', correccion: 'TOLERAR', fraternidad: [], gobierna: false, alarma: 0 },
  { nombre: 'equilibrado', presupuesto: 'ORDINARIO', cartera: 'ETICA', correccion: 'PRIVADA', fraternidad: ['ADVERTENCIA', 'VISITA', 'DIALOGO'], gobierna: true, alarma: 110 },
  { nombre: 'firme-austero', presupuesto: 'AUSTERO', cartera: 'PRUDENTE', correccion: 'PUBLICA', fraternidad: ['ADVERTENCIA', 'COMISARIADO', 'EXCOMUNION'], gobierna: true, alarma: 0 },
  { nombre: 'generoso', presupuesto: 'GENEROSO', cartera: 'AGRESIVA', correccion: 'PRIVADA', fraternidad: ['VISITA', 'DIALOGO'], gobierna: true, alarma: 60 },
];

const attempt = (state: GameState, move: (s: GameState) => GameState): GameState => {
  try {
    return move(state);
  } catch {
    return state;
  }
};

function setUp(state: GameState, strategy: Strategy): GameState {
  let next = state;
  for (const line of BUDGET_LINES) next = setBudgetLine(next, line, strategy.presupuesto, content);
  return attempt(next, (s) => setPortfolio(s, strategy.cartera, content));
}

/** Lo que hace el autómata en cualquier periodo, sea semana o trimestre. */
function govern(state: GameState, strategy: Strategy): GameState {
  let next = state;
  if (govOf(next).discolo) next = attempt(next, (s) => correctCardinal(s, strategy.correccion, content));
  const step = strategy.fraternidad.find((id) => fraternityBlock(next, id, content) === null);
  if (step) next = attempt(next, (s) => actOnFraternity(s, step, content));

  const post = CURIA_POSTS[next.world.turn % CURIA_POSTS.length]!;
  if (meetingBlock(next, post) === null) {
    next = conveneMeeting(next, post, content);
    next = answerMeeting(next, next.world.turn % 5 === 0 ? 'DESOIR' : 'ACEPTAR', content);
  }

  if (strategy.alarma > 0 && reserves(next, content) < strategy.alarma) {
    next = attempt(next, (s) => setBudgetLine(s, 'ESTRUCTURA', 'AUSTERO', content));
    const sellable = content.economy.inmuebles.find(
      (p) => economyOf(next, content).inmuebles.includes(p.id) && !p.alVender && propertyBlock(next, p, false, content) === null,
    );
    if (sellable) next = attempt(next, (s) => sellProperty(s, sellable.id, content));
  }
  return next;
}

function playWeek(state: GameState, strategy: Strategy): GameState {
  let next = strategy.gobierna ? govern(state, strategy) : state;
  if (strategy.gobierna) {
    const region = REGION_IDS[next.world.turn % REGION_IDS.length]!;
    if (dispatchesLeft(next, content) > 0) next = openDispatch(next, region, content);
    const advice = dispatchFor(next, region, content).consejo ?? content.regionActions[0]!.id;
    next = attempt(next, (s) => attendRegion(s, region, advice, content));
    for (const pending of [...next.hundredDays!.bandeja]) {
      const dossier = content.dossiers.find((d) => d.id === pending.id);
      const option = dossier?.opciones[next.world.turn % (dossier?.opciones.length ?? 1)];
      if (option) next = attempt(next, (s) => resolveDossier(s, pending.id, option.id, content));
    }
  }
  return closeWeek(next, content);
}

function actQuarter(state: GameState, strategy: Strategy): GameState {
  let next = govern(state, strategy);
  {
    const matter = content.matters.find((m) => m.id === next.pontificate?.asunto?.plantilla);
    const option = matter?.opciones[next.world.turn % (matter?.opciones.length ?? 1)];
    if (option) next = attempt(next, (s) => resolveMatter(s, option.id, content));
    if ((next.player?.saludFisica ?? 100) < 45) next = attempt(next, (s) => restInQuarter(s, content));
  }
  return next;
}

function inBounds(state: GameState): void {
  for (const id of METRIC_IDS) {
    expect(state.world.metrics[id]).toBeGreaterThanOrEqual(0);
    expect(state.world.metrics[id]).toBeLessThanOrEqual(100);
  }
  for (const region of REGION_IDS) {
    for (const value of Object.values(state.world.regions[region])) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }
  }
}

const brief = (state: GameState): string =>
  METRIC_IDS.map((id) => `${id.slice(0, 5)} ${String(state.world.metrics[id]).padStart(3)}`).join(' | ');

describe('campañas completas con todas las capas', () => {
  const report: string[] = [];

  for (const strategy of STRATEGIES) {
    for (const seed of [11, 23, 47]) {
      it(`${strategy.nombre}, semilla ${seed}: llega al final sin romperse`, () => {
        let state = setUp(openDesk(popeState(seed, false), content), strategy);
        let wayward = 0;
        const count = (s: GameState): void => {
          if (govOf(s).discolo) wayward += 1;
        };

        while (!state.hundredDays!.cerrado) {
          state = playWeek(state, strategy);
          inBounds(state);
          count(state);
        }
        expect(validateSaveGame(createSave(1, state)).ok).toBe(true);
        const afterHundred = brief(state);

        state = setUp(beginActThree(state, content), strategy);
        const track: string[] = [];
        let quarters = 0;
        let brokeAt: number | null = null;
        const drift = { acciones: 0, cierres: 0 };
        const cred = (s: GameState): number => s.world.metrics.credibilidadMoral;
        while (!state.pontificate!.fin && quarters < 80) {
          const before = cred(state);
          const acted = strategy.gobierna ? actQuarter(state, strategy) : state;
          drift.acciones += cred(acted) - before;
          state = closeQuarter(acted, content);
          drift.cierres += cred(state) - cred(acted);
          quarters += 1;
          inBounds(state);
          count(state);
          if (brokeAt === null && state.world.metrics.finanzasObolo === 0) brokeAt = quarters;
          if (quarters % 8 === 0) track.push(`  año ${quarters / 4}: ${brief(state)} | reservas ${reserves(state, content)}`);
        }
        expect(state.pontificate!.fin).not.toBeNull();
        expect(validateSaveGame(createSave(1, state)).ok).toBe(true);
        expect(state.info?.edicion?.numero).toBeGreaterThan(10);

        report.push(
          `${strategy.nombre} (semilla ${seed})`,
          `  tras los cien días: ${afterHundred}`,
          ...track,
          `  final: ${state.pontificate!.fin} tras ${quarters} trimestres | ${brief(state)}`,
          `  quiebra en trimestre: ${brokeAt ?? 'nunca'} | fraternidad: ${govOf(state).fraternidad?.desenlace ?? 'abierta'} | díscolos: ${wayward} | inmuebles: ${economyOf(state, content).inmuebles.length}`,
          `  credibilidad en el Acto III: ${drift.acciones} por decisiones, ${drift.cierres} en los cierres`,
          '',
        );
      });
    }
  }

  it('deja el informe de equilibrio y dos partidas de muestra', () => {
    mkdirSync('/tmp/habemus', { recursive: true });
    writeFileSync('/tmp/habemus/campaign.txt', report.join('\n'));

    // Partidas con un díscolo esperando respuesta, para probar la interfaz.
    const hostile = (state: GameState): GameState => ({
      ...state,
      gobierno: { ...govOf(state), discolo: { cardinalId: 'keller-brandt', motivo: 'POLEMIZA' } },
    });
    const desk = hostile(openDesk(popeState(11, false), content));
    let pontiff = openDesk(popeState(11, false), content);
    while (!pontiff.hundredDays!.cerrado) pontiff = closeWeek(pontiff, content);
    pontiff = hostile(closeQuarter(beginActThree(pontiff, content), content));
    pontiff = {
      ...pontiff,
      gobierno: {
        ...govOf(pontiff),
        fraternidad: { rebeldia: 55, victimismo: 0, pasos: [], actuado: false, desenlace: null },
      },
    };
    writeFileSync('/tmp/habemus/acto2-discolo.json', serializeSave(createSave(1, desk)));
    writeFileSync('/tmp/habemus/acto3-gobierno.json', serializeSave(createSave(1, pontiff)));
    expect(report.length).toBeGreaterThan(0);
  });
});
