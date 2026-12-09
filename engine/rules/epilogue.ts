import {
  BLOCS,
  REGION_IDS,
  type Bloc,
  type CauseVerdict,
  type ChronicleLine,
  type EpilogueState,
  type GameContent,
  type GameState,
  type RegionId,
  type SuccessionLine,
} from '../types';
import { clamp } from './deskCore';
import { pontOf, popeAge, quarterOf } from './pontificate';

/** Final del pontificado y juicio de la historia. Reglas puras. */

/** ¿Puede el Papa renunciar en libertad? Hace falta paz interior suficiente. */
export function canResign(state: GameState, content: GameContent): boolean {
  const pont = state.pontificate;
  return (
    state.world.act === 'ACT_3_PONTIFICATE' &&
    !!pont &&
    !pont.fin &&
    !pont.viaje &&
    (state.player?.pazInterior ?? 0) >= content.epilogue.renunciaPazMinima
  );
}

/** Declaratio: el Papa renuncia al ministerio petrino. */
export function resign(state: GameState, content: GameContent): GameState {
  const pont = pontOf(state);
  if (!canResign(state, content)) {
    throw new Error('Una renuncia solo es válida si se hace en plena libertad interior.');
  }
  return {
    ...state,
    pontificate: { ...pont, fin: 'RENUNCIA', bloques: 0, asamblea: null },
    chronicle: [
      ...state.chronicle,
      {
        act: state.world.act,
        turn: state.world.turn,
        texto: content.chronicle.renuncia.replace('{edad}', String(popeAge(state))),
      },
    ],
  };
}

/** Peso de cada bloque en el cónclave que elegirá al sucesor. */
export function nextConclaveStrength(state: GameState, content: GameContent): Record<Bloc, number> {
  const rules = content.epilogue;
  const years = quarterOf(state.world.turn).anio;
  const strength = Object.fromEntries(BLOCS.map((b) => [b, 0])) as Record<Bloc, number>;
  // Los líderes heredados envejecen: a los 80 dejan de votar y su séquito se dispersa.
  const loyalty = Math.max(0.15, 1 - years * rules.desgasteSeguidores);
  for (const cardinal of state.world.collegeOfCardinals) {
    const votes = cardinal.edad + years < rules.edadElector ? 1 : 0;
    strength[cardinal.bloque] += votes + cardinal.votosArrastrados * loyalty;
  }
  for (const created of state.pontificate?.creados ?? []) {
    strength[created.bloque] += rules.votosPorCreado;
  }
  return strength;
}

function bestAndWorstRegion(state: GameState): { best: RegionId; worst: RegionId } {
  const score = (id: RegionId) => {
    const r = state.world.regions[id];
    return r.vitalidadVocacional + r.libertadReligiosa - r.tensionDoctrinal;
  };
  const ranked = [...REGION_IDS].sort((a, b) => score(b) - score(a) || a.localeCompare(b));
  const best = ranked[0];
  const worst = ranked[ranked.length - 1];
  if (!best || !worst) throw new Error('No hay regiones');
  return { best, worst };
}

/** Coherencia moral oculta del pontificado: decide si se abre causa de canonización. */
export function moralCoherence(state: GameState, content: GameContent): number {
  const rules = content.epilogue.causa;
  const { player, pontificate: pont, hundredDays } = state;
  const illicit = state.world.collegeOfCardinals.reduce(
    (sum, c) => sum + c.pactumDebt.filter((d) => d.ilicita).length,
    0,
  );
  return (
    rules.base +
    (player?.pazInterior ?? 0) * rules.porPaz +
    state.world.metrics.credibilidadMoral * rules.porCredibilidad +
    (pont?.autoridad ?? 0) * rules.porAutoridad +
    illicit * rules.porPactoIlicito +
    (hundredDays?.deudasHonradas ?? 0) * rules.porDeudaHonrada +
    (pont?.fin === 'RENUNCIA' ? rules.porRenuncia : 0)
  );
}

