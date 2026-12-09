import { useSecretTaps } from '@ui/hooks/useSecretTaps';
import { SecretBook } from '@ui/components/SecretBook';
import { BookOpenText, Coins, Globe, Landmark, Plane, ScrollText, Sunset, Users } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
  blocLabels,
  content,
  creationTexts,
  deskTexts,
  pontTexts,
  regionLabels,
  resignTexts,
  regionShortLabels,
} from '@data/index';
import { describeLevel } from '@engine/narrative/descriptors';
import {
  availableCandidates,
  currentQuestionId,
  healthCeiling,
  popeAge,
  quarterOf,
  tripHealthCost,
} from '@engine/rules/pontificate';
import { canResign } from '@engine/rules/epilogue';
import { BLOCS, REGION_IDS, type GameState, type RegionId } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { CharacterSheet } from '@ui/components/CharacterSheet';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dialog } from '@ui/components/Dialog';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { GameScreen } from '@ui/components/GameScreen';
import { Medallion } from '@ui/components/Medallion';
import { DispatchModule } from './desk/DispatchModule';
import { EconomyModule } from './desk/EconomyModule';
import { GovernanceModule } from './desk/GovernanceModule';
import { HouseholdModule } from './desk/HouseholdModule';
import { AdvisorForecast } from '@ui/components/AdvisorForecast';
import { OsservatoreModule } from './desk/OsservatoreModule';
import { WorldMap, regionReadings } from '@ui/art/WorldMap';
import { MetricList } from '@ui/components/MetricList';
import { fill, plural } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';
import { reportLine } from '@ui/report';
import { BlockSeals } from './desk/BreviaryModule';
import { CuriaModule } from './desk/CuriaModule';
import { SynodModule } from './desk/SynodModule';
import { SedeVacanteScreen } from './SedeVacanteScreen';

type ModuleId = 'asunto' | 'viajes' | 'colegio' | 'curia' | 'hacienda' | 'breviario';

const MODULES: { id: ModuleId; icon: ReactNode }[] = [
  { id: 'asunto', icon: <ScrollText size={18} aria-hidden="true" /> },
  { id: 'viajes', icon: <Globe size={18} aria-hidden="true" /> },
  { id: 'colegio', icon: <Users size={18} aria-hidden="true" /> },
  { id: 'curia', icon: <Landmark size={18} aria-hidden="true" /> },
  { id: 'hacienda', icon: <Coins size={18} aria-hidden="true" /> },
  { id: 'breviario', icon: <BookOpenText size={18} aria-hidden="true" /> },
];

const count = (n: number, forms: { cero: string; uno: string; varios: string }): string =>
  n === 0 ? forms.cero : n === 1 ? forms.uno : fill(forms.varios, { n });

/* ---------- Asunto del trimestre ---------- */

function MatterModule({ state }: { state: GameState }) {
  const signMatter = useGameStore((s) => s.signMatter);
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, run] = useBusy();
  const pont = state.pontificate;
  if (!pont) return null;
  const template = content.matters.find((m) => m.id === pont.asunto?.plantilla);
  const region = pont.asunto?.region ?? null;

  return (
    <Dossier title={pontTexts.asunto}>
      {!template ? (
        <p className="text-sm italic text-tinta/75">
          {pontTexts.sinAsunto}
        </p>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (choice) run(() => signMatter(choice));
          }}
        >
          <p className="font-titulo text-base font-bold leading-snug">{template.titulo}</p>
          <p className="font-cifra text-xs text-tinta/70">
            {region ? regionLabels[region].nombre : pontTexts.toda}
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            {fill(template.texto, { region: region ? regionLabels[region].nombre : pontTexts.toda })}
          </p>
          <fieldset className="mt-3">
            <legend className="sr-only">Tu decisión</legend>
            <div className="space-y-2">
              {template.opciones.map((option) => (
                <ChoiceCard
                  key={option.id}
                  name="asunto"
                  value={option.id}
                  checked={choice === option.id}
                  onSelect={() => setChoice(option.id)}
                  title={option.titulo}
                >
                  {option.texto}
                  <AdvisorForecast state={state} effect={option.efecto} />
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
          <div className="mt-3">
            <Button block type="submit" disabled={!choice || pont.bloques <= 0 || busy}>
              {pontTexts.firmar}
            </Button>
          </div>
        </form>
      )}
    </Dossier>
  );
}

