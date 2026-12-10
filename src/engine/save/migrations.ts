import { SAVE_SCHEMA_VERSION } from '../types';

type Bag = Record<string, unknown>;

const isBag = (value: unknown): value is Bag =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Pasos de migración: el índice N convierte una partida de la versión N a la N+1.
 * Nunca se edita un paso ya publicado; los cambios de modelo añaden otro.
 */
const STEPS: Record<number, (save: Bag) => void> = {
  // v1 → v2: el Acto I gana etapas previas al encierro.
  1: (save) => {
    if (isBag(save.state) && save.state.conclave === undefined) {
      save.state.conclave = { stage: 'BRIEFING', discurso: null };
    }
  },
  // v2 → v3: el Cónclave lleva cuenta de intenciones, escrutinios y noches.
  2: (save) => {
    if (!isBag(save.state) || !isBag(save.state.conclave)) return;
    const defaults: Bag = {
      intenciones: {},
      comprometidos: [],
      conocidos: [],
      escrutinios: [],
      noche: { acciones: 0, eventos: [] },
      cambios: 0,
      elegido: null,
      asumido: false,
    };
    for (const [key, value] of Object.entries(defaults)) {
      if (save.state.conclave[key] === undefined) save.state.conclave[key] = value;
    }
  },
  // v3 → v4: llega el Escritorio Pontificio y los prefectos tienen rodaje.
  3: (save) => {
    if (!isBag(save.state)) return;
    if (save.state.hundredDays === undefined) save.state.hundredDays = null;
    const world = save.state.world;
    if (!isBag(world) || !isBag(world.curiaAppointments)) return;
    for (const seat of Object.values(world.curiaAppointments)) {
      if (isBag(seat) && seat.rodaje === undefined) seat.rodaje = 0;
    }
  },
  // v4 → v5: el escritorio gana mapa, audiencias, encíclica y crisis.
  4: (save) => {
    if (!isBag(save.state) || !isBag(save.state.hundredDays)) return;
    const defaults: Bag = {
      regionesAtendidas: [],
      audiencia: null,
      audienciasVistas: [],
      cardenalesRecibidos: [],
      enciclica: { tema: null, redaccion: null, alcance: null, progreso: 0, publicada: false },
      crisis: null,
    };
    for (const [key, value] of Object.entries(defaults)) {
      if (save.state.hundredDays[key] === undefined) save.state.hundredDays[key] = value;
    }
  },
  // v5 → v6: llega el Acto III.
  5: (save) => {
    if (isBag(save.state) && save.state.pontificate === undefined) save.state.pontificate = null;
  },
  // v6 → v7: sínodos, concilio y epílogo.
  6: (save) => {
    if (!isBag(save.state)) return;
    if (save.state.epilogo === undefined) save.state.epilogo = null;
    const pont = save.state.pontificate;
    if (!isBag(pont)) return;
    if (pont.asamblea === undefined) pont.asamblea = null;
    if (pont.asambleasCelebradas === undefined) pont.asambleasCelebradas = [];
    if (pont.concilio === undefined) pont.concilio = null;
  },
  // v7 → v8: el Papa tiene escudo.
  7: (save) => {
    if (!isBag(save.state) || !isBag(save.state.player)) return;
    if (save.state.player.escudo === undefined) save.state.player.escudo = null;
  },
  // v8 → v9: los signos del primer saludo.
  8: (save) => {
    if (!isBag(save.state) || !isBag(save.state.player)) return;
    if (!Array.isArray(save.state.player.signos)) save.state.player.signos = [];
  },
  // v9 → v10: la hacienda.
  9: (save) => {
    if (isBag(save.state) && save.state.economy === undefined) save.state.economy = null;
  },
  // v10 → v11: prensa y despachos.
  10: (save) => {
    if (isBag(save.state) && save.state.info === undefined) save.state.info = null;
  },
  // v11 → v12: claridad doctrinal y gobierno de las personas.
  11: (save) => {
    if (!isBag(save.state)) return;
    if (save.state.gobierno === undefined) save.state.gobierno = null;
    const bags = [
      isBag(save.state.world) ? save.state.world.metrics : null,
      isBag(save.state.hundredDays) ? save.state.hundredDays.inicio : null,
      isBag(save.state.pontificate) ? save.state.pontificate.inicio : null,
    ];
    for (const metrics of bags) {
      if (isBag(metrics) && typeof metrics.claridadDoctrinal !== 'number') metrics.claridadDoctrinal = 50;
    }
  },
  // v12 → v13: las propuestas repetidas rinden menos.
  12: (save) => {
    if (!isBag(save.state) || !isBag(save.state.gobierno)) return;
    if (!isBag(save.state.gobierno.aceptadas)) save.state.gobierno.aceptadas = {};
  },
  // v13 → v14: la Casa Pontificia.
  13: (save) => {
    if (isBag(save.state) && save.state.casa === undefined) save.state.casa = null;
  },
  // v14 → v15: saneamiento de la hacienda, crédito e historial de cuentas.
  14: (save) => {
    if (!isBag(save.state) || !isBag(save.state.economy)) return;
    const eco = save.state.economy;
    if (!Array.isArray(eco.reformas)) eco.reformas = [];
    if (typeof eco.reformado !== 'boolean') eco.reformado = false;
    if (typeof eco.deuda !== 'number') eco.deuda = 0;
    if (typeof eco.financiado !== 'boolean') eco.financiado = false;
    if (typeof eco.pensionesSaneadas !== 'boolean') eco.pensionesSaneadas = false;
    if (!Array.isArray(eco.historial)) eco.historial = [];
  },
  // v15 → v16: el teléfono blanco.
  15: (save) => {
    if (isBag(save.state) && save.state.telefono === undefined) save.state.telefono = null;
  },
  // v16 → v17: memoria de cuándo despachó cada prefecto.
  16: (save) => {
    if (isBag(save.state) && isBag(save.state.gobierno) && !isBag(save.state.gobierno.vistos)) save.state.gobierno.vistos = {};
  },
  // v17 → v18: encargos de los prefectos.
  17: (save) => {
    if (!isBag(save.state) || !isBag(save.state.gobierno)) return;
    const gov = save.state.gobierno;
    if (!Array.isArray(gov.encargos)) gov.encargos = [];
    if (!Array.isArray(gov.informes)) gov.informes = [];
    if (!Array.isArray(gov.recientes)) gov.recientes = [];
  },
  // v18 → v19: constituciones apostólicas.
  18: (save) => {
    if (isBag(save.state) && save.state.leyes === undefined) save.state.leyes = null;
  },
};

/**
 * Devuelve una copia de la partida llevada a la versión actual del modelo.
 * Lo que no parezca una partida se devuelve tal cual, para que lo rechace
 * la validación.
 */
export function migrateSave(raw: unknown): unknown {
  if (!isBag(raw) || typeof raw.schemaVersion !== 'number') return raw;
  if (!Number.isInteger(raw.schemaVersion) || raw.schemaVersion < 1) return raw;
  if (raw.schemaVersion >= SAVE_SCHEMA_VERSION) return raw;

  const save = structuredClone(raw);
  for (let version = raw.schemaVersion; version < SAVE_SCHEMA_VERSION; version += 1) {
    STEPS[version]?.(save);
    save.schemaVersion = version + 1;
  }
  return save;
}