/** Compone el epílogo: sucesor, crónica a veinticinco años y causa de canonización. */
export function buildEpilogue(state: GameState, content: GameContent): EpilogueState {
  const pont = state.pontificate;
  if (!pont?.fin || !state.player) throw new Error('El pontificado aún no ha terminado.');
  const rules = content.epilogue;
  const { metrics } = state.world;

  // Cónclave siguiente.
  const strength = nextConclaveStrength(state, content);
  const total = BLOCS.reduce((sum, bloc) => sum + strength[bloc], 0) || 1;
  const reparto = Object.fromEntries(
    BLOCS.map((bloc) => [bloc, Math.round((strength[bloc] / total) * 100)]),
  ) as Record<Bloc, number>;
  const winner = [...BLOCS].sort((a, b) => strength[b] - strength[a] || a.localeCompare(b))[0];
  if (!winner) throw new Error('No hay bloques');

  const years = quarterOf(state.world.turn).anio;
  const own = pont.creados.filter((c) => c.bloque === winner);
  const heirs = state.world.collegeOfCardinals
    .filter((c) => c.bloque === winner && c.edad + years < rules.edadElector)
    .sort((a, b) => b.votosArrastrados - a.votosArrastrados || a.id.localeCompare(b.id));
  const ownHeir = own[own.length - 1];
  const inherited = heirs[0];
  // Un Colegio renovado elige a uno de los nuevos; si no, a un veterano del bloque.
  const propio = !!ownHeir && (own.length * rules.votosPorCreado >= strength[winner] / 2 || !inherited);
  const nombre = propio && ownHeir ? ownHeir.nombre : (inherited?.nombre ?? ownHeir?.nombre ?? '');

  const members = state.world.collegeOfCardinals.filter((c) => c.bloque === winner);
  const affinity = members.length
    ? members.reduce((sum, c) => sum + c.afinidadJugador, 0) / members.length
    : 0;
  const lean = affinity + (propio ? rules.umbralContinuidad : 0);
  const linea: SuccessionLine =
    lean >= rules.umbralContinuidad ? 'CONTINUIDAD' : lean <= -rules.umbralContinuidad ? 'RUPTURA' : 'TRANSICION';

  // Crónica.
  const cronica: ChronicleLine[] = [];
  const say = (clave: string, ref: string | null = null) => cronica.push({ clave, ref });
  const level = (value: number) => (value >= rules.umbralAlto ? 'ALTA' : value <= rules.umbralBajo ? 'BAJA' : 'MEDIA');

  say(pont.fin === 'RENUNCIA' ? 'FIN_RENUNCIA' : 'FIN_MUERTE', String(years));
  say(`COMUNION_${level(metrics.comunionEclesial)}`);
  say(`CREDIBILIDAD_${level(metrics.credibilidadMoral)}`);
  if (level(metrics.finanzasObolo) !== 'MEDIA') say(`FINANZAS_${level(metrics.finanzasObolo)}`);
  const { best, worst } = bestAndWorstRegion(state);
  say('REGION_FLORECE', best);
  if (worst !== best) say('REGION_SE_APAGA', worst);

  const letter = state.hundredDays?.enciclica;
  const theme = content.encyclical.temas.find((t) => t.id === letter?.tema);
  if (letter?.publicada && theme) say('ENCICLICA', theme.titulo);
  const outcome = content.crisis.desenlaces.find((o) => o.id === state.hundredDays?.crisis?.desenlace);
  if (outcome) say(`CRISIS_${outcome.id.toUpperCase()}`);
  const synods = pont.asambleasCelebradas.filter(
    (id) => !content.assemblies.temas.find((t) => t.id === id)?.concilio,
  ).length;
  if (synods === 1) say('SINODO');
  else if (synods > 1) say('SINODOS', String(synods));
  if (pont.concilio) say(`CONCILIO_${pont.concilio}`);
  if (pont.viajes.length >= 4) say('VIAJERO', String(pont.viajes.length));
  if (pont.regente) say('REGENCIA');
  if (pont.autoridad >= content.pontificate.fragilidad.umbral) say('FRAGILIDAD');
  say(`SUCESOR_${linea}`, nombre);

  // Causa de canonización.
  const coherence = clamp(moralCoherence(state, content), 0, 100);
  const causa: CauseVerdict =
    coherence >= rules.causa.abierta ? 'ABIERTA' : coherence >= rules.causa.espera ? 'EN_ESPERA' : 'NINGUNA';

  return { sucesor: { nombre, bloque: winner, linea, propio }, reparto, cronica, causa };
}

/** Pasa la página: del final del pontificado a la crónica de la historia. */
export function openEpilogue(state: GameState, content: GameContent): GameState {
  if (state.epilogo) return state;
  return {
    ...state,
    world: { ...state.world, act: 'EPILOGUE' },
    epilogo: buildEpilogue(state, content),
  };
}
