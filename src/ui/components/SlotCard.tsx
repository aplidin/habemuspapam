import { motion } from 'framer-motion';
import { Download, Feather, Play, Trash2, TriangleAlert } from 'lucide-react';
import { titleTexts } from '@data/index';
import { ACT_LABELS, describeProgress } from '@engine/narrative/descriptors';
import type { SaveSummary, SlotId } from '@engine/types';
import { Button } from './Button';

const ROMAN: Record<SlotId, string> = { 1: 'I', 2: 'II', 3: 'III' };

const dateFormat = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short' });

interface SlotCardProps {
  slot: SlotId;
  summary: SaveSummary | null;
  damaged: boolean;
  lastPlayed: boolean;
  disabled: boolean;
  index: number;
  onNew: () => void;
  onContinue: () => void;
  onExport: () => void;
  onDelete: () => void;
}

/** Una ranura del archivo: carpeta de pergamino con su sello de lacre. */
export function SlotCard({
  slot,
  summary,
  damaged,
  lastPlayed,
  disabled,
  index,
  onNew,
  onContinue,
  onExport,
  onDelete,
}: SlotCardProps) {
  const headingId = `ranura-${slot}`;

  return (
    <motion.article
      aria-labelledby={headingId}
      className="documento relative flex flex-col p-5"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15 + index * 0.1, ease: 'easeOut' }}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 id={headingId} className="font-titulo text-base font-bold tracking-wide">
            Ranura {ROMAN[slot]}
          </h3>
          {lastPlayed && summary && (
            <p className="font-cifra text-xs font-medium text-purpura">Última partida jugada</p>
          )}
        </div>
        {/* Sello de lacre con el número de la ranura. */}
        <span
          aria-hidden="true"
          className={[
            'grid h-11 w-11 shrink-0 place-items-center rounded-full font-titulo text-sm font-bold',
            summary
              ? 'bg-purpura text-pergamino shadow-[inset_0_-3px_6px_rgba(0,0,0,0.35),0_2px_4px_rgba(0,0,0,0.3)]'
              : 'border border-dashed border-tinta/35 text-tinta/50',
          ].join(' ')}
        >
          {ROMAN[slot]}
        </span>
      </header>

      <div className="mt-4 flex-1">
        {damaged ? (
          <p className="flex items-start gap-2 text-sm leading-relaxed">
            <TriangleAlert size={18} className="mt-0.5 shrink-0 text-purpura" aria-hidden="true" />
            Los datos de esta ranura están dañados y no pueden abrirse. Puedes borrarla o importar
            un respaldo sobre ella.
          </p>
        ) : summary ? (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="sr-only">Protagonista</dt>
              <dd className="font-titulo text-lg font-semibold leading-snug">
                {summary.protagonista ?? 'Cardenal aún sin nombre'}
              </dd>
            </div>
            <div>
              <dt className="sr-only">Momento</dt>
              <dd>
                {ACT_LABELS[summary.act]}
                <br />
                <span className="text-tinta/75">{describeProgress(summary, summary.stage)}</span>
              </dd>
            </div>
            <div className="font-cifra text-xs text-tinta/70">
              <dt className="inline">Guardada el </dt>
              <dd className="inline">
                <time dateTime={summary.updatedAt}>
                  {dateFormat.format(new Date(summary.updatedAt))}
                </time>
              </dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm italic text-tinta/70">{titleTexts.ranuraVacia}</p>
        )}
      </div>

      <div className="mt-5 space-y-2">
        {summary && !damaged ? (
          <>
            <Button
              block
              disabled={disabled}
              onClick={onContinue}
              icon={<Play size={16} aria-hidden="true" />}
              aria-label={`Continuar la partida de la ranura ${ROMAN[slot]}`}
            >
              Continuar
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="tinta"
                disabled={disabled}
                onClick={onExport}
                icon={<Download size={16} aria-hidden="true" />}
                aria-label={`Exportar la ranura ${ROMAN[slot]} a un archivo`}
              >
                Exportar
              </Button>
              <Button
                variant="peligro"
                disabled={disabled}
                onClick={onDelete}
                icon={<Trash2 size={16} aria-hidden="true" />}
                aria-label={`Borrar la ranura ${ROMAN[slot]}`}
              >
                Borrar
              </Button>
            </div>
          </>
        ) : damaged ? (
          <Button
            block
            variant="peligro"
            disabled={disabled}
            onClick={onDelete}
            icon={<Trash2 size={16} aria-hidden="true" />}
            aria-label={`Borrar la ranura ${ROMAN[slot]}`}
          >
            Borrar ranura
          </Button>
        ) : (
          <Button
            block
            disabled={disabled}
            onClick={onNew}
            icon={<Feather size={16} aria-hidden="true" />}
            aria-label={`Nueva partida en la ranura ${ROMAN[slot]}`}
          >
            Nueva partida
          </Button>
        )}
      </div>
    </motion.article>
  );
}
