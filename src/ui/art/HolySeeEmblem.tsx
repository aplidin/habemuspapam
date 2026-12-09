import { HOLY_SEE_PATH } from './holySeePath';

interface HolySeeEmblemProps {
  /** Descripción para lectores de pantalla; sin ella, el emblema es decorativo. */
  titulo?: string;
  className?: string;
}

/** Emblema de la Santa Sede: las llaves de san Pedro bajo la tiara. Toma el color del texto. */
export function HolySeeEmblem({ titulo, className = '' }: HolySeeEmblemProps) {
  return (
    <svg
      viewBox="36 16 442 482"
      className={className}
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
      {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true, focusable: false })}
    >
      <path d={HOLY_SEE_PATH} />
    </svg>
  );
}
