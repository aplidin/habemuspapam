import { useEffect, useState } from 'react';
import { content, devTexts as t, metricLabels } from '@data/index';
import {
  blessMetrics,
  calmWorld,
  clearTroubles,
  fillPurse,
  friendlyCollege,
  godMode,
  healPope,
  loyalCuria,
  refillTime,
  setMetric,
} from '@engine/rules/cheats';
import { METRIC_IDS, type GameState, type MetricId } from '@engine/types';
import { useDev } from '@store/devStore';
import { useGameStore } from '@store/gameStore';
import { useBusy } from '@ui/hooks/useBusy';
import { Button } from './Button';
import { Dialog } from './Dialog';

type Trick = keyof typeof t.acciones;

const TRICKS: Record<Trick, (state: GameState) => GameState> = {
  indicadores: blessMetrics,
  salud: healPope,
  tiempo: (state) => refillTime(state, content),
  bolsa: (state) => fillPurse(state, content),
  curia: loyalCuria,
  colegio: friendlyCollege,
  mundo: calmWorld,
  lios: clearTroubles,
};

/** Menú de desarrollo oculto: se abre con diez toques en el icono del breviario. */
export function CheatMenu() {
  const { open, godMode: god, setOpen, setGodMode } = useDev();
  const save = useGameStore((s) => s.activeSave);
  const commit = useGameStore((s) => s.commit);
  const [values, setValues] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const [busy, run] = useBusy();
  const metrics = save?.state.world.metrics;

  useEffect(() => {
    if (open && metrics) setValues({ ...metrics });
    if (open) setDone(false);
    // Solo al abrir: mientras está abierto, los deslizadores mandan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!save || !metrics) return null;
  const apply = (recipe: (state: GameState) => GameState) =>
    run(async () => {
      await commit(recipe);
      setDone(true);
    });

  return (
    <Dialog
      open={open}
      onClose={() => setOpen(false)}
      title={t.titulo}
      wide
      actions={
        <Button variant="tinta" onClick={() => setOpen(false)}>
          {t.cerrar}
        </Button>
      }
    >
      <p className="text-sm leading-relaxed text-tinta/80">{t.nota}</p>

      <label className={`mt-3 flex min-h-[44px] cursor-pointer items-start gap-3 rounded-sm border px-4 py-3 text-sm ${god ? 'border-purpura bg-purpura/10' : 'border-tinta/25'}`}>
        <input
          type="checkbox"
          className="mt-1 h-4 w-4 accent-[#7A1C24]"
          checked={god}
          disabled={busy}
          onChange={(event) => {
            setGodMode(event.target.checked);
            if (event.target.checked) apply((state) => godMode(state, content));
          }}
        />
        <span>
          <span className="block font-titulo font-bold">{t.dios}</span>
          <span className="block leading-relaxed">{t.diosNota}</span>
        </span>
      </label>

      <h4 className="mt-4 font-titulo text-sm font-bold">{t.trucos}</h4>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {(Object.keys(TRICKS) as Trick[]).map((trick) => (
          <Button key={trick} variant="tinta" disabled={busy} onClick={() => apply(TRICKS[trick])}>
            {t.acciones[trick]}
          </Button>
        ))}
      </div>

      <h4 className="mt-4 font-titulo text-sm font-bold">{t.ajustar}</h4>
      <ul className="mt-1 space-y-2 text-sm">
        {METRIC_IDS.map((id: MetricId) => (
          <li key={id}>
            <label className="flex items-center gap-3">
              <span className="w-40 shrink-0 leading-tight">{metricLabels[id].nombre}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={values[id] ?? metrics[id]}
                onChange={(event) => setValues((v) => ({ ...v, [id]: Number(event.target.value) }))}
                className="h-11 min-w-0 flex-1 accent-[#7A1C24]"
              />
              <span className="w-8 shrink-0 text-right font-cifra">{values[id] ?? metrics[id]}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-2">
        <Button
          disabled={busy}
          onClick={() =>
            apply((state) => METRIC_IDS.reduce((next, id) => setMetric(next, id, values[id] ?? next.world.metrics[id]), state))
          }
        >
          {t.aplicar}
        </Button>
        {done && (
          <span role="status" className="ml-3 text-sm font-semibold text-[#2f5a3a]">
            {t.hecho}
          </span>
        )}
      </div>
    </Dialog>
  );
}
