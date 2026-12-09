import type { ReactNode } from 'react';

interface ChoiceCardProps {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  title: string;
  children?: ReactNode;
  /** Etiqueta breve a la derecha del título. */
  aside?: ReactNode;
}

/** Opción excluyente presentada como tarjeta; por debajo es un radio nativo. */
export function ChoiceCard({ name, value, checked, onSelect, title, children, aside }: ChoiceCardProps) {
  return (
    <label
      className={[
        'block min-h-[44px] cursor-pointer rounded-sm border px-4 py-3 transition-colors',
        'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-purpura',
        checked ? 'border-purpura bg-purpura/10' : 'border-tinta/20 hover:bg-tinta/5',
      ].join(' ')}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        className="sr-only"
      />
      <span className="flex items-baseline justify-between gap-3">
        <span className="flex items-center gap-2 font-titulo text-sm font-bold tracking-wide">
          <span
            aria-hidden="true"
            className={[
              'grid h-4 w-4 shrink-0 place-items-center rounded-full border',
              checked ? 'border-purpura' : 'border-tinta/40',
            ].join(' ')}
          >
            {checked && <span className="h-2 w-2 rounded-full bg-purpura" />}
          </span>
          {title}
        </span>
        {aside && <span className="shrink-0 font-cifra text-xs text-tinta/70">{aside}</span>}
      </span>
      {children && <span className="mt-1 block text-sm leading-relaxed text-tinta/85">{children}</span>}
    </label>
  );
}
