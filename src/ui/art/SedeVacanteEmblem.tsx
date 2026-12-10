import emblemUrl from './assets/sede-vacante.svg';

interface SedeVacanteEmblemProps {
  /** Descripción para lectores de pantalla; sin ella, el emblema es decorativo. */
  titulo?: string;
  className?: string;
}

/** Emblema de la Sede Vacante: las llaves de san Pedro bajo el umbráculo. */
export function SedeVacanteEmblem({ titulo = '', className = '' }: SedeVacanteEmblemProps) {
  return <img src={emblemUrl} alt={titulo} className={className} draggable={false} />;
}
