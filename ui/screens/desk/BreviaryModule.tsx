import { SecretBook } from '@ui/components/SecretBook';
import { BedDouble, Church } from 'lucide-react';
import { content, creationTexts, deskTexts } from '@data/index';
import { type GameState } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { CharacterSheet } from '@ui/components/CharacterSheet';
import { Dossier } from '@ui/components/Dossier';
import { MetricList } from '@ui/components/MetricList';
import { fill } from '@ui/format';
import { reportLine } from '@ui/report';
import { useBusy } from '@ui/hooks/useBusy';

/** Texto de los bloques de tiempo que quedan. */
export function blocksText(blocks: number): string {
  if (blocks <= 0) return deskTexts.bloques.cero;
  return blocks === 1 ? deskTexts.bloques.uno : fill(deskTexts.bloques.varios, { n: blocks });
}

/** Seis sellos: llenos los bloques que quedan, vacíos los gastados. */
export function BlockSeals({ left, total }: { left: number; total: number }) {
  return (
    <span aria-hidden="true" className="inline-flex gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-3.5 w-3.5 rounded-full ${i < left ? 'bg-purpura shadow-[inset_0_-2px_3px_rgba(0,0,0,0.35)]' : 'border border-dashed border-tinta/40'}`}
        />
      ))}
    </span>
  );
}

/** Breviario y agenda: tiempo, oración, descanso y parte de la semana. */
export function BreviaryModule({ state }: { state: GameState }) {
  const prayAtDesk = useGameStore((s) => s.prayAtDesk);
  const restAtDesk = useGameStore((s) => s.restAtDesk);
  const [busy, run] = useBusy();
  const desk = state.hundredDays;
  const { player, world } = state;
  if (!desk || !player) return null;

  const noTime = desk.bloques <= 0;
  const background = content.creation.trasfondos.find((b) => b.id === player.trasfondo);
  const sheet = { ...player, nombreSecular: player.nombrePontificio ?? player.nombreSecular };

  return (
    <div className="space-y-4">
      <Dossier title={deskTexts.breviario}>
        <SecretBook />
        <p role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
          <BlockSeals left={desk.bloques} total={content.desk.bloquesPorSemana} />
          {blocksText(desk.bloques)}
        </p>
        <div className="mt-4 space-y-3">
          <div>
            <Button
              block
              variant="tinta"
              disabled={noTime || busy}
              onClick={() => run(prayAtDesk)}
              icon={<Church size={16} aria-hidden="true" />}
            >
              {deskTexts.orar}
            </Button>
            <p className="mt-1 text-sm text-tinta/75">
              {desk.oracion ? deskTexts.oracionHecha : deskTexts.orarNota}
            </p>
          </div>
          <div>
            <Button
              block
              variant="tinta"
              disabled={noTime || busy}
              onClick={() => run(restAtDesk)}
              icon={<BedDouble size={16} aria-hidden="true" />}
            >
              {deskTexts.descansar}
            </Button>
            <p className="mt-1 text-sm text-tinta/75">{deskTexts.descansarNota}</p>
          </div>
        </div>
      </Dossier>

      <Dossier title={deskTexts.parte} index={1}>
        {world.turn === 1 ? (
          <p className="text-sm italic text-tinta/75">{deskTexts.partePrimera}</p>
        ) : desk.parte.length === 0 ? (
          <p className="text-sm italic text-tinta/75">{deskTexts.parteVacio}</p>
        ) : (
          <ul className="space-y-2 text-sm leading-relaxed">
            {desk.parte.map((entry, index) => (
              <li key={index}>{reportLine(entry, state)}</li>
            ))}
          </ul>
        )}
      </Dossier>

      <Dossier title={deskTexts.iglesia} index={2}>
        <MetricList metrics={world.metrics} />
      </Dossier>

      <Dossier title={deskTexts.papa} index={3}>
        <CharacterSheet
          player={sheet}
          trayectoria={background?.nombre ?? ''}
          sinNombre={creationTexts.sinNombre}
        />
      </Dossier>
    </div>
  );
}
