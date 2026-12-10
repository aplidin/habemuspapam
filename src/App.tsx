import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { CardinalSheet } from '@ui/components/CardinalSheet';
import { CheatMenu } from '@ui/components/CheatMenu';
import { Dialog } from '@ui/components/Dialog';
import type { ConclaveStage } from '@engine/types';
import { BalanceScreen } from '@ui/screens/BalanceScreen';
import { DeskScreen } from '@ui/screens/DeskScreen';
import { AntechamberScreen } from '@ui/screens/AntechamberScreen';
import { CongregationsScreen } from '@ui/screens/CongregationsScreen';
import { CreationScreen } from '@ui/screens/CreationScreen';
import { EpilogueScreen } from '@ui/screens/EpilogueScreen';
import { ElectedOtherScreen } from '@ui/screens/ElectedOtherScreen';
import { EveScreen } from '@ui/screens/EveScreen';
import { HabemusScreen } from '@ui/screens/HabemusScreen';
import { HundredDaysScreen } from '@ui/screens/HundredDaysScreen';
import { NightScreen } from '@ui/screens/NightScreen';
import { PontificateScreen } from '@ui/screens/PontificateScreen';
import { ScrutinyScreen } from '@ui/screens/ScrutinyScreen';
import { SmokeScreen } from '@ui/screens/SmokeScreen';
import { TearsScreen } from '@ui/screens/TearsScreen';
import { ThresholdScreen } from '@ui/screens/ThresholdScreen';
import { TitleScreen } from '@ui/screens/TitleScreen';

/** Pantalla de cada etapa previa al encierro. */
const STAGE_SCREENS: Record<ConclaveStage, () => React.ReactNode> = {
  BRIEFING: AntechamberScreen,
  CREATION: CreationScreen,
  CONGREGATIONS: CongregationsScreen,
  EVE: EveScreen,
  SCRUTINY: ScrutinyScreen,
  SMOKE: SmokeScreen,
  NIGHT: NightScreen,
  ELECTED_OTHER: ElectedOtherScreen,
  TEARS: TearsScreen,
  HABEMUS: HabemusScreen,
};

/** El umbral se cruza una vez por sesión: al volver al archivo ya está abierto. */
let umbralCruzado = false;

export function App() {
  const [cruzado, setCruzado] = useState(umbralCruzado);
  const view = useGameStore((s) => s.view);
  const stage = useGameStore((s) => s.activeSave?.state.conclave.stage ?? null);
  const act = useGameStore((s) => s.activeSave?.state.world.act ?? null);
  const turn = useGameStore((s) => s.activeSave?.state.world.turn ?? 0);
  const deskOpen = useGameStore((s) => Boolean(s.activeSave?.state.hundredDays));
  const deskClosed = useGameStore((s) => Boolean(s.activeSave?.state.hundredDays?.cerrado));
  const travelling = useGameStore((s) => Boolean(s.activeSave?.state.pontificate?.viaje));
  const ended = useGameStore((s) => s.activeSave?.state.pontificate?.fin ?? null);
  const error = useGameStore((s) => s.error);
  const clearError = useGameStore((s) => s.clearError);

  // Cada pantalla se abre por su encabezado, no donde quedó la anterior.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view, stage, act, turn, deskOpen, deskClosed, travelling, ended]);

  const inGame = view === 'GAME' && stage !== null;
  let Screen: (() => React.ReactNode) | null = null;
  if (inGame) {
    if (act === 'ACT_1_CONCLAVE') Screen = STAGE_SCREENS[stage];
    else if (act === 'EPILOGUE') Screen = EpilogueScreen;
    else if (act === 'ACT_3_PONTIFICATE') Screen = PontificateScreen;
    else if (!deskOpen) Screen = HundredDaysScreen;
    else Screen = deskClosed ? BalanceScreen : DeskScreen;
  }

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view === 'TITLE' || !stage ? (cruzado ? 'TITLE' : 'UMBRAL') : `${act}-${stage}-${turn}-${deskOpen}-${deskClosed}-${travelling}-${ended}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {Screen ? (
            <Screen />
          ) : cruzado ? (
            <TitleScreen />
          ) : (
            <ThresholdScreen
              onEnter={() => {
                umbralCruzado = true;
                setCruzado(true);
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <CardinalSheet />
      <CheatMenu />

      <Dialog
        open={error !== null}
        onClose={clearError}
        title="Aviso"
        actions={
          <Button variant="primario" onClick={clearError}>
            Entendido
          </Button>
        }
      >
        <p role="alert">{error}</p>
      </Dialog>
    </>
  );
}
