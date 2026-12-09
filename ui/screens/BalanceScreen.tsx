import { balanceTexts, content, creationTexts, curiaPostLabels, deskTexts } from '@data/index';
import { describeLevel } from '@engine/narrative/descriptors';
import { openDebts } from '@engine/rules/desk';
import { CURIA_POSTS, type MetricId } from '@engine/types';
import { ArrowRight } from 'lucide-react';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { useBusy } from '@ui/hooks/useBusy';
import { CharacterSheet } from '@ui/components/CharacterSheet';
import { Dossier } from '@ui/components/Dossier';
import { GameScreen } from '@ui/components/GameScreen';
import { MetricList } from '@ui/components/MetricList';
import { fill, plural } from '@ui/format';

/** En las métricas de riesgo, bajar es mejorar. */
const LOWER_IS_BETTER: ReadonlySet<MetricId> = new Set(['riesgoFiltracionVatileaks']);

/** Balance de los cien días: cómo queda la Iglesia y cómo ha gobernado el Papa. */
export function BalanceScreen() {
  const save = useGameStore((s) => s.activeSave);
  const startActThree = useGameStore((s) => s.startActThree);
  const [busy, run] = useBusy();
  if (!save?.state.hundredDays || !save.state.player) return null;
  const { state } = save;
  const { player, world, hundredDays: desk } = state;
  if (!desk || !player) return null;

  const signed = desk.resueltos.filter((d) => d.opcion !== null).length;
  const lapsed = desk.resueltos.length - signed;
  const pending = openDebts(state).length;
  const anyDebt = desk.deudasHonradas + desk.deudasRotas + pending > 0;
  const theme = content.encyclical.temas.find((t) => t.id === desk.enciclica.tema);
  const outcome = content.crisis.desenlaces.find((o) => o.id === desk.crisis?.desenlace);
  const background = content.creation.trasfondos.find((b) => b.id === player.trasfondo);
  const sheet = { ...player, nombreSecular: player.nombrePontificio ?? player.nombreSecular };

  const trend = (id: MetricId): string => {
    const delta = (world.metrics[id] - desk.inicio[id]) * (LOWER_IS_BETTER.has(id) ? -1 : 1);
    return delta >= 3 ? balanceTexts.mejor : delta <= -3 ? balanceTexts.peor : balanceTexts.igual;
  };

  return (
    <GameScreen
      escena="escritorio"
      antetitulo={balanceTexts.antetitulo}
      titulo={balanceTexts.titulo}
      proemio={balanceTexts.proemio}
      nota={balanceTexts.siguiente}
      accion={
        <Button
          variant="oro"
          disabled={busy}
          onClick={() => run(startActThree)}
          icon={<ArrowRight size={16} aria-hidden="true" />}
        >
          {balanceTexts.continuar}
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <Dossier title={balanceTexts.iglesia}>
          <MetricList metrics={world.metrics} trend={trend} />
        </Dossier>

        <div className="space-y-4">
          <Dossier title={balanceTexts.gobierno} index={1}>
            <ul className="space-y-2 text-sm leading-relaxed">
              <li>
                {plural(signed, balanceTexts.firmados)}{' '}
                {lapsed === 0 ? balanceTexts.vencidos.cero : plural(lapsed, balanceTexts.vencidos)}
              </li>
              <li>
                {anyDebt
                  ? [
                      desk.deudasHonradas > 0 ? plural(desk.deudasHonradas, balanceTexts.honradas) : '',
                      desk.deudasRotas > 0 ? plural(desk.deudasRotas, balanceTexts.rotas) : '',
                      pending > 0 ? plural(pending, balanceTexts.pendientes) : '',
                    ]
                      .filter(Boolean)
                      .join(' ')
                  : balanceTexts.sinPromesas}
              </li>
              <li>
                {theme
                  ? fill(desk.enciclica.publicada ? balanceTexts.enciclica.publicada : balanceTexts.enciclica.borrador, {
                      titulo: theme.titulo,
                    })
                  : balanceTexts.enciclica.nada}
              </li>
              <li>{outcome ? fill(balanceTexts.crisis, { titulo: outcome.titulo.toLowerCase() }) : balanceTexts.sinCrisis}</li>
            </ul>
          </Dossier>
          <Dossier title={balanceTexts.curia} index={2}>
            <ul className="space-y-2 text-sm">
              {CURIA_POSTS.map((post) => {
                const seat = world.curiaAppointments[post];
                return (
                  <li key={post}>
                    <span className="font-titulo font-semibold">{curiaPostLabels[post]}</span>
                    <br />
                    {seat.estatus === 'VACANTE' ? (
                      <span className="font-semibold text-purpura">{deskTexts.estatus.VACANTE}</span>
                    ) : (
                      <>
                        {seat.titularNombre}
                        <span className="text-tinta/70">
                          {' · '}
                          {deskTexts.estatus[seat.estatus]}, lealtad {describeLevel(seat.lealtad).etiqueta}
                        </span>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </Dossier>
        </div>

        <Dossier title={balanceTexts.papa} index={3}>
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
