import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { glossary } from '../src/data/glossary';
import * as texts from '../src/data/texts';
import {
  ATTRIBUTE_KEYS,
  buildPlayer,
  createDraft,
  inspectDraft,
  seatPlayer,
} from '../src/engine/rules/character';
import { deliverSpeech, estimateSupport, evaluateSpeech } from '../src/engine/rules/speech';
import { createSave, migrateSave, parseSaveText, serializeSave, validateSaveGame } from '../src/engine/save';
import { createInitialState } from '../src/engine/state/createInitialState';
import {
  BACKGROUNDS,
  BLOCS,
  REGION_IDS,
  SAVE_SCHEMA_VERSION,
  type CardinalDraft,
  type GameState,
  type SpeechChoices,
} from '../src/engine/types';

const { creation, speech } = content;

const draft = (changes: Partial<CardinalDraft> = {}): CardinalDraft => ({
  ...createDraft(creation),
  nombreSecular: 'Tomás Aranda Villar',
  ...changes,
});

const atCreation = (): GameState => {
  const state = createInitialState(content, 1);
  return { ...state, conclave: { ...state.conclave, stage: 'CREATION' } };
};

const choices = (changes: Partial<SpeechChoices> = {}): SpeechChoices => ({
  pasajes: { diagnostico: 'periferias', rumbo: 'reformar-curia', retrato: 'silencio' },
  idioma: 'es',
  duracion: 'MEDIDO',
  ...changes,
});