/* ---------- Viajes apostólicos ---------- */

function TravelModule({ state }: { state: GameState }) {
  const travelTo = useGameStore((s) => s.travelTo);
  const [destination, setDestination] = useState<RegionId | null>(null);
  const [busy, run] = useBusy();
  const pont = state.pontificate;
  if (!pont) return null;
  const rules = content.pontificate.viaje;
  const blocked = pont.viajeHecho
    ? pontTexts.viajeHecho
    : pont.bloques < rules.bloques
      ? pontTexts.viajeSinTiempo
      : null;

  return (
    <Dossier title={pontTexts.viajes}>
      <p className="text-sm leading-relaxed text-tinta/80">
        {fill(pontTexts.viajesNota, { bloques: rules.bloques })}{' '}
        {fill(pontTexts.coste, { salud: tripHealthCost(state, content) })}
      </p>
      {blocked ? (
        <p role="status" className="mt-3 text-sm font-semibold text-[#8a5a12]">
          {blocked}
        </p>
      ) : (
        <form
          className="mt-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (destination) run(() => travelTo(destination));
          }}
        >
          <fieldset>
            <legend className="font-titulo text-sm font-bold tracking-wide">{pontTexts.destino}</legend>
            <div className="mt-2">
              <WorldMap
                regions={state.world.regions}
                selected={destination}
                onSelect={setDestination}
                notes={Object.fromEntries(
                  REGION_IDS.map((id) => [id, pont.viajes.filter((trip) => trip.region === id).length] as const)
                    .filter(([, visits]) => visits > 0)
                    .map(([id, visits]) => [id, count(visits, pontTexts.visitas)]),
                )}
              />
            </div>
            {destination && (
              <div role="status" className="mt-3 rounded-sm border border-purpura/40 bg-purpura/5 px-3 py-2 text-sm">
                <p className="font-titulo font-bold">{regionLabels[destination].nombre}</p>
                <ul className="mt-1">
                  {regionReadings(state.world.regions[destination]).map(({ label, reading }) => (
                    <li key={label}>
                      {label}: <span className={TONE_CLASS[reading.tono]}>{reading.etiqueta}</span>.
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </fieldset>
          <div className="mt-3">
            <Button
              block
              type="submit"
              disabled={!destination || busy}
              icon={<Plane size={16} aria-hidden="true" />}
            >
              {pontTexts.partir}
            </Button>
          </div>
        </form>
      )}
    </Dossier>
  );
}

/* ---------- Colegio y consistorios ---------- */

function CollegeModule({ state }: { state: GameState }) {
  const createCardinals = useGameStore((s) => s.createCardinals);
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, run] = useBusy();
  const pont = state.pontificate;
  if (!pont) return null;
  const rules = content.pontificate.consistorio;
  const candidates = availableCandidates(state, content);
  const full = picked.length >= rules.maximo;
  const blocked = pont.consistorioHecho
    ? pontTexts.consistorioHecho
    : candidates.length === 0
      ? pontTexts.sinCandidatos
      : null;

  const toggle = (id: string) =>
    setPicked((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

  return (
    <Dossier title={pontTexts.colegio}>
      <p className="text-sm leading-relaxed text-tinta/80">{pontTexts.colegioNota}</p>

      <p className="mt-3 font-titulo text-sm font-bold tracking-wide">{pontTexts.creados}</p>
      {pont.creados.length === 0 ? (
        <p className="text-sm italic text-tinta/75">{pontTexts.ninguno}</p>
      ) : (
        <ul className="text-sm">
          {BLOCS.filter((bloc) => pont.creados.some((c) => c.bloque === bloc)).map((bloc) => (
            <li key={bloc}>
              {blocLabels[bloc].nombre}:{' '}
              <span className="font-cifra font-semibold">
                {pont.creados.filter((c) => c.bloque === bloc).length}
              </span>
            </li>
          ))}
        </ul>
      )}

      {blocked ? (
        <p role="status" className="mt-3 text-sm font-semibold text-[#8a5a12]">
          {blocked}
        </p>
      ) : (
        <form
          className="mt-3 border-t border-tinta/15 pt-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (picked.length > 0) {
              run(async () => {
                await createCardinals(picked);
                setPicked([]);
              });
            }
          }}
        >
          <fieldset>
            <legend className="font-titulo text-sm font-bold tracking-wide">
              {count(picked.length, pontTexts.elegidos)}
            </legend>
            <div className="mt-2 space-y-2">
              {candidates.map((candidate) => {
                const checked = picked.includes(candidate.id);
                const disabled = !checked && full;
                return (
                  <label
                    key={candidate.id}
                    className={[
                      'flex min-h-[44px] cursor-pointer items-start gap-3 rounded-sm border px-3 py-2 text-sm',
                      checked ? 'border-purpura bg-purpura/10' : 'border-tinta/20 hover:bg-tinta/5',
                      disabled ? 'cursor-not-allowed opacity-45' : '',
                    ].join(' ')}
                  >
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-[#7A1C24]"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggle(candidate.id)}
                    />
                    <Medallion nombre={candidate.nombre} bloque={candidate.bloque} id={candidate.id} />
                    <span>
                      <span className="font-titulo font-bold">{candidate.nombre}</span>
                      <span className="block text-tinta/75">
                        {candidate.sede} · {regionShortLabels[candidate.region]}
                      </span>
                      <span className="block">{blocLabels[candidate.bloque].nombre}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-3">
            <Button block type="submit" disabled={picked.length === 0 || pont.bloques < rules.bloques || busy}>
              {pontTexts.convocar}
            </Button>
          </div>
        </form>
      )}
    </Dossier>
  );
}

/* ---------- Breviario ---------- */

function QuarterBreviary({ state }: { state: GameState }) {
  const prayThisQuarter = useGameStore((s) => s.prayThisQuarter);
  const restThisQuarter = useGameStore((s) => s.restThisQuarter);
  const resignPapacy = useGameStore((s) => s.resignPapacy);
  const [resigning, setResigning] = useState(false);
  const [busy, run] = useBusy();
  const { player, world, pontificate: pont } = state;
  if (!pont || !player) return null;
  const age = popeAge(state);
  const noTime = pont.bloques <= 0;
  const background = content.creation.trasfondos.find((b) => b.id === player.trasfondo);
  const sheet = { ...player, nombreSecular: player.nombrePontificio ?? player.nombreSecular, edadInicial: age };
  const authority = describeLevel(pont.autoridad);
  const ceiling = describeLevel(healthCeiling(age, content));

  return (
    <div className="space-y-4">
      <Dossier title={pontTexts.breviario}>
        <SecretBook />
        <div className="space-y-3">
          <div>
            <Button block variant="tinta" disabled={noTime || busy} onClick={() => run(prayThisQuarter)}>
              {pontTexts.orar}
            </Button>
            <p className="mt-1 text-sm text-tinta/75">
              {pont.oracion ? pontTexts.oracionHecha : pontTexts.orarNota}
            </p>
          </div>
          <div>
            <Button block variant="tinta" disabled={noTime || busy} onClick={() => run(restThisQuarter)}>
              {pontTexts.descansar}
            </Button>
            <p className="mt-1 text-sm text-tinta/75">{fill(pontTexts.techo, { nivel: ceiling.etiqueta })}</p>
          </div>
        </div>
      </Dossier>

      <Dossier title={pontTexts.parte} index={1}>
        {world.turn === 1 ? (
          <p className="text-sm italic text-tinta/75">{pontTexts.partePrimero}</p>
        ) : pont.parte.length === 0 ? (
          <p className="text-sm italic text-tinta/75">{pontTexts.parteVacio}</p>
        ) : (
          <ul className="space-y-2 text-sm leading-relaxed">
            {pont.parte.map((entry, index) => (
              <li key={index}>{reportLine(entry, state)}</li>
            ))}
          </ul>
        )}
      </Dossier>

      <Dossier title={deskTexts.iglesia} index={2}>
        <MetricList metrics={world.metrics} />
      </Dossier>

      <Dossier title={deskTexts.papa} index={3}>
        <CharacterSheet player={sheet} trayectoria={background?.nombre ?? ''} sinNombre={creationTexts.sinNombre} />
        <p className="mt-2 text-sm">
          {pontTexts.autoridad}: <span className={TONE_CLASS[authority.tono]}>{authority.etiqueta}</span>.
        </p>
      </Dossier>

      <Dossier title={resignTexts.titulo} index={4}>
        <p className="text-sm leading-relaxed text-tinta/80">{resignTexts.nota}</p>
        {canResign(state, content) ? (
          <div className="mt-3">
            <Button variant="peligro" disabled={busy} onClick={() => setResigning(true)}>
              {resignTexts.boton}
            </Button>
          </div>
        ) : (
          <p role="status" className="mt-2 text-sm font-semibold text-[#8a5a12]">
            {resignTexts.sinPaz}
          </p>
        )}
      </Dossier>

      <Dialog
        open={resigning}
        onClose={() => setResigning(false)}
        title={resignTexts.dialogo}
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setResigning(false)}>
              {resignTexts.cancelar}
            </Button>
            <Button disabled={busy} onClick={() => run(resignPapacy)}>
              {resignTexts.confirmar}
            </Button>
          </>
        }
      >
        <p>{resignTexts.dialogoTexto}</p>
      </Dialog>
    </div>
  );
}

/* ---------- Rueda de prensa en el avión ---------- */

function PressConference({ state }: { state: GameState }) {
  const answerReporter = useGameStore((s) => s.answerReporter);
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, run] = useBusy();
  const trip = state.pontificate?.viaje;
  if (!trip || !state.pontificate) return null;
  const question = content.press.find((q) => q.id === currentQuestionId(state.pontificate!));
  if (!question) return null;

  return (
    <GameScreen
      escena="avion"
      antetitulo={fill(pontTexts.avionAntetitulo, { region: regionLabels[trip.region].nombre })}
      titulo={pontTexts.avionTitulo}
      proemio={pontTexts.avionProemio}
    >
      <Dossier title={fill(pontTexts.pregunta, { n: trip.respuestas.length + 1, total: trip.preguntas.length })} className="max-w-3xl">
        <form
          key={question.id}
          onSubmit={(event) => {
            event.preventDefault();
            if (choice) {
              run(async () => {
                await answerReporter(choice);
                setChoice(null);
              });
            }
          }}
        >
          <fieldset>
            <legend className="text-base italic leading-relaxed">{question.pregunta}</legend>
            <div className="mt-3 space-y-2">
              {question.opciones.map((option) => (
                <ChoiceCard
                  key={option.id}
                  name="respuesta"
                  value={option.id}
                  checked={choice === option.id}
                  onSelect={() => setChoice(option.id)}
                  title={option.titulo}
                >
                  {option.texto}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
          <div className="mt-4">
            <Button block type="submit" disabled={!choice || busy}>
              {pontTexts.responder}
            </Button>
          </div>
        </form>
      </Dossier>
    </GameScreen>
  );
}

/* ---------- Pantalla del Acto III ---------- */

/** El pontificado pleno: un trimestre por turno. */
export function PontificateScreen() {
  const save = useGameStore((s) => s.activeSave);
  const endQuarter = useGameStore((s) => s.endQuarter);
  const [active, setActive] = useState<ModuleId>(() => {
    const current = useGameStore.getState().activeSave?.state;
    return current && current.world.turn > 1 && (current.pontificate?.parte.length ?? 0) > 0
      ? 'breviario'
      : 'asunto';
  });
  const secretTap = useSecretTaps();
  const [closing, setClosing] = useState(false);
  const [busy, run] = useBusy();
  if (!save?.state.pontificate) return null;
  const { state } = save;
  const pont = state.pontificate;
  if (!pont) return null;
  if (pont.fin) return <SedeVacanteScreen />;
  if (pont.viaje) return <PressConference state={state} />;

  const { anio, trimestre } = quarterOf(state.world.turn);
  const pending = content.matters.find((m) => m.id === pont.asunto?.plantilla);
  const diminished = pont.bloquesTotales < content.pontificate.bloquesBase;

  const panel = (id: ModuleId, node: ReactNode) => (
    <section
      id={`modulo-${id}`}
      role="tabpanel"
      aria-labelledby={`pestana-${id}`}
      className={active === id ? 'block' : 'hidden lg:block'}
    >
      {node}
    </section>
  );

  return (
    <GameScreen
      escena="reloj"
      antetitulo={fill(pontTexts.antetitulo, { anio, trimestre, edad: popeAge(state) })}
      titulo={pontTexts.titulo}
      proemio={pontTexts.proemio}
      accion={
        <Button
          variant="oro"
          disabled={busy}
          onClick={() => setClosing(true)}
          icon={<Sunset size={16} aria-hidden="true" />}
        >
          {pontTexts.cerrar}
        </Button>
      }
      barra={
        <nav
          aria-label="Módulos del pontificado"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-oro/30 bg-sacro/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        >
          <div role="tablist" className="mx-auto grid max-w-2xl grid-cols-6">
            {MODULES.map(({ id, icon }) => (
              <button
                key={id}
                id={`pestana-${id}`}
                type="button"
                role="tab"
                aria-selected={active === id}
                aria-controls={`modulo-${id}`}
                onClick={() => {
                  setActive(id);
                  window.scrollTo(0, 0);
                  if (id === 'breviario') secretTap();
                }}
                className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 font-titulo text-[0.56rem] font-semibold tracking-normal min-[430px]:text-[0.66rem] ${active === id ? 'text-oro' : 'text-papal/65'}`}
              >
                {icon}
                {pontTexts.pestanas[id]}
                {id === 'asunto' && pending && (
                  <>
                    <span aria-hidden="true" className="absolute right-3 top-2 h-2 w-2 rounded-full bg-[#d9534f]" />
                    <span className="sr-only">, pendiente</span>
                  </>
                )}
              </button>
            ))}
          </div>
        </nav>
      }
    >
      <p
        role="status"
        className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-sm border border-oro/25 bg-piedra/70 px-4 py-3 text-sm text-papal/90"
      >
        <span className="rounded-full bg-pergamino px-2 py-1">
          <BlockSeals left={pont.bloques} total={pont.bloquesTotales} />
        </span>
        {count(pont.bloques, pontTexts.bloques)}
        {diminished && <span className="text-papal/70">{fill(pontTexts.merma, { n: pont.bloquesTotales })}</span>}
        {pont.regente && <span className="font-semibold text-[#e8a09a]">{pontTexts.regente}</span>}
      </p>

      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <div className="space-y-4">
          {panel(
            'asunto',
            <div className="space-y-4">
              <MatterModule state={state} />
              <SynodModule state={state} />
            </div>,
          )}
          {panel('colegio', <CollegeModule state={state} />)}
        </div>
        <div className="space-y-4">
          {panel(
            'viajes',
            <div className="space-y-4">
              <TravelModule state={state} />
              <DispatchModule state={state} />
            </div>,
          )}
          {panel(
            'breviario',
            <div className="space-y-4">
              <OsservatoreModule state={state} />
              <QuarterBreviary state={state} />
              <HouseholdModule state={state} />
            </div>,
          )}
        </div>
        <div className="space-y-4">
          {panel(
            'curia',
            <div className="space-y-4">
              <GovernanceModule state={state} />
              <CuriaModule state={state} />
            </div>,
          )}
          {panel('hacienda', <EconomyModule state={state} />)}
        </div>
      </div>

      <Dialog
        open={closing}
        onClose={() => setClosing(false)}
        title={pontTexts.cerrarTitulo}
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setClosing(false)}>
              {pontTexts.cerrarSeguir}
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await endQuarter();
                  setClosing(false);
                })
              }
            >
              {pontTexts.cerrarConfirmar}
            </Button>
          </>
        }
      >
        {pending && (
          <p className="font-semibold text-purpura">{fill(pontTexts.cerrarAsunto, { titulo: pending.titulo })}</p>
        )}
        <p className={pending ? 'mt-3' : ''}>
          {pont.bloques > 0 ? plural(pont.bloques, deskTexts.cerrarSobran) : pontTexts.bloques.cero}
        </p>
      </Dialog>
    </GameScreen>
  );
}
