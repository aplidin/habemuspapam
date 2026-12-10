import { content, dispatchTexts as t, regionLabels, regionShortLabels } from '@data/index';
import { describeLevel, describeRisk } from '@engine/narrative/descriptors';
import { dispatchFor, dispatchesLeft, isInformed } from '@engine/rules/info';
import { REGION_IDS, REGION_STATS, type GameState, type RegionId } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { HolySeeEmblem } from '@ui/art/HolySeeEmblem';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

const trend = (sign: number): string => (sign > 0 ? t.tendencia.sube : sign < 0 ? t.tendencia.baja : t.tendencia.igual);

export function Opened({ state, region }: { state: GameState; region: RegionId }) {
  const dispatch = dispatchFor(state, region, content);
  const safety = describeLevel(dispatch.seguridad);
  const politics = describeRisk(dispatch.tensionPolitica);
  const advice = content.regionActions.find((a) => a.id === dispatch.consejo);

  return (
    <div className="mt-2 space-y-2 text-sm leading-relaxed">
      <ul>
        <li>
          {t.seguridad}: <span className={TONE_CLASS[safety.tono]}>{safety.etiqueta}</span>.
        </li>
        <li>
          {t.tensionPolitica}: <span className={TONE_CLASS[politics.tono]}>{politics.etiqueta}</span>.
        </li>
        {REGION_STATS.map((stat) => (
          <li key={stat}>
            {t.indicadores[stat]}: {trend(dispatch.tendencias[stat])}.
          </li>
        ))}
      </ul>
      <p>
        <span className="font-titulo text-xs font-bold text-tinta/70">{t.pronostico}: </span>
        {dispatch.pronostico.length === 0
          ? t.sinPronostico
          : dispatch.pronostico
              .map((entry) =>
                fill(entry.signo > 0 ? t.pronosticoLinea.sube : t.pronosticoLinea.baja, {
                  indicador: t.indicadores[entry.indicador],
                }),
              )
              .join(' ')}
      </p>
      <p>
        <span className="font-titulo text-xs font-bold text-tinta/70">{t.consejo}: </span>
        {advice ? `${advice.titulo.toLowerCase()}.` : t.sinConsejo}
      </p>
      {dispatch.silencios.length > 0 && (
        <div className="rounded-sm border border-purpura/40 bg-purpura/5 px-3 py-2">
          <p className="font-titulo text-xs font-bold text-purpura">{t.silencios}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {dispatch.silencios.map((line) => (
              <li key={line.clave}>{t.callado[line.clave as keyof typeof t.callado]}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-xs italic text-tinta/70">{t.informado}</p>
    </div>
  );
}

/** Despachos reservados de los nuncios: se descifran unos pocos por periodo. */
export function DispatchModule({ state }: { state: GameState }) {
  const decipherDispatch = useGameStore((s) => s.decipherDispatch);
  const [busy, run] = useBusy();
  const left = dispatchesLeft(state, content);

  return (
    <Dossier title={t.titulo} index={2}>
      <HolySeeEmblem className="float-right -mt-1 ml-3 h-12 w-12 text-purpura/70" />
      <p className="text-sm leading-relaxed text-tinta/80">{t.nota}</p>
      <p role="status" className="mt-2 font-titulo text-sm font-bold">
        {left === 0 ? t.cupo.cero : left === 1 ? t.cupo.uno : fill(t.cupo.varios, { n: left })}
      </p>
      <ul className="mt-2 divide-y divide-tinta/10">
        {REGION_IDS.map((region) => {
          const open = isInformed(state, region);
          return (
            <li key={region} className="py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="font-titulo text-sm font-bold">{regionLabels[region].nombre}</p>
                {!open && (
                  <Button
                    variant="tinta"
                    disabled={left <= 0 || busy}
                    aria-label={fill(t.abrirAria, { region: regionShortLabels[region] })}
                    onClick={() => run(() => decipherDispatch(region))}
                  >
                    {left <= 0 ? t.cifrado : t.abrir}
                  </Button>
                )}
              </div>
              {open && <Opened state={state} region={region} />}
            </li>
          );
        })}
      </ul>
    </Dossier>
  );
}
