import { BookOpen, DoorOpen } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { sceneTexts } from '@data/index';
import { useGameStore } from '@store/gameStore';
import { DEPTH, useBackLayer } from '@ui/hooks/backStack';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { GlossaryDialog } from './GlossaryDialog';
import { RichText } from './RichText';
import { Scene, type SceneId } from '@ui/art/Scene';

interface GameScreenProps {
  antetitulo: string;
  titulo: string;
  proemio: string;
  children: ReactNode;
  /** Nota final sobre el fondo oscuro, antes de los botones. */
  nota?: string;
  /** Acción principal de la pantalla, junto a «Guardar y volver». */
  accion?: ReactNode;
  /** Barra fija al pie en móvil (pestañas de módulo). */
  barra?: ReactNode;
  /** Ilustración de la escena, junto al título. */
  escena?: SceneId;
  humo?: 'blanca' | 'negra';
  /** Hace de la ilustración un botón sin aspecto de botón; `rotulo` es su nombre accesible. */
  alTocarEscena?: { rotulo: string; accion: () => void };
}

/** Marco común de las pantallas de juego: encabezado, contenido y pie. */
export function GameScreen({
  antetitulo,
  titulo,
  proemio,
  children,
  nota,
  accion,
  barra,
  escena,
  humo,
  alTocarEscena,
}: GameScreenProps) {
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const [leaving, setLeaving] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  // Con todo cerrado, «atrás» no abandona la partida: pregunta antes.
  useBackLayer(!asking, () => setAsking(true), DEPTH.juego);
  const leave = () => {
    setLeaving(true);
    void returnToTitle().finally(() => setLeaving(false));
  };

  return (
    <main
      className={`mx-auto w-full max-w-7xl px-4 ${barra ? 'pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-6' : 'pb-[max(1.5rem,env(safe-area-inset-bottom))]'} pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-8 lg:px-10`}
    >
      <header>
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 max-w-3xl">
            <p className="font-lectura text-sm italic text-oro sm:text-base">{antetitulo}</p>
            <h1 className="mt-1 font-titulo text-3xl font-bold leading-tight text-papal sm:text-4xl">
              {titulo}
            </h1>
          </div>
          {escena && !alTocarEscena && (
            <Scene id={escena} {...(humo ? { humo } : {})} className="w-20 shrink-0 sm:w-28 lg:w-36" />
          )}
          {escena && alTocarEscena && (
            <button
              type="button"
              aria-label={alTocarEscena.rotulo}
              onClick={alTocarEscena.accion}
              className="shrink-0 cursor-default rounded-t-full outline-none ring-oro focus-visible:ring-2"
            >
              <Scene id={escena} {...(humo ? { humo } : {})} className="w-20 sm:w-28 lg:w-36" />
            </button>
          )}
        </div>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-papal/85">
          <RichText text={proemio} />
        </p>
      </header>

      <div className="mt-8">{children}</div>

      <footer className="mt-8">
        <div className="filete" />
        {nota && (
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-papal/75">
            <RichText text={nota} />
          </p>
        )}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          {accion}
          <Button
            variant="fantasma"
            disabled={leaving}
            icon={<DoorOpen size={16} aria-hidden="true" />}
            onClick={leave}
          >
            Guardar y volver al título
          </Button>
          <Button
            variant="velado"
            onClick={() => setGlossaryOpen(true)}
            icon={<BookOpen size={16} aria-hidden="true" />}
          >
            Glosario vaticano
          </Button>
        </div>
      </footer>

      {barra}
      <Dialog
        open={asking}
        onClose={() => setAsking(false)}
        title={sceneTexts.salir.titulo}
        actions={
          <>
            <Button variant="tinta" disabled={leaving} onClick={() => setAsking(false)}>
              {sceneTexts.salir.seguir}
            </Button>
            <Button disabled={leaving} onClick={leave}>
              {sceneTexts.salir.confirmar}
            </Button>
          </>
        }
      >
        <p>{sceneTexts.salir.texto}</p>
      </Dialog>
      <GlossaryDialog open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </main>
  );
}
