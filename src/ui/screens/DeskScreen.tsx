import { DeskPending, PapalDesk } from '@ui/components/PapalDesk';
import { govOf } from '@engine/rules/governance';
import { useSecretTaps } from '@ui/hooks/useSecretTaps';
import { Sunset } from 'lucide-react';
import { useState } from 'react';
import { content, deskTexts, sceneTexts, worldTexts } from '@data/index';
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
import { GovernanceModule } from './desk/GovernanceModule';
import { HouseholdModule } from './desk/HouseholdModule';
import { EncyclicalModule } from './desk/EncyclicalModule';
import { PhoneModule } from './desk/PhoneModule';
import { CrisisPanel, WorldModule } from './desk/WorldModule';

/**
 * El Escritorio Pontificio: el despacho es la interfaz y cada objeto abre su trabajo.
 */
export function DeskScreen() {
  const save = useGameStore((s) => s.activeSave);
  const endWeek = useGameStore((s) => s.endWeek);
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

  const gov = govOf(state);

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

      <PapalDesk
        state={state}
        onLetrero={secretTap}
        onCerrar={() => setClosing(true)}
        lugares={{
          cartas: { titulo: sceneTexts.titulos.dosieres, pendientes: desk.bandeja.length, contenido: <DossierModule state={state} /> },
          cuaderno: { titulo: sceneTexts.titulos.enciclica, contenido: <EncyclicalModule state={state} /> },
          mapa: {
            titulo: sceneTexts.titulos.mundo,
            contenido: (
              <>
                <WorldModule state={state} />
                <DispatchModule state={state} />
              </>
            ),
          },
          silla: {
            titulo: sceneTexts.titulos.audiencias,
            pendientes: (desk.audiencia ? 1 : 0) + (gov.discolo ? 1 : 0) + (gov.reunion ? 1 : 0),
            contenido: (
              <>
                <GovernanceModule state={state} />
                <AudienceModule state={state} />
                <HouseholdModule state={state} partes={['asesores']} />
              </>
            ),
          },
          telefono: {
            titulo: sceneTexts.titulos.telefono,
            pendientes: crisisOpen && !desk.crisis?.actuado ? 1 : 0,
            contenido: (
              <>
                <CrisisPanel state={state} />
                <PhoneModule state={state} />
              </>
            ),
          },
          puerta: { titulo: sceneTexts.titulos.curia, contenido: <CuriaModule state={state} /> },
          diario: { titulo: sceneTexts.titulos.diario, contenido: <OsservatoreModule state={state} /> },
          crucifijo: {
            titulo: sceneTexts.titulos.oracion,
            contenido: (
              <>
                <BreviaryModule state={state} />
                <HouseholdModule state={state} partes={['salud']} />
              </>
            ),
          },
        }}
      />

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
        <div className="mt-4">
          <DeskPending onIr={() => setClosing(false)} />
        </div>
      </Dialog>
    </GameScreen>
  );
}
