import { BookMarked, Coins, FileWarning, HeartHandshake, Landmark, Scale } from 'lucide-react';
import type { ReactNode } from 'react';
import { metricLabels } from '@data/index';
import { describeMetric, type Tone } from '@engine/narrative/descriptors';
import { METRIC_IDS, type MetricId, type Metrics } from '@engine/types';
import { TONE_CLASS } from './Dossier';

const ICONS: Record<MetricId, ReactNode> = {
  comunionEclesial: <HeartHandshake size={18} aria-hidden="true" />,
  credibilidadMoral: <Scale size={18} aria-hidden="true" />,
  finanzasObolo: <Coins size={18} aria-hidden="true" />,
  cohesionCurial: <Landmark size={18} aria-hidden="true" />,
  riesgoFiltracionVatileaks: <FileWarning size={18} aria-hidden="true" />,
  claridadDoctrinal: <BookMarked size={18} aria-hidden="true" />,
};

const BADGE: Record<Tone, string> = {
  grave: 'bg-purpura text-papal',
  inquieto: 'bg-[#8a5a12] text-papal',
  sereno: 'bg-tinta/10 text-tinta',
  firme: 'bg-[#2f5a3a] text-papal',
};

interface MetricListProps {
  metrics: Metrics;
  /** Comparación con un momento anterior, ya redactada. */
  trend?: (id: MetricId) => string;
}

/** Estado de la Iglesia: cada frente con su icono y su juicio en palabras. */
export function MetricList({ metrics, trend }: MetricListProps) {
  return (
    <ul className="space-y-3 text-sm leading-snug">
      {METRIC_IDS.map((id) => {
        const reading = describeMetric(id, metrics[id]);
        return (
          <li key={id} className="flex items-start gap-3">
            <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${BADGE[reading.tono]}`}>
              {ICONS[id]}
            </span>
            <span>
              <span className="block text-tinta/75">{metricLabels[id].sujeto}</span>
              <span className={TONE_CLASS[reading.tono]}>{reading.etiqueta}</span>
              {trend && <span className="text-tinta/75">, {trend(id)}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
