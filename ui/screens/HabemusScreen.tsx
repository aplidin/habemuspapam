import { ArrowRight } from 'lucide-react';
import { content, habemusTexts } from '@data/index';
import { pendingDebts } from '@engine/rules/night';
import { useGameStore } from '@store/gameStore';
import { CoatOfArms } from '@ui/art/CoatOfArms';
import { Button } from '@ui/components/Button';
import { Dossier } from '@ui/components/Dossier';
import { Fumata } from '@ui/components/Fumata';
import { GameScreen } from '@ui/components/GameScreen';
import { fill, plural } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

/** Logia de las Bendiciones: anuncio del nuevo Papa y balance del Cónclave. */
export function HabemusScreen() {
  const save = useGameStore((s) => s.activeSave);
  const beginPontificate = useGameStore((s) => s.beginPontificate);
  const [busy, run] = useBusy();
  if (!save?.state.player) return null;
  const { state } = save;
  const { player, conclave } = state;
  if (!player) return null;

  const debts = pendingDebts(state);
  const residence = content.accession.residencias.find((r) => r.id === player.residencia);
  const motto = content.accession.lemas.find((l) => l.lema === player.lema);

  return (
    <GameScreen
      escena="logia"
      antetitulo={habemusTexts.antetitulo}
      titulo={habemusTexts.titulo}
      proemio={habemusTexts.proemio}
      accion={
        <Button
          variant="oro"
          disabled={busy}
          onClick={() => run(beginPontificate)}
          icon={<ArrowRight size={16} aria-hidden="true" />}
        >
          {habemusTexts.continuar}
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <div className="flex flex-col items-center text-center lg:pt-4">
          {player.escudo ? (
            <CoatOfArms
              spec={player.escudo}
              papal={player.escudo.timbre}
              titulo={habemusTexts.escudo}
              className="w-56 drop-shadow-[0_6px_18px_rgba(0,0,0,0.5)]"
            />
          ) : (
            <Fumata color="blanca" className="h-32 w-28" />
          )}
          <p lang="la" className="mt-3 max-w-xs font-titulo text-sm italic tracking-wide text-oro">
            {habemusTexts.anuncio}
          </p>
        </div>

        <Dossier title={habemusTexts.papa} index={1}>
          <p className="font-titulo text-2xl font-bold leading-tight text-purpura">
            {player.nombrePontificio}
          </p>
          <p className="text-sm text-tinta/80">
            {fill(habemusTexts.antes, { nombre: player.nombreSecular })}
          </p>
          {player.lema && (
            <p className="mt-3 text-sm">
              <span lang="la" className="font-titulo font-bold italic">
                {player.lema}
              </span>
              {motto && <span className="text-tinta/80"> · {motto.traduccion}</span>}
            </p>
          )}
          {residence && <p className="mt-1 text-sm">Residencia: {residence.nombre}.</p>}
          <p className="mt-1 text-sm">
            {player.signos.length === 0
              ? habemusTexts.sinSignos
              : fill(habemusTexts.signos, {
                  lista: new Intl.ListFormat('es', { type: 'conjunction' }).format(
                    content.accession.signos
                      .filter((s) => player.signos.includes(s.id))
                      .map((s) => s.nombre.toLowerCase()),
                  ),
                })}
          </p>
        </Dossier>

        <div className="space-y-4">
          <Dossier title={habemusTexts.conclave} index={2}>
            <p className="text-sm leading-relaxed">
              {plural(conclave.escrutinios.length, habemusTexts.escrutinios)}{' '}
              {conclave.asumido && habemusTexts.asumido}
            </p>
          </Dossier>
          <Dossier title={habemusTexts.deudas} index={3}>
            {debts.length === 0 ? (
              <p className="text-sm leading-relaxed">{habemusTexts.sinDeudas}</p>
            ) : (
              <>
                <ul className="space-y-3 text-sm leading-relaxed">
                  {debts.map(({ cardinal, descripcion, ilicita }) => (
                    <li key={cardinal.id}>
                      <span className="font-titulo font-bold">{cardinal.nombre}</span>
                      <span className="font-cifra text-xs text-purpura">
                        {' '}
                        · {ilicita ? habemusTexts.simonia : habemusTexts.capitulacion}
                      </span>
                      <br />
                      {descripcion}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 border-t border-tinta/15 pt-3 text-sm italic text-tinta/80">
                  {habemusTexts.deudasNota}
                </p>
              </>
            )}
          </Dossier>
        </div>
      </div>
    </GameScreen>
  );
}
