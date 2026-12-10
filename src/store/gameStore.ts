import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { content } from '@data/index';
import {
  adoptIntoSlot,
  createSave,
  deleteSave as removeSave,
  downloadSave,
  idbStateStorage,
  listSlots,
  readSave,
  requestPersistentStorage,
  summarize,
  writeSave,
} from '@engine/save';
import { createInitialState } from '@engine/state/createInitialState';
import { acceptElection as resolveAccession, assumeElected, beginPontificate as startPontificate } from '@engine/rules/accession';
import { advanceAssembly, convokeAssembly } from '@engine/rules/assembly';
import { seatPlayer } from '@engine/rules/character';
import { godMode } from '@engine/rules/cheats';
import { answerCall, placeCall } from '@engine/rules/phone';
import { useDev } from './devStore';
import { actOnFraternity, answerMeeting, correctCardinal, fileReport } from '@engine/rules/governance';
import { receivePrefect } from '@engine/rules/prefects';
import { beginConstitution, consultConstitution, promulgate, shelveConstitution } from '@engine/rules/constitution';
import type { LawScope, LawSubject } from '@engine/types';
import {
  confess,
  donate,
  medicalCheckup,
  setGuard,
  setPopemobile,
  spiritualRetreat,
  toggleAdvisor,
} from '@engine/rules/household';
import { openDispatch } from '@engine/rules/info';
import type { Advisor, Confession, GuardLevel, PhoneStance, Popemobile, Reform } from '@engine/types';
import type { Correction, FraternityStep, MeetingAnswer } from '@engine/types';
import {
  borrow,
  buyProperty,
  fundPensions,
  repay,
  sellProperty,
  setBudgetLine,
  setPortfolio,
  toggleReform,
} from '@engine/rules/economy';
import type { BudgetLevel, BudgetLine, Portfolio } from '@engine/types';
import { openEpilogue, resign } from '@engine/rules/epilogue';
import { castBallots, dawn, openConclave, retireToSantaMarta } from '@engine/rules/conclave';
import {
  appointPrefect,
  closeWeek,
  confirmPrefect,
  openDesk,
  pray,
  resolveDossier,
  rest,
  settleDebt,
} from '@engine/rules/desk';
import {
  attendRegion,
  decideEncyclical,
  publishEncyclical,
  receiveAudience,
  receiveCardinal,
  takeCrisisAction,
  workOnEncyclical,
  type EncyclicalDecision,
} from '@engine/rules/deskWorld';
import { performNightAction, type NightRequest } from '@engine/rules/night';
import {
  answerPress,
  beginActThree,
  closeQuarter,
  holdConsistory,
  prayInQuarter,
  resolveMatter,
  restInQuarter,
  startTrip,
} from '@engine/rules/pontificate';
import { deliverSpeech as resolveSpeech } from '@engine/rules/speech';
import type {
  AccessionChoices,
  CardinalDraft,
  CuriaPost,
  DebtVerdict,
  GameState,
  RegionId,
  SaveGame,
  SlotId,
  SlotSummaries,
  SpeechChoices,
} from '@engine/types';

export type View = 'TITLE' | 'GAME';

interface GameStore {
  /* --- Persistido en IndexedDB mediante el middleware --- */
  lastPlayedSlot: SlotId | null;

  /* --- Sesión en memoria --- */
  view: View;
  activeSave: SaveGame | null;
  slots: SlotSummaries;
  damagedSlots: SlotId[];
  slotsLoaded: boolean;
  error: string | null;

