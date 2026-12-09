import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { Tone } from '@engine/narrative/descriptors';

/** El tono se dice con la palabra; el color solo la acompaña. */
export const TONE_CLASS: Record<Tone, string> = {
  grave: 'text-purpura font-semibold',
  inquieto: 'text-[#8a5a12] font-semibold',
  sereno: 'text-tinta font-semibold',
  firme: 'text-[#2f5a3a] font-semibold',
};

interface DossierProps {
  title: string;
  index?: number;
  className?: string;
  children: ReactNode;
}

/** Documento de pergamino con título: la unidad básica del escritorio. */
export function Dossier({ title, index = 0, className = '', children }: DossierProps) {
  return (
    <motion.section
      className={`documento p-5 ${className}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 + index * 0.1, ease: 'easeOut' }}
    >
      <h2 className="flex items-center gap-2 border-b border-tinta/15 pb-2 font-titulo text-base font-bold tracking-wide">
        <span aria-hidden="true" className="h-2 w-2 shrink-0 rotate-45 bg-purpura" />
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </motion.section>
  );
}
