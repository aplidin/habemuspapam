import type { AssemblyDef, AssemblyPhaseDef, Effect, GameContent, GameState } from '../types';
import { scaleEffect } from './deskCore';
import { applyEffects } from './effects';
import { pontOf, spendQuarterBlocks } from './pontificate';

/** Sínodos y concilio ecuménico: cuatro fases, un paso por trimestre. Reglas puras. */

/** Asambleas que aún pueden convocarse. */
export function availableAssemblies(state: GameState, content: GameContent): AssemblyDef[] {
  const done = new Set(state.pontificate?.asambleasCelebradas ?? []);
  return content.assemblies.temas.filter((theme) => !done.has(theme.id));
}

/** Fase que toca decidir en la asamblea en curso; `null` si no hay ninguna. */
export function currentPhase(state: GameState, content: GameContent): AssemblyPhaseDef | null {
  const assembly = state.pontificate?.asamblea;
  return assembly ? (content.assemblies.fases[assembly.fase] ?? null) : null;
}

/** Convoca un sínodo o el concilio. Cuenta como el paso de este trimestre. */
export function convokeAssembly(state: GameState, id: string, content: GameContent): GameState {
  const pont = pontOf(state);
  const def = availableAssemblies(state, content).find((theme) => theme.id === id);
  if (pont.asamblea) throw new Error('Ya hay una asamblea en marcha.');
  if (!def) throw new Error('Esa asamblea no puede convocarse.');
  const applied = applyEffects(spendQuarterBlocks(state, def.bloques), [{ saludFisica: -def.salud }]);
  return {
    ...applied,
    pontificate: { ...pontOf(applied), asamblea: { id, fase: 0, audacia: 0, avanzado: true } },
    chronicle: [
      ...applied.chronicle,
      {
        act: applied.world.act,
        turn: applied.world.turn,
        texto: content.chronicle.convocatoria.replace('{titulo}', def.titulo),
      },
    ],
  };
}

/** Fruto de la clausura según el tema y la audacia acumulada. */
function closingEffects(def: AssemblyDef, audacity: number, content: GameContent): Effect[] {
  const rules = content.assemblies;
  const reach = Math.max(0.3, def.escala * (1 + rules.porAudacia * audacity));
  const cost =
    audacity > 0
      ? scaleEffect(rules.audaz, audacity * def.escala)
      : scaleEffect(rules.cauto, -audacity * def.escala);
  return [scaleEffect(def.efecto, reach), cost];
}

/**
 * Decide la fase en curso. Solo cabe un paso por trimestre; tras la cuarta
 * fase la asamblea se clausura y da su fruto.
 */
export function advanceAssembly(state: GameState, optionId: string, content: GameContent): GameState {
  const pont = pontOf(state);
  const assembly = pont.asamblea;
  const def = content.assemblies.temas.find((theme) => theme.id === assembly?.id);
  const phase = currentPhase(state, content);
  const option = phase?.opciones.find((o) => o.id === optionId);
  if (!assembly || !def || !phase || !option) throw new Error('No hay ninguna fase que decidir.');
  if (assembly.avanzado) throw new Error('La asamblea ya ha dado un paso este trimestre.');

  let next = applyEffects(spendQuarterBlocks(state, def.bloques), [
    option.efecto,
    { saludFisica: -def.salud },
  ]);
  const audacity = assembly.audacia + option.audacia;
  const finished = assembly.fase + 1 >= content.assemblies.fases.length;
  if (!finished) {
    return {
      ...next,
      pontificate: {
        ...pontOf(next),
        asamblea: { ...assembly, fase: assembly.fase + 1, audacia: audacity, avanzado: true },
      },
    };
  }

  next = applyEffects(next, closingEffects(def, audacity, content));
  let council = pontOf(next).concilio;
  if (def.concilio) {
    const rules = content.assemblies.concilio;
    council = next.world.metrics.comunionEclesial >= rules.umbralComunion ? 'FECUNDO' : 'DIVIDIDO';
    next = applyEffects(next, [council === 'FECUNDO' ? rules.fecundo : rules.dividido]);
  }
  const current = pontOf(next);
  return {
    ...next,
    pontificate: {
      ...current,
      asamblea: null,
      asambleasCelebradas: [...current.asambleasCelebradas, def.id],
      concilio: council,
    },
    chronicle: [
      ...next.chronicle,
      {
        act: next.world.act,
        turn: next.world.turn,
        texto: content.chronicle.clausura.replace('{titulo}', def.titulo),
      },
    ],
  };
}
