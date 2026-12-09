import { motion } from 'framer-motion';
import { BookOpen, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { titleTexts } from '@data/index';
import { readSaveFile } from '@engine/save';
import { SLOT_IDS, type SaveGame, type SlotId } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { Dialog } from '@ui/components/Dialog';
import { SedeVacanteEmblem } from '@ui/art/SedeVacanteEmblem';
import { Scene } from '@ui/art/Scene';
import { GlossaryDialog } from '@ui/components/GlossaryDialog';
import { ImportDialog } from '@ui/components/ImportDialog';
import { OfflineBadge } from '@ui/components/OfflineBadge';
import { RichText } from '@ui/components/RichText';
import { SlotCard } from '@ui/components/SlotCard';

const ROMAN: Record<SlotId, string> = { 1: 'I', 2: 'II', 3: 'III' };

export function TitleScreen() {
  const slots = useGameStore((s) => s.slots);
  const damagedSlots = useGameStore((s) => s.damagedSlots);
  const slotsLoaded = useGameStore((s) => s.slotsLoaded);
  const lastPlayedSlot = useGameStore((s) => s.lastPlayedSlot);
  const refreshSlots = useGameStore((s) => s.refreshSlots);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueGame = useGameStore((s) => s.continueGame);
  const deleteSlot = useGameStore((s) => s.deleteSlot);
  const exportSlot = useGameStore((s) => s.exportSlot);
  const importIntoSlot = useGameStore((s) => s.importIntoSlot);

  const [busy, setBusy] = useState(false);
  const [slotToDelete, setSlotToDelete] = useState<SlotId | null>(null);
  const [pendingImport, setPendingImport] = useState<SaveGame | null>(null);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void refreshSlots();
  }, [refreshSlots]);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    try {
      await task();
    } finally {
      setBusy(false);
    }
  };

  const onFileChosen = async (file: File | undefined) => {
    if (!file) return;
    await run(async () => {
      const result = await readSaveFile(file);
      if (result.ok) setPendingImport(result.value);
      else useGameStore.setState({ error: result.error });
    });
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-8 lg:px-10">
      <motion.header
        className="flex flex-col items-center gap-6 text-center lg:flex-row lg:items-center lg:gap-12 lg:text-left"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9 }}
      >
        <Scene id="sixtina" humo="blanca" className="w-40 shrink-0 sm:w-48 lg:w-60" />
        <div className="max-w-2xl">
          <div className="inline-flex flex-col items-center">
            <SedeVacanteEmblem titulo={titleTexts.emblema} className="mb-2 h-20 w-auto sm:h-24" />
            <p lang="la" className="font-lectura text-base italic text-oro sm:text-lg">
              {titleTexts.antetitulo}
            </p>
          </div>
          <h1
            lang="la"
            className="mt-8 bg-gradient-to-b from-[#F1D68A] via-[#C5A059] to-[#5E4413] bg-clip-text pb-1 font-titulo text-[2.5rem] font-bold leading-none tracking-wide text-transparent [filter:drop-shadow(0_0_1px_rgba(255,255,255,0.9))_drop-shadow(0_0_10px_rgba(255,255,255,0.35))] sm:mt-10 sm:text-6xl lg:text-7xl"
          >
            {titleTexts.titulo}
          </h1>
          <p className="mt-3 font-lectura text-lg text-papal/80 sm:text-xl">{titleTexts.subtitulo}</p>
          <p className="mt-5 text-base leading-relaxed text-papal/85 sm:text-lg">
            <RichText text={titleTexts.proemio} />
          </p>
        </div>
      </motion.header>

      <section aria-labelledby="archivo" className="mt-10">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 id="archivo" className="font-titulo text-lg font-semibold tracking-wide text-oro">
            {titleTexts.archivo}
          </h2>
          <p className="text-sm text-papal/65">{titleTexts.archivoNota}</p>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3" aria-busy={!slotsLoaded}>
          {slotsLoaded
            ? SLOT_IDS.map((slot, index) => (
                <SlotCard
                  key={slot}
                  slot={slot}
                  index={index}
                  summary={slots[slot]}
                  damaged={damagedSlots.includes(slot)}
                  lastPlayed={lastPlayedSlot === slot}
                  disabled={busy}
                  onNew={() => void run(() => startNewGame(slot))}
                  onContinue={() => void run(() => continueGame(slot))}
                  onExport={() => void run(() => exportSlot(slot))}
                  onDelete={() => setSlotToDelete(slot)}
                />
              ))
            : SLOT_IDS.map((slot) => (
                <div key={slot} className="h-52 rounded-sm border border-oro/15 bg-piedra/60" />
              ))}
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Button
            variant="fantasma"
            disabled={busy || !slotsLoaded}
            onClick={() => fileInput.current?.click()}
            icon={<Upload size={16} aria-hidden="true" />}
          >
            Importar partida (.json)
          </Button>
          <Button
            variant="velado"
            onClick={() => setGlossaryOpen(true)}
            icon={<BookOpen size={16} aria-hidden="true" />}
          >
            Glosario vaticano
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Se vacía para poder elegir el mismo archivo dos veces seguidas.
              event.target.value = '';
              void onFileChosen(file);
            }}
          />
        </div>
      </section>

      <footer className="mt-auto pt-10">
        <div className="filete" />
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <OfflineBadge />
          <p className="text-sm italic text-papal/60">
            <span lang="la">{titleTexts.cita}</span>{' '}
            <span className="font-cifra text-xs not-italic">({titleTexts.citaFuente})</span>
          </p>
        </div>
      </footer>

      <Dialog
        open={slotToDelete !== null}
        onClose={() => setSlotToDelete(null)}
        title={slotToDelete !== null ? `Borrar la ranura ${ROMAN[slotToDelete]}` : 'Borrar ranura'}
        actions={
          <>
            <Button variant="tinta" onClick={() => setSlotToDelete(null)} disabled={busy}>
              Conservar
            </Button>
            <Button
              variant="primario"
              disabled={busy}
              onClick={() => {
                const slot = slotToDelete;
                if (slot === null) return;
                void run(async () => {
                  await deleteSlot(slot);
                  setSlotToDelete(null);
                });
              }}
            >
              Borrar para siempre
            </Button>
          </>
        }
      >
        <p>
          La partida se eliminará de este dispositivo y no podrá recuperarse. Si quieres
          conservarla, expórtala antes a un archivo.
        </p>
      </Dialog>

      <ImportDialog
        save={pendingImport}
        slots={slots}
        busy={busy}
        onCancel={() => setPendingImport(null)}
        onConfirm={(slot) => {
          const save = pendingImport;
          if (!save) return;
          void run(async () => {
            await importIntoSlot(save, slot);
            setPendingImport(null);
          });
        }}
      />

      <GlossaryDialog open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </main>
  );
}
