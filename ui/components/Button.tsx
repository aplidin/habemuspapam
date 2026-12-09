import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'oro' | 'primario' | 'tinta' | 'fantasma' | 'peligro' | 'velado';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
  block?: boolean;
}

/** Todas las variantes respetan el mínimo táctil de 44 px. */
const VARIANTS: Record<Variant, string> = {
  // Sobre fondo oscuro: acción principal.
  oro: 'bg-oro text-sacro hover:bg-[#d4b06c] active:bg-[#b08d4c]',
  // Sobre pergamino: acción principal.
  primario: 'bg-purpura text-papal hover:bg-[#8d2430] active:bg-[#661720]',
  // Sobre pergamino: acción secundaria.
  tinta: 'border border-tinta/30 text-tinta hover:bg-tinta/5 active:bg-tinta/10',
  // Sobre pergamino: acción destructiva.
  peligro: 'border border-purpura/50 text-purpura hover:bg-purpura/10 active:bg-purpura/15',
  // Sobre fondo oscuro: acción secundaria.
  fantasma: 'border border-oro/40 text-oro hover:bg-oro/10 active:bg-oro/15',
  // Sobre fondo oscuro: acción discreta.
  velado: 'text-papal/75 hover:bg-papal/5 hover:text-papal active:bg-papal/10',
};

export function Button({
  variant = 'primario',
  icon,
  block = false,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-4 py-2',
        'font-titulo text-sm font-semibold tracking-wide transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
        block ? 'w-full' : '',
        VARIANTS[variant],
        className,
      ].join(' ')}
      {...rest}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}
