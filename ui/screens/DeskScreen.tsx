import { useSecretTaps } from '@ui/hooks/useSecretTaps';
import { BookOpenText, Coins, Globe, Mail, ScrollText, Sunset, Users } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { content, deskTexts, worldTexts } from '@data/index';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { Dialog } from '@ui/components/Dialog';
import { GameScreen } from '@ui/components/GameScreen';
import { fill, plural } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';
import { AudienceModule } from './desk/AudienceModule';
import { BlockSeals, BreviaryModule, blocksText } from './desk/BreviaryModule';
import { CuriaModule } from './desk/CuriaModule';
import { DispatchModule } from './desk/DispatchModule';
import { DossierModule } from './desk/DossierModule';
import { OsservatoreModule } from './desk/OsservatoreModule';
import { EconomyModule } from './desk/EconomyModule';
import { GovernanceModule } from './desk/GovernanceModule';
import { HouseholdModule } from './desk/HouseholdModule';
import { EncyclicalModule } from './desk/EncyclicalModule';
import { WorldModule } from './desk/WorldModule';

type ModuleId = 'dosieres' | 'mundo' | 'audiencias' | 'enciclica' | 'hacienda' | 'breviario';

const MODULES: { id: ModuleId; icon: ReactNode }[] = [
  { id: 'dosieres', icon: <Mail size={18} aria-hidden="true" /> },
  { id: 'mundo', icon: <Globe size={18} aria-hidden="true" /> },
  { id: 'audiencias', icon: <Users size={18} aria-hidden="true" /> },
  { id: 'enciclica', icon: <ScrollText size={18} aria-hidden="true" /> },
  { id: 'hacienda', icon: <Coins size={18} aria-hidden="true" /> },
  { id: 'breviario', icon: <BookOpenText size={18} aria-hidden="true" /> },
];

/**
 * El Escritorio Pontificio. En escritorio los cinco módulos conviven en tres
 * columnas; en móvil se alternan con las pestañas inferiores.
 */
export function DeskScreen() {
  const save = useGameStore((s) => s.activeSave);
  const endWeek = useGameStore((s) => s.endWeek);
  // Al empezar una semana con novedades, lo primero es el parte.
  const [active, setActive] = useState<ModuleId>(() => {
    const current = useGameStore.getState().activeSave?.state;
    const report = current?.hundredDays?.parte ?? [];
    if (report.some((entry) => entry.clave === 'CRISIS_ETAPA')) return 'mundo';
    return current && current.world.turn > 1 && report.length > 0 ? 'breviario' : 'dosieres';
  });
  const secretTap = useSecretTaps();
  const [closing, setClosing] = useState(false);
  const [busy, run] = useBusy();
  if (!save?.state.hundredDays) return null;
  const { state } = save;
  const desk = state.hundredDays;
  if (!desk) return null;

  const week = state.world.turn;
  const crisisOpen = Boolean(desk.crisis && !desk.crisis.desenlace);
  const total = content.desk.bloquesPorSemana;
  const expiring = desk.bandeja
    .filter((d) => d.vence <= week)
    .flatMap((d) => content.dossiers.find((def) => def.id === d.id) ?? []);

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
      escena="escritorio"
      antetitulo={fill(deskTexts.antetitulo, { semana: week, total: content.desk.semanas })}
      titulo={deskTexts.titulo}
      proemio={deskTexts.proemio}
      accion={
        <Button
          variant="oro"
          disabled={busy}
          onClick={() => setClosing(true)}
          icon={<Sunset size={16} aria-hidden="true" />}
        >
          {deskTexts.cerrar}
        </Button>
      }
      barra={
        <nav
          aria-label="Módulos del escritorio"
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
                {deskTexts.pestanas[id]}
                {id === 'dosieres' && desk.bandeja.length > 0 && (
                  <span className="sr-only">, {desk.bandeja.length} pendientes</span>
                )}
                {id === 'mundo' && crisisOpen && (
                  <>
                    <span aria-hidden="true" className="absolute right-3 top-2 h-2 w-2 rounded-full bg-[#d9534f]" />
                    <span className="sr-only">, crisis abierta</span>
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
          <BlockSeals left={desk.bloques} total={total} />
        </span>
        {blocksText(desk.bloques)}
        {crisisOpen && (
          <span className="font-semibold text-[#e8a09a]">
            {worldTexts.aviso}
            {desk.crisis?.actuado ? '' : ': esta semana aún no has movido ficha'}.
          </span>
        )}
      </p>

      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <div className="space-y-4">
          {panel('dosieres', <DossierModule state={state} />)}
          {panel('enciclica', <EncyclicalModule state={state} />)}
        </div>
        <div className="space-y-4">
          {panel(
            'mundo',
            <div className="space-y-4">
              <WorldModule state={state} />
              <DispatchModule state={state} />
            </div>,
          )}
          {panel(
            'breviario',
            <div className="space-y-4">
              <OsservatoreModule state={state} />
              <BreviaryModule state={state} />
              <HouseholdModule state={state} />
            </div>,
          )}
          {panel('hacienda', <EconomyModule state={state} />)}
        </div>
        {panel(
          'audiencias',
          <div className="space-y-4">
            <GovernanceModule state={state} />
            <AudienceModule state={state} />
            <CuriaModule state={state} />
          </div>,
        )}
      </div>

      <Dialog
        open={closing}
        onClose={() => setClosing(false)}
        title={fill(deskTexts.cerrarTitulo, { semana: week })}
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setClosing(false)}>
              {deskTexts.cerrarSeguir}
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await endWeek();
                  setClosing(false);
                })
              }
            >
              {deskTexts.cerrarConfirmar}
            </Button>
          </>
        }
      >
        {expiring.length > 0 && (
          <>
            <p className="font-semibold text-purpura">{deskTexts.cerrarVencen}</p>
            <ul className="mt-1 list-disc pl-5 text-sm">
              {expiring.map((dossier) => (
                <li key={dossier.id}>{dossier.titulo}</li>
              ))}
            </ul>
          </>
        )}
        <p className={expiring.length > 0 ? 'mt-3' : ''}>
          {desk.bloques > 0 ? plural(desk.bloques, deskTexts.cerrarSobran) : deskTexts.bloques.cero}
        </p>
      </Dialog>
    </GameScreen>
  );
}
