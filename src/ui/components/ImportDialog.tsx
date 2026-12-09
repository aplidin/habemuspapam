import { useEffect, useState } from 'react';
import { ACT_LABELS, describeProgress } from '@engine/narrative/descriptors';
import { summarize } from '@engine/save';
import { SLOT_IDS, type SaveGame, type SlotId, type SlotSummaries } from '@engine/types';
import { Button } from './Button';
import { Dialog } from './Dialog';

const ROMAN: Record<SlotId, string> = { 1: 'I', 2: 'II', 3: 'III' };

interface ImportDialogProps {
  /** Partida ya validada, pendiente de destino; `null` cierra el diálogo. */
  save: SaveGame | null;
  slots: SlotSummaries;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (slot: SlotId) => void;
}

/** Elige en qué ranura se deposita una partida importada. */
export function ImportDialog({ save, slots, busy, onCancel, onConfirm }: ImportDialogProps) {
  const firstFree = SLOT_IDS.find((slot) => slots[slot] === null) ?? null;
  const [target, setTarget] = useState<SlotId | null>(firstFree);

  // Cada archivo nuevo propone de entrada la primera ranura libre.
  useEffect(() => {
    if (save) setTarget(firstFree);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save]);

  const summary = save ? summarize(save) : null;
  const overwrites = target !== null && slots[target] !== null;

  return (
    <Dialog
      open={save !== null}
      onClose={onCancel}
      title="Importar partida"
      actions={
        <>
          <Button variant="tinta" onClick={onCancel} disabled={busy}>
            Cancelar
          </Button>
          <Button
            variant="primario"
            disabled={busy || target === null}
            onClick={() => target !== null && onConfirm(target)}
          >
            {overwrites && target !== null
              ? `Sobrescribir la ranura ${ROMAN[target]}`
              : 'Importar'}
          </Button>
        </>
      }
    >
      {summary && (
        <p className="text-sm">
          <strong className="font-titulo">{summary.protagonista ?? 'Cardenal aún sin nombre'}</strong>
          <br />
          {ACT_LABELS[summary.act]} · {describeProgress(summary, summary.stage)}
        </p>
      )}

      <fieldset className="mt-4">
        <legend className="font-titulo text-sm font-bold tracking-wide">Ranura de destino</legend>
        <div className="mt-2 space-y-2">
          {SLOT_IDS.map((slot) => {
            const occupant = slots[slot];
            const selected = target === slot;
            return (
              <label
                key={slot}
                className={[
                  'flex min-h-[44px] cursor-pointer items-center gap-3 rounded-sm border px-3 py-2 text-sm',
                  selected ? 'border-purpura bg-purpura/10' : 'border-tinta/25 hover:bg-tinta/5',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="ranura-destino"
                  className="h-4 w-4 accent-[#7A1C24]"
                  checked={selected}
                  onChange={() => setTarget(slot)}
                />
                <span>
                  <span className="font-titulo font-semibold">Ranura {ROMAN[slot]}</span>
                  <span className="text-tinta/75">
                    {' · '}
                    {occupant
                      ? `ocupada por ${occupant.protagonista ?? 'un cardenal sin nombre'}`
                      : 'vacía'}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {overwrites && (
        <p role="alert" className="mt-3 text-sm text-purpura">
          La partida que ocupa esta ranura se perderá. Expórtala antes si quieres conservarla.
        </p>
      )}
    </Dialog>
  );
}
