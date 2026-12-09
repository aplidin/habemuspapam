import { blocLabels, content, electedOtherTexts, regionLabels } from '@data/index';
import { lastTally, votesNeeded } from '@engine/rules/conclave';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { Dossier } from '@ui/components/Dossier';
import { GameScreen } from '@ui/components/GameScreen';
import { Medallion } from '@ui/components/Medallion';
import { TallyList } from '@ui/components/TallyList';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

/** Otro cardenal ha sido elegido: el jugador puede continuar encarnándolo. */
export function ElectedOtherScreen() {
  const save = useGameStore((s) => s.activeSave);
  const assumeSpirit = useGameStore((s) => s.assumeSpirit);
  const [busy, run] = useBusy();
  if (!save) return null;
  const { state } = save;
  const elected = state.world.collegeOfCardinals.find((c) => c.id === state.conclave.elegido);
  if (!elected) return null;

  return (
    <GameScreen
      escena="sixtina"
      humo="blanca"
      antetitulo={fill(electedOtherTexts.antetitulo, { turno: state.world.turn })}
      titulo={electedOtherTexts.titulo}
      proemio={electedOtherTexts.proemio}
      nota={electedOtherTexts.asumirNota}
      accion={
        <Button variant="oro" disabled={busy} onClick={() => run(assumeSpirit)}>
          {electedOtherTexts.asumir}
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <Dossier title={electedOtherTexts.elegido} index={1}>
          <div className="flex items-center gap-3">
            <Medallion nombre={elected.nombre} bloque={elected.bloque} id={elected.id} ficha size="lg" />
            <p className="font-titulo text-xl font-bold leading-snug">{elected.nombre}</p>
          </div>
          <p className="text-sm text-tinta/80">
            {elected.sede} · <span className="font-cifra">{elected.edad}</span> años
            <br />
            {regionLabels[elected.region].nombre} · {blocLabels[elected.bloque].nombre}
          </p>
          <p className="mt-3 text-sm italic leading-relaxed">{elected.personalidad.rasgo}</p>
          <p className="mt-3 border-t border-tinta/15 pt-3 text-sm leading-relaxed">
            {electedOtherTexts.dilema}
          </p>
        </Dossier>
        <Dossier title={electedOtherTexts.recuento} index={2}>
          <TallyList tally={lastTally(state.conclave)} state={state} needed={votesNeeded(content)} />
        </Dossier>
      </div>
    </GameScreen>
  );
}
