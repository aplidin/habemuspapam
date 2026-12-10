import { useEffect, useState } from 'react';
import { content, devTexts as t, metricLabels } from '@data/index';
import {
  blessMetrics,
  calmWorld,
  clearTroubles,
  decipherAll,
  fillPurse,
  fillTreasury,
  friendlyCollege,
  godMode,
  healPope,
  loyalCuria,
  refillTime,
  rejuvenate,
  resetLimits,
  ringPhone,
  setMetric,
  summonWayward,
  wakeFraternity,
} from '@engine/rules/cheats';
import { METRIC_IDS, SAVE_SCHEMA_VERSION, type GameState, type MetricId } from '@engine/types';
import { fill } from '@ui/format';
import { useDev } from '@store/devStore';
import { useGameStore } from '@store/gameStore';
import { useBusy } from '@ui/hooks/useBusy';
import { Button } from './Button';
import { Dialog } from './Dialog';

type Trick = keyof typeof t.acciones;

const TRICKS: Record<Trick, (state: GameState) => GameState> = {
  indicadores: blessMetrics,
  salud: healPope,
  curia: loyalCuria,
  colegio: friendlyCollege,
  mundo: calmWorld,
  lios: clearTroubles,
  tesoro: (state) => fillTreasury(state, content),
  bolsa: (state) => fillPurse(state, content),
  limites: (state) => resetLimits(state, content),
  despachos: decipherAll,
  tiempo: (state) => refillTime(state, content),
  joven: rejuvenate,
  discolo: summonWayward,
  fraternidad: (state) => wakeFraternity(state, content),
  telefono: (state) => ringPhone(state, content),
};

const GROUPS: { id: keyof typeof t.grupos; trucos: Trick[] }[] = [
  { id: 'favor', trucos: ['indicadores', 'salud', 'curia', 'colegio', 'mundo', 'lios'] },
  { id: 'hacienda', trucos: ['tesoro', 'bolsa', 'limites', 'despachos'] },
  { id: 'tiempo', trucos: ['tiempo', 'joven'] },
  { id: 'provocar', trucos: ['discolo', 'fraternidad', 'telefono'] },
];

/** Menú de desarrollo oculto: se abre con diez toques en el letrero del escritorio. */
export function CheatMenu() {
  const { open, godMode: god, setOpen, setGodMode } = useDev();
  const save = useGameStore((s) => s.activeSave);
  const commit = useGameStore((s) => s.commit);
  const endWeek = useGameStore((s) => s.endWeek);
  const endQuarter = useGameStore((s) => s.endQuarter);
  const [copied, setCopied] = useState<'si' | 'no' | null>(null);
  const [values, setValues] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const [busy, run] = useBusy();
  const metrics = save?.state.world.metrics;

  useEffect(() => {
    if (open && metrics) setValues({ ...metrics });
    if (open) {
      setDone(false);
      setCopied(null);
    }
    // Solo al abrir: mientras está abierto, los deslizadores mandan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!save || !metrics) return null;
  const quarter = save.state.world.act === 'ACT_3_PONTIFICATE';
  const governing = quarter ? Boolean(save.state.pontificate && !save.state.pontificate.fin && !save.state.pontificate.viaje) : Boolean(save.state.hundredDays);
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

      {done && (
        <p role="status" className="mt-3 text-sm font-semibold text-[#2f5a3a]">
          {t.hecho}
        </p>
      )}

      {GROUPS.map((group) => (
        <section key={group.id}>
          <h4 className="mt-4 font-titulo text-sm font-bold">{t.grupos[group.id]}</h4>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {group.trucos.map((trick) => (
              <Button key={trick} variant="tinta" disabled={busy} onClick={() => apply(TRICKS[trick])}>
                {t.acciones[trick]}
              </Button>
            ))}
            {group.id === 'tiempo' && governing && (
              <Button
                variant="tinta"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await (quarter ? endQuarter() : endWeek());
                    setDone(true);
                  })
                }
              >
                {quarter ? t.cerrarPeriodo.trimestre : t.cerrarPeriodo.semana}
              </Button>
            )}
          </div>
        </section>
      ))}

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
      </div>

      <h4 className="mt-4 font-titulo text-sm font-bold">{t.estado}</h4>
      <p className="mt-1 break-words font-cifra text-xs text-tinta/80">
        {fill(t.estadoLinea, { acto: save.state.world.act, turno: save.state.world.turn, semilla: save.state.rngSeed, version: SAVE_SCHEMA_VERSION })}
      </p>
      <div className="mt-2">
        <Button
          variant="tinta"
          onClick={() => {
            const text = JSON.stringify(save, null, 2);
            const copy = navigator.clipboard?.writeText(text);
            if (!copy) setCopied('no');
            else copy.then(() => setCopied('si')).catch(() => setCopied('no'));
          }}
        >
          {t.copiar}
        </Button>
        {copied && (
          <span role="status" className="ml-3 text-sm">
            {copied === 'si' ? t.copiado : t.sinPortapapeles}
          </span>
        )}
      </div>
    </Dialog>
  );
}