describe('contenido de la Fase 1', () => {
  it('define los cuatro trasfondos con 20 puntos de base cada uno', () => {
    expect(creation.trasfondos.map((b) => b.id).sort()).toEqual([...BACKGROUNDS].sort());
    for (const background of creation.trasfondos) {
      const total = ATTRIBUTE_KEYS.reduce((sum, key) => sum + background.atributos[key], 0);
      expect(total).toBe(20);
    }
  });

  it('da lengua materna a las siete regiones', () => {
    expect(creation.origenes.map((o) => o.region).sort()).toEqual([...REGION_IDS].sort());
    expect(creation.origenes.every((o) => o.lenguasMaternas.length > 0)).toBe(true);
  });

  it('no ofrece ningún pasaje que agrade a todos los bloques por igual', () => {
    for (const section of speech.secciones) {
      const ids = section.opciones.map((o) => o.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    const strong = speech.secciones
      .flatMap((s) => s.opciones)
      .filter((o) => Object.values(o.bloques).some((v) => v >= 6));
    expect(strong.every((o) => Object.values(o.bloques).some((v) => v < 0))).toBe(true);
  });

  it('solo enlaza términos que existen en el glosario', () => {
    const known = new Set(glossary.map((g) => g.id));
    const referenced = [...JSON.stringify(texts).matchAll(/\[\[([a-z0-9-]+)/g)].map((m) => m[1]);
    expect(referenced.length).toBeGreaterThan(5);
    expect(referenced.filter((id) => !known.has(id!))).toEqual([]);
  });
});

describe('creación del cardenal', () => {
  it('acepta un borrador correcto y rechaza los incorrectos', () => {
    expect(inspectDraft(draft(), creation)).toEqual([]);
    expect(inspectDraft(draft({ nombreSecular: ' ' }), creation)).toContain('NOMBRE');
    expect(inspectDraft(draft({ edad: 50 }), creation)).toContain('EDAD');
    expect(inspectDraft(draft({ lenguaMaterna: 'pl' }), creation)).toContain('LENGUA_MATERNA');
    expect(inspectDraft(draft({ idiomasElegidos: ['it', 'fr'] }), creation)).toContain('IDIOMAS');
    expect(
      inspectDraft(draft({ puntos: { pastoral: 3, gobierno: 3, diplomacia: 0, doctrina: 0 } }), creation),
    ).toContain('PUNTOS');
    // Pastor de periferia parte de 8 en pastoral: tres puntos más superan el máximo.
    expect(
      inspectDraft(draft({ puntos: { pastoral: 3, gobierno: 0, diplomacia: 0, doctrina: 0 } }), creation),
    ).toContain('PUNTOS');
  });

  it('construye el perfil con atributos, lenguas y salud según la edad', () => {
    const young = buildPlayer(draft({ edad: 64, idiomasElegidos: ['it'] }), creation);
    const old = buildPlayer(draft({ edad: 78 }), creation);
    expect(young.idiomas).toEqual(['es', 'it']);
    expect(young.atributos.pastoral).toBe(8);
    expect(young.saludFisica).toBeGreaterThan(old.saludFisica);
    expect(young.ambicionPercibida).toBeGreaterThan(old.ambicionPercibida);
    expect(young.nombrePontificio).toBeNull();
  });

  it('sienta al cardenal y calcula afinidades por región, lengua y trayectoria', () => {
    const state = seatPlayer(atCreation(), draft(), content);
    expect(state.conclave.stage).toBe('CONGREGATIONS');
    expect(state.player?.nombreSecular).toBe('Tomás Aranda Villar');
    expect(state.chronicle.at(-1)?.texto).toContain('Tomás Aranda Villar');

    const byId = new Map(state.world.collegeOfCardinals.map((c) => [c.id, c.afinidadJugador]));
    // Latinoamericano, hispanohablante y del bloque sinodal frente a un curial sin lengua común.
    expect(byId.get('batista')).toBeGreaterThan(byId.get('morel')!);
    expect(byId.get('morel')).toBeLessThan(0);
    expect(validateSaveGame(createSave(1, state)).ok).toBe(true);
  });

  it('no permite crear al cardenal fuera de su momento', () => {
    expect(() => seatPlayer(createInitialState(content, 1), draft(), content)).toThrow();
  });
});

describe('discurso', () => {
  const seated = () => seatPlayer(atCreation(), draft({ idiomasElegidos: ['it'] }), content);

  it('acerca a unos bloques y aleja a otros', () => {
    const { report } = evaluateSpeech(seated(), choices({ idioma: 'it' }), speech);
    expect(report.reaccionBloques.SINODAL).toBeGreaterThan(0);
    expect(report.reaccionBloques.SUR_GLOBAL).toBeGreaterThan(0);
    expect(report.reaccionBloques.CURIAL).toBeLessThan(0);
    for (const bloc of BLOCS) expect(Number.isInteger(report.reaccionBloques[bloc])).toBe(true);
  });

  it('pierde fuerza ante quien escucha por el intérprete', () => {
    const state = seated();
    const inItalian = evaluateSpeech(state, choices({ idioma: 'it' }), speech).report;
    const inSpanish = evaluateSpeech(state, choices({ idioma: 'es' }), speech).report;
    // Okonkwo habla italiano, no español.
    const delta = (r: typeof inItalian) => r.reaccionCardenales.find((c) => c.id === 'okonkwo')!;
    expect(delta(inItalian).entendio).toBe(true);
    expect(delta(inSpanish).entendio).toBe(false);
    expect(delta(inItalian).delta).toBeGreaterThan(delta(inSpanish).delta);
  });

  it('castiga el autorretrato y el exceso de tiempo con ambición percibida', () => {
    const state = seated();
    const humble = evaluateSpeech(state, choices(), speech).report;
    const campaign = evaluateSpeech(
      state,
      choices({ pasajes: { diagnostico: 'periferias', rumbo: 'mision', retrato: 'pastor' }, duracion: 'EXTENSO' }),
      speech,
    ).report;
    expect(humble.ambicionDelta).toBeLessThan(0);
    expect(campaign.ambicionDelta).toBeGreaterThanOrEqual(15);
  });

  it('cobra en paz interior decir lo que no se cree', () => {
    const state = seated();
    const sincere = evaluateSpeech(state, choices(), speech).report;
    const tailored = evaluateSpeech(
      state,
      choices({ pasajes: { diagnostico: 'fe-apagada', rumbo: 'claridad', retrato: 'maestro' } }),
      speech,
    ).report;
    expect(sincere.pazDelta).toBeGreaterThan(0);
    expect(tailored.pazDelta).toBeLessThan(0);
  });

  it('rechaza discursos incompletos o en una lengua que el orador no habla', () => {
    const state = seated();
    expect(() => evaluateSpeech(state, choices({ pasajes: { diagnostico: 'periferias' } }), speech)).toThrow();
    expect(() => evaluateSpeech(state, choices({ idioma: 'pl' }), speech)).toThrow();
  });

  it('abre las vísperas, guarda el informe y sobrevive al guardado', () => {
    const before = seated();
    const after = deliverSpeech(before, choices(), content);
    expect(after.conclave.stage).toBe('EVE');
    expect(after.conclave.discurso?.reaccionCardenales).toHaveLength(18);
    expect(estimateSupport(after.world.collegeOfCardinals)).toBeGreaterThan(
      estimateSupport(before.world.collegeOfCardinals),
    );
    // El estado de entrada no se muta.
    expect(before.conclave.stage).toBe('CONGREGATIONS');

    const save = createSave(2, after);
    const result = parseSaveText(serializeSave(save));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual(save);
    expect(() => deliverSpeech(after, choices(), content)).toThrow();
  });
});

describe('migración de partidas', () => {
  const legacy = () => {
    const save = JSON.parse(JSON.stringify(createSave(1, createInitialState(content, 5))));
    save.schemaVersion = 1;
    delete save.state.conclave;
    return save;
  };

  it('lleva una partida de la Fase 0 al modelo actual', () => {
    const migrated = migrateSave(legacy()) as { schemaVersion: number; state: GameState };
    expect(migrated.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    expect(migrated.state.conclave).toEqual(createInitialState(content, 5).conclave);
  });

  it('acepta partidas antiguas guardadas o importadas', () => {
    const old = legacy();
    expect(validateSaveGame(old).ok).toBe(true);
    const file = JSON.stringify({ format: 'habemus-papam.save', schemaVersion: 1, exportedAt: old.createdAt, save: old });
    const result = parseSaveText(file);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.state.conclave.stage).toBe('BRIEFING');
    // La original no se toca.
    expect(old.schemaVersion).toBe(1);
  });
});
