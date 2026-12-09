import { blocLabels, dossierOf, languageLabels, regionLabels, sheetTexts } from '@data/index';
import { describeAffinity } from '@engine/narrative/descriptors';
import { useGameStore } from '@store/gameStore';
import { CoatOfArms } from '@ui/art/CoatOfArms';
import { Portrait } from '@ui/art/Portrait';
import { useSheet } from '@ui/sheet';
import { BLOC_COLOR } from '@ui/theme';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { TONE_CLASS } from './Dossier';

/** Ficha de un cardenal: retrato, escudo, lema y lo que hay entre él y el jugador. */
export function CardinalSheet() {
  const cardinalId = useSheet((s) => s.cardinalId);
  const close = useSheet((s) => s.close);
  const save = useGameStore((s) => s.activeSave);
  const cardinal = save?.state.world.collegeOfCardinals.find((c) => c.id === cardinalId) ?? null;

  if (!cardinal || !save) return <Dialog open={false} onClose={close} title="">{null}</Dialog>;

  const dossier = dossierOf(cardinal.id);
  const mood = describeAffinity(cardinal.afinidadJugador);
  const debts = cardinal.pactumDebt.filter((d) => !d.saldada);
  const known = save.state.player !== null;

  return (
    <Dialog
      open
      onClose={close}
      title={cardinal.nombre}
      wide
      actions={
        <Button variant="tinta" onClick={close}>
          {sheetTexts.cerrar}
        </Button>
      }
    >
      <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-start">
        <div className="flex items-end justify-center gap-3 sm:flex-col sm:items-center">
          <span
            className="block h-28 w-28 shrink-0 overflow-hidden rounded-full"
            style={{ boxShadow: `0 0 0 3px ${BLOC_COLOR[cardinal.bloque]}, 0 0 0 4.5px rgba(197,160,89,0.8)` }}
          >
            <Portrait spec={dossier.retrato} fondo={BLOC_COLOR[cardinal.bloque]} className="h-full w-full" />
          </span>
          <CoatOfArms
            spec={dossier.escudo}
            titulo={`${sheetTexts.escudo}. ${dossier.blason}`}
            className="h-36 w-36 shrink-0 sm:mt-3"
          />
        </div>

        <div className="min-w-0 space-y-3 text-sm leading-relaxed">
          <p>
            {cardinal.sede} · <span className="font-cifra">{cardinal.edad}</span> {sheetTexts.anios}
            <br />
            {regionLabels[cardinal.region].nombre}
            <br />
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: BLOC_COLOR[cardinal.bloque] }}
              />
              {blocLabels[cardinal.bloque].nombre}
            </span>
          </p>

          <p className="border-y border-tinta/15 py-3 text-center">
            <span lang="la" className="block font-titulo text-base font-bold tracking-wide text-purpura">
              {dossier.lema}
            </span>
            <span className="block italic text-tinta/75">{dossier.lemaTraduccion}</span>
          </p>

          <dl className="space-y-2">
            <div>
              <dt className="font-titulo text-xs font-bold text-tinta/70">{sheetTexts.titulo}</dt>
              <dd>{dossier.titulo}</dd>
            </div>
            <div>
              <dt className="font-titulo text-xs font-bold text-tinta/70">{sheetTexts.escudo}</dt>
              <dd>{dossier.blason}</dd>
            </div>
            {dossier.trayectoria && (
              <div>
                <dt className="font-titulo text-xs font-bold text-tinta/70">{sheetTexts.trayectoria}</dt>
                <dd>{dossier.trayectoria}</dd>
              </div>
            )}
            <div>
              <dt className="font-titulo text-xs font-bold text-tinta/70">{sheetTexts.lenguas}</dt>
              <dd>{cardinal.idiomas.map((l) => languageLabels[l]).join(', ')}</dd>
            </div>
          </dl>

          <p className="italic">{cardinal.personalidad.rasgo}</p>

          {known && (
            <p className="border-t border-tinta/15 pt-3">
              {sheetTexts.teMira} <span className={TONE_CLASS[mood.tono]}>{mood.etiqueta}</span>.
            </p>
          )}
          {debts.length > 0 && (
            <div>
              <p className="font-titulo text-xs font-bold text-purpura">{sheetTexts.deudas}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {debts.map((debt) => (
                  <li key={debt.id}>{debt.descripcion}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}
