import { glossary } from '@data/index';
import { Button } from './Button';
import { Dialog } from './Dialog';

const SORTED = [...glossary].sort((a, b) => a.termino.localeCompare(b.termino, 'es'));

/** Glosario completo, consultable desde cualquier pantalla. */
export function GlossaryDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Glosario vaticano"
      wide
      actions={
        <Button variant="tinta" onClick={onClose}>
          Cerrar
        </Button>
      }
    >
      <dl className="space-y-4">
        {SORTED.map((entry) => (
          <div key={entry.id}>
            <dt lang={entry.lengua} className="font-titulo text-sm font-bold tracking-wide text-purpura">
              {entry.termino}
            </dt>
            <dd className="mt-0.5 text-sm leading-relaxed">{entry.definicion}</dd>
          </div>
        ))}
      </dl>
    </Dialog>
  );
}
