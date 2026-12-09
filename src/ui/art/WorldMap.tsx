import { regionLabels, regionShortLabels, worldTexts } from '@data/index';
import { describeLevel, describeRisk, type Reading, type Tone } from '@engine/narrative/descriptors';
import { REGION_IDS, type RegionId, type RegionState } from '@engine/types';
import { TONE_CLASS } from '@ui/components/Dossier';
import { MAP_ANCHORS, MAP_BORDERS, MAP_OUTLINE, MAP_REGIONS, MAP_ROME, MAP_SIZE } from './worldPaths';

const ANCHOR = MAP_ANCHORS;
const ROME = MAP_ROME;
const GRAVITY: Record<Tone, number> = { grave: 3, inquieto: 2, sereno: 1, firme: 0 };
const FILL: Record<Tone, string> = { grave: '#8B2530', inquieto: '#A87420', sereno: '#7A6A55', firme: '#3F6B4A' };

export interface RegionReading {
  label: string;
  short: string;
  reading: Reading;
}

export function regionReadings(region: RegionState): RegionReading[] {
  const { cortos } = worldTexts;
  return [
    { label: worldTexts.vitalidad, short: cortos.vitalidad, reading: describeLevel(region.vitalidadVocacional) },
    { label: worldTexts.tension, short: cortos.tension, reading: describeRisk(region.tensionDoctrinal) },
    { label: worldTexts.libertad, short: cortos.libertad, reading: describeLevel(region.libertadReligiosa) },
  ];
}

/** Lo más preocupante de una región: decide su color en el mapa. */
export function worstReading(region: RegionState): RegionReading {
  const [first, ...rest] = regionReadings(region);
  if (!first) throw new Error('Región sin lecturas');
  return rest.reduce((a, b) => (GRAVITY[b.reading.tono] > GRAVITY[a.reading.tono] ? b : a), first);
}

interface WorldMapProps {
  regions: Record<RegionId, RegionState>;
  selected?: RegionId | null;
  /** Sin él, el mapa es solo una ilustración. */
  onSelect?: (id: RegionId) => void;
  /** Nota breve junto al nombre de una región: «atendida», «2 visitas»… */
  notes?: Partial<Record<RegionId, string>>;
}

/** El mundo visto desde Roma: cada región se colorea según lo que más preocupa en ella. */
export function WorldMap({ regions, selected = null, onSelect, notes = {} }: WorldMapProps) {
  const target = selected ? ANCHOR[selected] : null;
  const route = target
    ? `M${ROME[0]} ${ROME[1]}Q${(ROME[0] + target[0]) / 2} ${Math.min(ROME[1], target[1]) - 26} ${target[0]} ${target[1]}`
    : null;

  return (
    <div>
      <svg
        viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`}
        className="w-full rounded-sm bg-[#1B1512]"
        role={onSelect ? 'group' : 'img'}
        aria-label={worldTexts.mapaAlt}
      >
        <path d={MAP_OUTLINE} fill="#241C17" stroke="#C5A059" strokeOpacity="0.25" strokeWidth="0.6" />

        {REGION_IDS.map((id) => {
          const tone = worstReading(regions[id]).reading.tono;
          const active = selected === id;
          const [ax, ay] = ANCHOR[id];
          const shapes = (
            <>
              <path
                d={MAP_REGIONS[id]}
                fill={FILL[tone]}
                fillOpacity={selected && !active ? 0.5 : 1}
                stroke={active ? '#F4EFE6' : '#1B1512'}
                strokeWidth={active ? 1.2 : 0.5}
                strokeLinejoin="round"
              />
              {notes[id] && <circle cx={ax} cy={ay} r="3.2" fill="#F4EFE6" stroke="#1B1512" strokeWidth="0.8" />}
            </>
          );
          if (!onSelect) return <g key={id}>{shapes}</g>;
          return (
            <g
              key={id}
              role="button"
              tabIndex={0}
              aria-label={regionLabels[id].nombre}
              aria-pressed={active}
              onClick={() => onSelect(id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelect(id);
                }
              }}
              className="cursor-pointer outline-none [&:focus-visible_path]:stroke-[#C5A059] [&:focus-visible_path]:[stroke-width:1.8] [&:hover_path]:brightness-125"
            >
              <circle cx={ax} cy={ay} r="22" fill="transparent" />
              {shapes}
            </g>
          );
        })}

        <path d={MAP_BORDERS} fill="none" stroke="#1B1512" strokeOpacity="0.45" strokeWidth="0.3" pointerEvents="none" />
        {route && (
          <path d={route} fill="none" stroke="#F4EFE6" strokeWidth="1.2" strokeDasharray="3 2.5" strokeLinecap="round" />
        )}
        <circle cx={ROME[0]} cy={ROME[1]} r="5.5" fill="none" stroke="#C5A059" strokeWidth="0.8" opacity="0.7" />
        <circle cx={ROME[0]} cy={ROME[1]} r="2.6" fill="#C5A059" stroke="#1B1512" strokeWidth="0.8" />
      </svg>

      {onSelect && (
      <ul className="mt-2 grid grid-cols-2 gap-1.5 text-sm">
        {REGION_IDS.map((id) => {
          const summary = worstReading(regions[id]);
          const body = (
            <>
              <span
                aria-hidden="true"
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: FILL[summary.reading.tono] }}
              />
              <span className="min-w-0 leading-tight">
                <span className="block font-titulo text-xs font-bold">{regionShortLabels[id]}</span>
                <span className="block text-xs">
                  {summary.short}:{' '}
                  <span className={TONE_CLASS[summary.reading.tono]}>{summary.reading.etiqueta}</span>
                </span>
                {notes[id] && <span className="block text-xs italic text-tinta/70">{notes[id]}</span>}
              </span>
            </>
          );
          return (
            <li key={id}>
              {onSelect ? (
                <button
                  type="button"
                  aria-pressed={selected === id}
                  onClick={() => onSelect(id)}
                  className={`flex min-h-[44px] w-full items-start gap-2 rounded-sm border px-2 py-1.5 text-left transition-colors ${selected === id ? 'border-purpura bg-purpura/10' : 'border-tinta/20 hover:bg-tinta/5'}`}
                >
                  {body}
                </button>
              ) : (
                <div className="flex items-start gap-2 px-1 py-1">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      )}
    </div>
  );
}
