import { chargeLabels, tearsTexts, tinctureLabels } from '@data/index';
import {
  CHARGES,
  PAPAL_CRESTS,
  PARTITIONS,
  TINCTURES,
  isLegibleArms,
  type PapalArms,
  type Partition,
  type Tincture,
} from '@engine/types';
import { ChargeIcon, CoatOfArms, SHIELD, TINCTURE } from '@ui/art/CoatOfArms';
import { useId, type ReactNode } from 'react';

interface ArmsDesignerProps {
  value: PapalArms;
  onChange: (next: PapalArms) => void;
  /** Lema elegido, para verlo bajo el escudo. */
  lema: string | null;
}

const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

function Group({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="font-titulo text-xs font-bold text-tinta/75">
        {label}
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Swatches({
  label,
  value,
  blocked = [],
  onPick,
}: {
  label: string;
  value: Tincture;
  blocked?: Tincture[];
  onPick: (t: Tincture) => void;
}) {
  return (
    <Group label={label}>
      {TINCTURES.map((t) => (
        <button
          key={t}
          type="button"
          aria-label={capital(tinctureLabels[t])}
          aria-pressed={value === t}
          disabled={blocked.includes(t)}
          onClick={() => onPick(t)}
          className="grid h-11 w-11 place-items-center rounded-full disabled:cursor-not-allowed disabled:opacity-25"
        >
          <span
            className={`block h-8 w-8 rounded-full border border-tinta/40 ${value === t ? 'ring-2 ring-purpura ring-offset-2 ring-offset-pergamino' : ''}`}
            style={{ backgroundColor: TINCTURE[t] }}
          />
        </button>
      ))}
    </Group>
  );
}

/** Miniatura de una división del campo con los colores actuales. */
function PartitionIcon({ kind, a, b }: { kind: Partition; a: string; b: string }) {
  const clip = useId();
  return (
    <svg viewBox="46 52 68 90" className="h-8 w-7" aria-hidden="true" focusable="false">
      <clipPath id={clip}>
        <path d={SHIELD} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect x="50" y="56" width="60" height="82" fill={a} />
        {kind === 'partido' && <rect x="80" y="56" width="30" height="82" fill={b} />}
        {kind === 'cortado' && <rect x="50" y="95" width="60" height="43" fill={b} />}
        {kind === 'jefe' && <rect x="50" y="56" width="60" height="21" fill={b} />}
        {kind === 'bordura' && <path d={SHIELD} fill="none" stroke={b} strokeWidth="14" />}
      </g>
      <path d={SHIELD} fill="none" stroke="#1B1512" strokeWidth="2.5" />
    </svg>
  );
}

const CHIP =
  'min-h-[44px] rounded-sm border px-2.5 py-1 text-sm transition-colors';
const chip = (on: boolean): string =>
  `${CHIP} ${on ? 'border-purpura bg-purpura/10 font-semibold' : 'border-tinta/25 hover:bg-tinta/5'}`;

/** Diseñador del escudo pontificio: vista previa y elecciones heráldicas. */
export function ArmsDesigner({ value, onChange, lema }: ArmsDesignerProps) {
  const [campo, segundo] = value.esmaltes;
  const set = (changes: Partial<PapalArms>) => onChange({ ...value, ...changes });
  const splits = value.particion === 'partido' || value.particion === 'cortado';
  const legible = isLegibleArms(value);

  return (
    <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
      <div className="mx-auto w-44 text-center sm:sticky sm:top-4">
        <CoatOfArms spec={value} papal={value.timbre} titulo={tearsTexts.escudoDescripcion} className="w-full" />
        <p lang={lema ? 'la' : undefined} className={`mt-1 font-titulo text-sm ${lema ? 'font-bold text-purpura' : 'italic text-tinta/60'}`}>
          {lema ?? tearsTexts.escudoSinLema}
        </p>
      </div>

      <div className="space-y-3">
        <Group label={tearsTexts.timbre}>
          {PAPAL_CRESTS.map((crest) => (
            <button
              key={crest}
              type="button"
              aria-pressed={value.timbre === crest}
              onClick={() => set({ timbre: crest })}
              className={`${chip(value.timbre === crest)} flex-1 basis-40 text-left`}
            >
              <span className="block font-titulo font-bold">{tearsTexts.timbres[crest].nombre}</span>
              <span className="block text-xs font-normal text-tinta/75">{tearsTexts.timbres[crest].nota}</span>
            </button>
          ))}
        </Group>

        <Group label={tearsTexts.particion}>
          {PARTITIONS.map((kind) => (
            <button
              key={kind}
              type="button"
              aria-pressed={value.particion === kind}
              onClick={() => set({ particion: kind })}
              className={`${chip(value.particion === kind)} flex items-center gap-1.5`}
            >
              <PartitionIcon kind={kind} a={TINCTURE[campo]} b={TINCTURE[segundo]} />
              {tearsTexts.particiones[kind]}
            </button>
          ))}
        </Group>

        <Swatches label={tearsTexts.campo} value={campo} onPick={(t) => set({ esmaltes: [t, segundo] })} />
        {value.particion !== 'pleno' && (
          <Swatches
            label={tearsTexts.segundo}
            value={segundo}
            blocked={[campo]}
            onPick={(t) => set({ esmaltes: [campo, t] })}
          />
        )}

        <Group label={tearsTexts.mueble}>
          {CHARGES.map((kind) => (
            <button
              key={kind}
              type="button"
              aria-label={capital(chargeLabels[kind])}
              aria-pressed={value.mueble === kind}
              onClick={() => set({ mueble: kind })}
              className={`grid h-11 w-11 place-items-center rounded-sm border ${value.mueble === kind ? 'border-purpura bg-purpura/10' : 'border-tinta/25 hover:bg-tinta/5'}`}
            >
              <ChargeIcon kind={kind} color="#5A4A3A" className="h-7 w-7" />
            </button>
          ))}
        </Group>

        <Swatches
          label={tearsTexts.metal}
          value={value.metal}
          blocked={splits ? [campo, segundo] : [campo]}
          onPick={(t) => set({ metal: t })}
        />

        {!legible && (
          <p role="status" className="text-sm font-semibold text-purpura">
            {tearsTexts.escudoIlegible}
          </p>
        )}
      </div>
    </div>
  );
}