  /* --- Acciones --- */
  refreshSlots: () => Promise<void>;
  startNewGame: (slot: SlotId) => Promise<void>;
  continueGame: (slot: SlotId) => Promise<void>;
  deleteSlot: (slot: SlotId) => Promise<void>;
  exportSlot: (slot: SlotId) => Promise<void>;
  importIntoSlot: (save: SaveGame, slot: SlotId) => Promise<void>;
  /** Aplica un cambio de estado de juego a la partida activa (sin guardar). */
  updateGame: (recipe: (state: GameState) => GameState) => void;
  /** Aplica un cambio y lo guarda: cada paso narrativo queda a salvo. */
  commit: (recipe: (state: GameState) => GameState) => Promise<void>;
  /** Acto I: del informe de la Sede Vacante a la creación del cardenal. */
  beginCreation: () => Promise<void>;
  createCardinal: (draft: CardinalDraft) => Promise<void>;
  deliverSpeech: (choices: SpeechChoices) => Promise<void>;
  /** Acto I: el Cónclave. */
  enterConclave: () => Promise<void>;
  castVote: (candidate: string) => Promise<void>;
  goToSantaMarta: () => Promise<void>;
  nightAction: (request: NightRequest) => Promise<void>;
  awaitDawn: () => Promise<void>;
  assumeSpirit: () => Promise<void>;
  acceptElection: (choices: AccessionChoices) => Promise<void>;
  beginPontificate: () => Promise<void>;
  /** Acto II: el Escritorio Pontificio. */
  sitAtDesk: () => Promise<void>;
  signDossier: (dossierId: string, optionId: string) => Promise<void>;
  prayAtDesk: () => Promise<void>;
  restAtDesk: () => Promise<void>;
  confirmSeat: (post: CuriaPost) => Promise<void>;
  appointSeat: (post: CuriaPost, cardinalId: string) => Promise<void>;
  resolveDebt: (cardinalId: string, debtId: string, verdict: DebtVerdict) => Promise<void>;
  endWeek: () => Promise<void>;
  /** Hacienda: presupuesto, cartera e inmuebles. */
  setBudget: (line: BudgetLine, level: BudgetLevel) => Promise<void>;
  choosePortfolio: (portfolio: Portfolio) => Promise<void>;
  switchReform: (reform: Reform) => Promise<void>;
  callLeader: (pais: string, stance: PhoneStance) => Promise<void>;
  archiveReport: (puesto: CuriaPost, propuesta: string) => Promise<void>;
  startConstitution: (materia: LawSubject, alcance: LawScope, redactor: CuriaPost) => Promise<void>;
  consultCardinals: () => Promise<void>;
  promulgateConstitution: () => Promise<void>;
  shelveDraft: () => Promise<void>;
  pickUpPhone: (stance: PhoneStance) => Promise<void>;
  takeCredit: () => Promise<void>;
  repayCredit: () => Promise<void>;
  healPensions: () => Promise<void>;
  sellEstate: (propertyId: string) => Promise<void>;
  /** Casa Pontificia. */
  giveAlms: (donationId: string) => Promise<void>;
  choosePopemobile: (choice: Popemobile) => Promise<void>;
  chooseGuard: (level: GuardLevel) => Promise<void>;
  hireAdvisor: (advisor: Advisor) => Promise<void>;
  seeDoctor: () => Promise<void>;
  goToConfession: (kind: Confession) => Promise<void>;
  makeRetreat: () => Promise<void>;
  /** Gobierno de las personas. */
  summonPrefect: (post: CuriaPost) => Promise<void>;
  answerPrefect: (answer: MeetingAnswer) => Promise<void>;
  correctWayward: (correction: Correction) => Promise<void>;
  moveOnFraternity: (step: FraternityStep) => Promise<void>;
  /** Descifra el despacho de la nunciatura de una región. */
  decipherDispatch: (region: RegionId) => Promise<void>;
  buyEstate: (propertyId: string) => Promise<void>;
  attendToRegion: (region: RegionId, actionId: string) => Promise<void>;
  grantAudience: (optionId: string) => Promise<void>;
  summonCardinal: (cardinalId: string) => Promise<void>;
  decideLetter: (decision: EncyclicalDecision, optionId: string) => Promise<void>;
  draftLetter: () => Promise<void>;
  promulgateLetter: () => Promise<void>;
  moveInCrisis: (actionId: string) => Promise<void>;
  /** Acto III: el pontificado pleno. */
  startActThree: () => Promise<void>;
  signMatter: (optionId: string) => Promise<void>;
  prayThisQuarter: () => Promise<void>;
  restThisQuarter: () => Promise<void>;
  travelTo: (region: RegionId) => Promise<void>;
  answerReporter: (optionId: string) => Promise<void>;
  createCardinals: (candidateIds: string[]) => Promise<void>;
  endQuarter: () => Promise<void>;
  convokeSynod: (id: string) => Promise<void>;
  advanceSynod: (optionId: string) => Promise<void>;
  resignPapacy: () => Promise<void>;
  readEpilogue: () => Promise<void>;
  /** Autoguardado: el motor lo invoca al cerrar cada turno. */
  autosave: () => Promise<void>;
  returnToTitle: () => Promise<void>;
  clearError: () => void;
}

const EMPTY_SLOTS: SlotSummaries = { 1: null, 2: null, 3: null };

