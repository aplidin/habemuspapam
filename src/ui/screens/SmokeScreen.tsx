import { Moon } from 'lucide-react';
import { content, smokeTexts } from '@data/index';
import { candidateName, lastTally, rankTally, votesNeeded } from '@engine/rules/conclave';
import { useGameStore } from '@store/gameStore';
import { BallotScene } from '@ui/components/BallotScene';
import { Button } from '@ui/components/Button';
import { Dossier } from '@ui/components/Dossier';
import { useConclaveSecret } from '@ui/components/ConclaveSecret';
import { GameScreen } from '@ui/components/GameScreen';
import { TallyList } from '@ui/components/TallyList';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

/** Fumata negra: nadie alcanza los dos tercios. */
export function SmokeScreen() {
  const save = useGameStore((s) => s.activeSave);
  const goToSantaMarta = useGameStore((s) => s.goToSantaMarta);
  const [busy, run] = useBusy();
  const secret = useConclaveSecret();
  if (!save) return null;
  const { state } = save;
  const tally = lastTally(state.conclave);
  const needed = votesNeeded(content);
  const top = rankTally(tally)[0]?.[1] ?? 0;
  const last = state.conclave.escrutinios[state.conclave.escrutinios.length - 1];

  return (
    <GameScreen
      escena="sixtina"
      alTocarEscena={secret.escena}
      humo="negra"
      antetitulo={fill(smokeTexts.antetitulo, { turno: state.world.turn })}
      titulo={smokeTexts.titulo}
      proemio={smokeTexts.proemio}
      accion={
        <Button
          variant="oro"
          disabled={busy}
          onClick={() => run(goToSantaMarta)}
          icon={<Moon size={16} aria-hidden="true" />}
        >
          {smokeTexts.continuar}
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3 lg:items-center">
        <BallotScene />
        <Dossier title={smokeTexts.recuento} className="lg:col-span-2">
          <TallyList tally={tally} state={state} needed={needed} />
          <p className="mt-3 border-t border-tinta/15 pt-3 text-sm leading-relaxed">
            {fill(smokeTexts.faltan, { n: Math.max(0, needed - top) })}{' '}
            {last && fill(smokeTexts.tuVoto, { nombre: candidateName(last.votoJugador, state) })}
          </p>
        </Dossier>
      </div>
      {secret.dialogo}
    </GameScreen>
  );
}
