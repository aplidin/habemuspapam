import { content, creationTexts, curiaPostLabels, hundredDaysTexts } from '@data/index';
import { describeLevel, describeProgress } from '@engine/narrative/descriptors';
import { pendingDebts } from '@engine/rules/night';
import { CURIA_POSTS } from '@engine/types';
import { ArrowRight } from 'lucide-react';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { useBusy } from '@ui/hooks/useBusy';
import { CharacterSheet } from '@ui/components/CharacterSheet';
import { Dossier } from '@ui/components/Dossier';
import { GameScreen } from '@ui/components/GameScreen';
import { MetricList } from '@ui/components/MetricList';

/** Umbral del Acto II: el estado en que el nuevo Papa recibe la Iglesia. */
export function HundredDaysScreen() {
  const save = useGameStore((s) => s.activeSave);
  const sitAtDesk = useGameStore((s) => s.sitAtDesk);
  const [busy, run] = useBusy();
  if (!save?.state.player) return null;
  const { state } = save;
  const { player, world } = state;
  if (!player) return null;

  const debts = pendingDebts(state);
  const background = content.creation.trasfondos.find((b) => b.id === player.trasfondo);
  const sheet = { ...player, nombreSecular: player.nombrePontificio ?? player.nombreSecular };

  return (
    <GameScreen
      escena="escritorio"
      antetitulo={`${hundredDaysTexts.antetitulo} · ${describeProgress(world)}`}
      titulo="La primera mañana"
      proemio={hundredDaysTexts.proemio}
      nota={hundredDaysTexts.siguiente}
      accion={
        <Button
          variant="oro"
          disabled={busy}
          onClick={() => run(sitAtDesk)}
          icon={<ArrowRight size={16} aria-hidden="true" />}
        >
          {hundredDaysTexts.continuar}
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <Dossier title={hundredDaysTexts.estado}>
          <MetricList metrics={world.metrics} />
        </Dossier>

        <div className="space-y-4">
          <Dossier title={hundredDaysTexts.deudas} index={1}>
            {debts.length === 0 ? (
              <p className="text-sm leading-relaxed">{hundredDaysTexts.sinDeudas}</p>
            ) : (
              <ul className="space-y-3 text-sm leading-relaxed">
                {debts.map(({ cardinal, descripcion }) => (
                  <li key={cardinal.id}>
                    <span className="font-titulo font-bold">{cardinal.nombre}</span>
                    <br />
                    {descripcion}
                  </li>
                ))}
              </ul>
            )}
          </Dossier>
          <Dossier title={hundredDaysTexts.curia} index={2}>
            <ul className="space-y-2 text-sm">
              {CURIA_POSTS.map((post) => {
                const seat = world.curiaAppointments[post];
                return (
                  <li key={post}>
                    <span className="font-titulo font-semibold">{curiaPostLabels[post]}</span>
                    <br />
                    {seat.estatus === 'VACANTE' ? (
                      <span className="font-semibold text-purpura">{hundredDaysTexts.vacante}</span>
                    ) : (
                      <>
                        {seat.titularNombre}
                        <span className="text-tinta/70">
                          {' · '}lealtad {describeLevel(seat.lealtad).etiqueta}
                        </span>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </Dossier>
        </div>

        <Dossier title="El Papa" index={3}>
          <CharacterSheet
            player={sheet}
            trayectoria={background?.nombre ?? ''}
            sinNombre={creationTexts.sinNombre}
          />
        </Dossier>
      </div>
    </GameScreen>
  );
}
