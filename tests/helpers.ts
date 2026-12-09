import { content } from '../src/data';
import { acceptElection, beginPontificate } from '../src/engine/rules/accession';
import { createDraft, seatPlayer } from '../src/engine/rules/character';
import { castBallots, openConclave, retireToSantaMarta } from '../src/engine/rules/conclave';
import { performNightAction } from '../src/engine/rules/night';
import { deliverSpeech } from '../src/engine/rules/speech';
import { createInitialState } from '../src/engine/state/createInitialState';
import { PLAYER_CANDIDATE, type GameState } from '../src/engine/types';

/** Cardenal diplomático ya dentro de la Sixtina, antes del primer escrutinio. */
export function conclaveState(seed = 11): GameState {
  const start = createInitialState(content, seed);
  const seated = seatPlayer(
    { ...start, conclave: { ...start.conclave, stage: 'CREATION' } },
    {
      ...createDraft(content.creation),
      nombreSecular: 'Tomás Aranda Villar',
      origenRegional: 'CCEE_EUROPA',
      lenguaMaterna: 'es',
      trasfondo: 'DIPLOMAT',
      idiomasElegidos: ['en', 'fr'],
    },
    content,
  );
  const spoken = deliverSpeech(
    seated,
    { pasajes: { diagnostico: 'division', rumbo: 'consolidar', retrato: 'silencio' }, idioma: 'it', duracion: 'MEDIDO' },
    content,
  );
  return openConclave(spoken, content);
}

/** Papa recién elegido, en el umbral del Acto II. Con `pacts`, arrastra dos deudas. */
export function popeState(seed = 11, pacts = false): GameState {
  let state = conclaveState(seed);
  if (pacts) {
    state = retireToSantaMarta(castBallots(state, 'olmedo', content), content);
    state = performNightAction(state, { accion: 'PACTO', cardinalId: 'bellucci', candidato: null }, content);
    state = performNightAction(state, { accion: 'PACTO', cardinalId: 'villalba', candidato: null }, content);
    state = { ...state, conclave: { ...state.conclave, stage: 'SCRUTINY' } };
  }
  const intenciones = Object.fromEntries(
    state.world.collegeOfCardinals.map((c) => [c.id, PLAYER_CANDIDATE]),
  );
  const elected = castBallots({ ...state, conclave: { ...state.conclave, intenciones } }, 'olmedo', content);
  const accepted = acceptElection(
    elected,
    { nombreId: 'pablo', nombrePropio: '', lemaId: 'ut-unum-sint', residencia: 'SANTA_MARTA', bendicionId: 'silencio', escudo: { particion: 'pleno', esmaltes: ['azur', 'plata'], mueble: 'cruz', metal: 'oro', cruz: 'doble', timbre: 'MITRA' }, signos: [] },
    content,
  );
  return beginPontificate(accepted);
}

import { closeWeek, openDesk } from '../src/engine/rules/desk';
import { beginActThree } from '../src/engine/rules/pontificate';

/** Papa al comienzo del Acto III, con los cien días ya cumplidos. */
export function pontiffState(seed = 11, age?: number): GameState {
  let state = openDesk(popeState(seed), content);
  if (age !== undefined) state = { ...state, player: { ...state.player!, edadInicial: age } };
  while (!state.hundredDays!.cerrado) state = closeWeek(state, content);
  return beginActThree(state, content);
}
