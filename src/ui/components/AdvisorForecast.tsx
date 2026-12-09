import { content, householdTexts as t, metricLabels } from '@data/index';
import { advisorForecast } from '@engine/rules/household';
import type { Effect, GameState } from '@engine/types';
import { fill } from '@ui/format';

/** Lo que los asesores laicos prevén de una opción; nada si no hay asesores o no ven efecto. */
export function AdvisorForecast({ state, effect }: { state: GameState; effect: Effect | undefined }) {
  const forecast = advisorForecast(state, effect, content);
  if (forecast.length === 0) return null;
  return (
    <span className="mt-1.5 block border-t border-tinta/15 pt-1.5 text-xs">
      <span className="font-titulo font-bold text-tinta/70">{t.preve}: </span>
      {forecast
        .map(({ indicador, signo }) => {
          const good = indicador === 'riesgoFiltracionVatileaks' ? signo < 0 : signo > 0;
          return (
            <span key={indicador} className={good ? 'text-[#2f5a3a]' : 'text-purpura'}>
              {fill(signo > 0 ? t.sube : t.baja, { indicador: metricLabels[indicador].nombre.toLowerCase() })}
            </span>
          );
        })
        .flatMap((node, i) => (i === 0 ? [node] : [', ', node]))}
      .
    </span>
  );
}
