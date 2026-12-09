import { Fragment } from 'react';
import { GlossaryTerm } from './GlossaryTerm';

const TERM_PATTERN = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;

/**
 * Convierte texto narrativo con marcas `[[id|texto]]` en prosa con términos
 * de glosario interactivos. Así los datos no necesitan JSX.
 */
export function RichText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(TERM_PATTERN)) {
    const start = match.index;
    const id = match[1];
    if (id === undefined) continue;
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push(
      <GlossaryTerm key={`${id}-${start}`} id={id}>
        {match[2]}
      </GlossaryTerm>,
    );
    cursor = start + match[0].length;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));

  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>{part}</Fragment>
      ))}
    </>
  );
}
