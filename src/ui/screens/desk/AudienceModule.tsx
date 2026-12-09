import { useId, useState } from 'react';
import { audienceTexts, blocLabels, content } from '@data/index';
import { describeAffinity } from '@engine/narrative/descriptors';
import { CURIA_POSTS, type GameState } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dialog } from '@ui/components/Dialog';
import { Dossier } from '@ui/components/Dossier';
import { useBusy } from '@ui/hooks/useBusy';

/** Audiencias privadas: el visitante de la semana y los cardenales que el Papa llama. */
export function AudienceModule({ state }: { state: GameState }) {
  const grantAudience = useGameStore((s) => s.grantAudience);
  const summonCardinal = useGameStore((s) => s.summonCardinal);
  const [receiving, setReceiving] = useState(false);
  const [stance, setStance] = useState<string | null>(null);
  const [summoned, setSummoned] = useState('');
  const [busy, run] = useBusy();
  const selectId = useId();
  const desk = state.hundredDays;
  if (!desk) return null;

  const visitor = content.audiences.find((a) => a.id === desk.audiencia) ?? null;
  const noTime = desk.bloques <= 0;
  const prefects = new Set(CURIA_POSTS.map((p) => state.world.curiaAppointments[p].titularId));
  const available = state.world.collegeOfCardinals.filter((c) => !desk.cardenalesRecibidos.includes(c.id));
  const pick = available.some((c) => c.id === summoned) ? summoned : (available[0]?.id ?? '');

  return (
    <Dossier title={audienceTexts.titulo}>
      {visitor ? (
        <div>
          <p className="font-cifra text-xs font-semibold text-purpura">{audienceTexts.espera}</p>
          <p className="font-titulo text-base font-bold leading-snug">{visitor.visitante}</p>
          <p className="mt-1 text-sm leading-relaxed">{visitor.texto}</p>
          <div className="mt-3">
            <Button
              disabled={noTime || busy}
              onClick={() => {
                setStance(null);
                setReceiving(true);
              }}
            >
              {audienceTexts.recibir}
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-sm italic text-tinta/75">{audienceTexts.nadie}</p>
      )}

      <div className="mt-4 border-t border-tinta/15 pt-4">
        <label htmlFor={selectId} className="font-titulo text-sm font-bold tracking-wide">
          {audienceTexts.cardenal}
        </label>
        <p className="text-sm text-tinta/75">{audienceTexts.cardenalNota}</p>
        <select
          id={selectId}
          value={pick}
          onChange={(event) => setSummoned(event.target.value)}
          className="mt-2 block min-h-[44px] w-full rounded-sm border border-tinta/30 bg-white/60 px-3 py-2 text-base text-tinta"
        >
          {available.map((cardinal) => (
            <option key={cardinal.id} value={cardinal.id}>
              {cardinal.nombre} · {blocLabels[cardinal.bloque].nombre}
              {prefects.has(cardinal.id) ? ` · ${audienceTexts.prefecto}` : ''} · te mira{' '}
              {describeAffinity(cardinal.afinidadJugador).etiqueta}
            </option>
          ))}
        </select>
        <div className="mt-2">
          <Button
            variant="tinta"
            disabled={noTime || busy || pick === ''}
            onClick={() => run(() => summonCardinal(pick))}
          >
            {audienceTexts.cardenalLlamar}
          </Button>
        </div>
      </div>

      <Dialog
        open={receiving && visitor !== null}
        onClose={() => setReceiving(false)}
        title={visitor?.visitante ?? ''}
        wide
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setReceiving(false)}>
              {audienceTexts.noRecibir}
            </Button>
            <Button
              disabled={!stance || noTime || busy}
              onClick={() =>
                stance &&
                run(async () => {
                  await grantAudience(stance);
                  setReceiving(false);
                })
              }
            >
              {audienceTexts.recibir}
            </Button>
          </>
        }
      >
        {visitor && (
          <>
            <p className="leading-relaxed">{visitor.texto}</p>
            <fieldset className="mt-4">
              <legend className="sr-only">Cómo recibirle</legend>
              <div className="space-y-2">
                {visitor.opciones.map((option) => (
                  <ChoiceCard
                    key={option.id}
                    name="actitud"
                    value={option.id}
                    checked={stance === option.id}
                    onSelect={() => setStance(option.id)}
                    title={option.titulo}
                  >
                    {option.texto}
                  </ChoiceCard>
                ))}
              </div>
            </fieldset>
          </>
        )}
      </Dialog>
    </Dossier>
  );
}