const describe = (cause: unknown, fallback: string): string =>
  cause instanceof Error && cause.message ? cause.message : fallback;

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => {
      /** Ejecuta una operación de guardado y traduce el fallo a un aviso legible. */
      const guarded = async (fallback: string, task: () => Promise<void>): Promise<void> => {
        try {
          await task();
        } catch (cause) {
          set({ error: describe(cause, fallback) });
        }
      };

      const enter = (save: SaveGame): void => {
        set((s) => ({
          activeSave: save,
          view: 'GAME',
          lastPlayedSlot: save.slot,
          slots: { ...s.slots, [save.slot]: summarize(save) },
          damagedSlots: s.damagedSlots.filter((slot) => slot !== save.slot),
        }));
      };

      return {
        lastPlayedSlot: null,
        view: 'TITLE',
        activeSave: null,
        slots: EMPTY_SLOTS,
        damagedSlots: [],
        slotsLoaded: false,
        error: null,

        refreshSlots: () =>
          guarded('No se pudo leer el archivo de partidas.', async () => {
            try {
              const { summaries, damaged } = await listSlots();
              set({ slots: summaries, damagedSlots: damaged });
            } finally {
              set({ slotsLoaded: true });
            }
          }),

        startNewGame: (slot) =>
          guarded('No se pudo crear la partida.', async () => {
            void requestPersistentStorage();
            const save = await writeSave(createSave(slot, createInitialState(content)));
            enter(save);
          }),

        continueGame: (slot) =>
          guarded('No se pudo abrir la partida.', async () => {
            const save = await readSave(slot);
            if (!save) throw new Error('La ranura está vacía.');
            enter(save);
          }),

        deleteSlot: (slot) =>
          guarded('No se pudo borrar la partida.', async () => {
            await removeSave(slot);
            set((s) => ({
              slots: { ...s.slots, [slot]: null },
              damagedSlots: s.damagedSlots.filter((d) => d !== slot),
              lastPlayedSlot: s.lastPlayedSlot === slot ? null : s.lastPlayedSlot,
            }));
          }),

        exportSlot: (slot) =>
          guarded('No se pudo exportar la partida.', async () => {
            const save = await readSave(slot);
            if (!save) throw new Error('La ranura está vacía.');
            await downloadSave(save);
          }),

        importIntoSlot: (save, slot) =>
          guarded('No se pudo importar la partida.', async () => {
            void requestPersistentStorage();
            const written = await writeSave(adoptIntoSlot(save, slot));
            set((s) => ({
              slots: { ...s.slots, [slot]: summarize(written) },
              damagedSlots: s.damagedSlots.filter((d) => d !== slot),
            }));
          }),

        updateGame: (recipe) => {
          const current = get().activeSave;
          if (!current) return;
          set({ activeSave: { ...current, state: recipe(current.state) } });
        },

        commit: async (recipe) => {
          try {
            // Con el modo dios activo, todo vuelve a estar a favor tras cada decisión.
            const god = useDev.getState().godMode;
            get().updateGame(god ? (state) => godMode(recipe(state), content) : recipe);
          } catch (cause) {
            set({ error: describe(cause, 'No se pudo aplicar la decisión.') });
            return;
          }
          await get().autosave();
        },

        beginCreation: () =>
          get().commit((state) =>
            state.conclave.stage === 'BRIEFING'
              ? { ...state, conclave: { ...state.conclave, stage: 'CREATION' } }
              : state,
          ),

        createCardinal: (draft) => get().commit((state) => seatPlayer(state, draft, content)),

        deliverSpeech: (choices) => get().commit((state) => resolveSpeech(state, choices, content)),

        enterConclave: () => get().commit((state) => openConclave(state, content)),
        castVote: (candidate) => get().commit((state) => castBallots(state, candidate, content)),
        goToSantaMarta: () => get().commit((state) => retireToSantaMarta(state, content)),
        nightAction: (request) => get().commit((state) => performNightAction(state, request, content)),
        awaitDawn: () => get().commit((state) => dawn(state, content)),
        assumeSpirit: () => get().commit((state) => assumeElected(state, content)),
        acceptElection: (choices) => get().commit((state) => resolveAccession(state, choices, content)),
        beginPontificate: () => get().commit((state) => startPontificate(state)),

        sitAtDesk: () => get().commit((state) => openDesk(state, content)),
        signDossier: (dossierId, optionId) =>
          get().commit((state) => resolveDossier(state, dossierId, optionId, content)),
        prayAtDesk: () => get().commit((state) => pray(state, content)),
        restAtDesk: () => get().commit((state) => rest(state, content)),
        confirmSeat: (post) => get().commit((state) => confirmPrefect(state, post, content)),
        appointSeat: (post, cardinalId) =>
          get().commit((state) => appointPrefect(state, post, cardinalId, content)),
        resolveDebt: (cardinalId, debtId, verdict) =>
          get().commit((state) => settleDebt(state, cardinalId, debtId, verdict, content)),
        endWeek: () => get().commit((state) => closeWeek(state, content)),
        setBudget: (line, level) => get().commit((state) => setBudgetLine(state, line, level, content)),
        choosePortfolio: (portfolio) => get().commit((state) => setPortfolio(state, portfolio, content)),
        switchReform: (reform) => get().commit((state) => toggleReform(state, reform, content)),
        startConstitution: (materia, alcance, redactor) => get().commit((state) => beginConstitution(state, materia, alcance, redactor, content)),
        consultCardinals: () => get().commit((state) => consultConstitution(state, content)),
        promulgateConstitution: () => get().commit((state) => promulgate(state, content)),
        shelveDraft: () => get().commit((state) => shelveConstitution(state, content)),
        archiveReport: (puesto, propuesta) => get().commit((state) => fileReport(state, puesto, propuesta)),
        callLeader: (pais, stance) => get().commit((state) => placeCall(state, pais, stance, content)),
        pickUpPhone: (stance) => get().commit((state) => answerCall(state, stance, content)),
        takeCredit: () => get().commit((state) => borrow(state, content)),
        repayCredit: () => get().commit((state) => repay(state, content)),
        healPensions: () => get().commit((state) => fundPensions(state, content)),
        decipherDispatch: (region) => get().commit((state) => openDispatch(state, region, content)),
        giveAlms: (donationId) => get().commit((state) => donate(state, donationId, content)),
        choosePopemobile: (choice) => get().commit((state) => setPopemobile(state, choice, content)),
        chooseGuard: (level) => get().commit((state) => setGuard(state, level, content)),
        hireAdvisor: (advisor) => get().commit((state) => toggleAdvisor(state, advisor, content)),
        seeDoctor: () => get().commit((state) => medicalCheckup(state, content)),
        goToConfession: (kind) => get().commit((state) => confess(state, kind, content)),
        makeRetreat: () => get().commit((state) => spiritualRetreat(state, content)),
        summonPrefect: (post) => get().commit((state) => receivePrefect(state, post, content)),
        answerPrefect: (answer) => get().commit((state) => answerMeeting(state, answer, content)),
        correctWayward: (correction) => get().commit((state) => correctCardinal(state, correction, content)),
        moveOnFraternity: (step) => get().commit((state) => actOnFraternity(state, step, content)),
        sellEstate: (propertyId) => get().commit((state) => sellProperty(state, propertyId, content)),
        buyEstate: (propertyId) => get().commit((state) => buyProperty(state, propertyId, content)),
        attendToRegion: (region, actionId) =>
          get().commit((state) => attendRegion(state, region, actionId, content)),
        grantAudience: (optionId) => get().commit((state) => receiveAudience(state, optionId, content)),
        summonCardinal: (cardinalId) =>
          get().commit((state) => receiveCardinal(state, cardinalId, content)),
        decideLetter: (decision, optionId) =>
          get().commit((state) => decideEncyclical(state, decision, optionId, content)),
        draftLetter: () => get().commit((state) => workOnEncyclical(state, content)),
        promulgateLetter: () => get().commit((state) => publishEncyclical(state, content)),
        moveInCrisis: (actionId) => get().commit((state) => takeCrisisAction(state, actionId, content)),

        startActThree: () => get().commit((state) => beginActThree(state, content)),
        signMatter: (optionId) => get().commit((state) => resolveMatter(state, optionId, content)),
        prayThisQuarter: () => get().commit((state) => prayInQuarter(state, content)),
        restThisQuarter: () => get().commit((state) => restInQuarter(state, content)),
        travelTo: (region) => get().commit((state) => startTrip(state, region, content)),
        answerReporter: (optionId) => get().commit((state) => answerPress(state, optionId, content)),
        createCardinals: (candidateIds) =>
          get().commit((state) => holdConsistory(state, candidateIds, content)),
        endQuarter: () => get().commit((state) => closeQuarter(state, content)),
        convokeSynod: (id) => get().commit((state) => convokeAssembly(state, id, content)),
        advanceSynod: (optionId) => get().commit((state) => advanceAssembly(state, optionId, content)),
        resignPapacy: () => get().commit((state) => resign(state, content)),
        readEpilogue: () => get().commit((state) => openEpilogue(state, content)),

        autosave: () =>
          guarded('No se pudo guardar la partida.', async () => {
            const current = get().activeSave;
            if (!current) return;
            const written = await writeSave(current);
            // Si el jugador siguió actuando durante la escritura, no se pisa su estado.
            set((s) => ({
              activeSave: s.activeSave === current ? written : s.activeSave,
              slots: { ...s.slots, [written.slot]: summarize(written) },
            }));
          }),

        returnToTitle: async () => {
          await get().autosave();
          if (get().error) return;
          set({ view: 'TITLE', activeSave: null });
        },

        clearError: () => set({ error: null }),
      };
    },
    {
      name: 'session',
      version: 1,
      storage: createJSONStorage(() => idbStateStorage),
      partialize: (state) => ({ lastPlayedSlot: state.lastPlayedSlot }),
    },
  ),
);
