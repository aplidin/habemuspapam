import { BookOpenText } from 'lucide-react';
import { devTexts } from '@data/index';
import { useSecretTaps } from '@ui/hooks/useSecretTaps';

/** El icono del breviario. Parece un adorno; diez toques seguidos abren el menú de desarrollo. */
export function SecretBook() {
  const tap = useSecretTaps();
  return (
    <button
      type="button"
      onClick={tap}
      aria-label={devTexts.secreto}
      className="float-right -mr-2 -mt-2 grid h-11 w-11 place-items-center rounded-full text-tinta/45 hover:text-tinta/70"
    >
      <BookOpenText size={22} aria-hidden="true" />
    </button>
  );
}
