import { dispatchTexts, osservatoreTexts as t, regionLabels } from '@data/index';
import { infoOf } from '@engine/rules/info';
import type { GameState, PressLine } from '@engine/types';
import { HolySeeEmblem } from '@ui/art/HolySeeEmblem';
import { fill } from '@ui/format';

const head = (line: PressLine): string =>
  fill(t.titulares[line.clave], { region: line.region ? regionLabels[line.region].nombre : '' });

/** L'Osservatore Romano: la edición del último periodo cerrado y lo que calló. */
export function OsservatoreModule({ state }: { state: GameState }) {
  const { edicion } = infoOf(state);
  const general = edicion?.silencios.filter((s) => s.region === null) ?? [];

  return (
    <article className="rounded-sm border border-tinta/25 bg-[#FBF8F1] px-4 py-4 text-tinta shadow-lg">
      <header className="border-b-4 border-double border-tinta/70 pb-2 text-center">
        <p className="text-[0.65rem] italic text-tinta/70">{t.divisa}</p>
        <HolySeeEmblem className="mx-auto mt-1 h-11 w-11 text-tinta" />
        <h3 lang="it" className="font-titulo text-2xl font-bold leading-tight tracking-wide">
          {t.cabecera}
        </h3>
        <p lang="it" className="text-xs italic text-tinta/70">
          {t.subtitulo}
        </p>
        {edicion && (
          <p className="mt-1 font-cifra text-xs text-tinta/70">
            {fill(t.numero, { anio: 'I', numero: edicion.numero })}
          </p>
        )}
      </header>

      {!edicion ? (
        <p className="mt-3 text-sm italic leading-relaxed">{t.vacio}</p>
      ) : (
        <>
          <h4 className="mt-3 font-titulo text-xl font-bold leading-snug">{head(edicion.titular)}</h4>
          {edicion.secundarios.length > 0 && (
            <ul className="mt-2 space-y-1 border-l-2 border-tinta/30 pl-3 text-sm font-semibold leading-snug">
              {edicion.secundarios.map((line, i) => (
                <li key={i}>{head(line)}</li>
              ))}
            </ul>
          )}
          <section className="mt-3 border-t border-tinta/25 pt-3">
            <h5 className="font-titulo text-xs font-bold text-tinta/70">{t.editorial}</h5>
            <p className="mt-1 text-sm italic leading-relaxed">{t.editoriales[edicion.editorial]}</p>
          </section>
          <section className="mt-3 border-t border-tinta/25 pt-3">
            <h5 className="font-titulo text-xs font-bold text-tinta/70">{t.notas}</h5>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-snug">
              {edicion.notas.map((line, i) => (
                <li key={i}>{head(line)}</li>
              ))}
            </ul>
          </section>
          <p className="mt-3 border-t border-tinta/25 pt-2 text-xs italic leading-relaxed text-tinta/70">{t.aviso}</p>

          <section className="mt-3 rounded-sm border border-purpura/40 bg-purpura/5 px-3 py-2">
            <h5 className="font-titulo text-xs font-bold text-purpura">{dispatchTexts.reservado}</h5>
            {general.length === 0 ? (
              <p className="mt-1 text-sm">{dispatchTexts.reservadoVacio}</p>
            ) : (
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-snug">
                {general.map((line) => (
                  <li key={line.clave}>{dispatchTexts.callado[line.clave as keyof typeof dispatchTexts.callado]}</li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </article>
  );
}
