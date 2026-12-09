import {
  blocLabels,
  content,
  creationTexts,
  eveTexts,
  temperamentRemarks,
} from '@data/index';
import { describeAffinity, pickBand, summarizeBlocs } from '@engine/narrative/descriptors';
import { ArrowRight } from 'lucide-react';
import { blocAffinity, estimateSupport } from '@engine/rules/speech';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { CharacterSheet } from '@ui/components/CharacterSheet';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { Medallion } from '@ui/components/Medallion';
import { GameScreen } from '@ui/components/GameScreen';
import { useBusy } from '@ui/hooks/useBusy';

/** Cambio mínimo de afinidad para que un cardenal lo comente en los pasillos. */
const VOICE_THRESHOLD = 4;

const trend = <T,>(delta: number, texts: { sube: T; baja: T; igual: T }): T =>
  delta > 0 ? texts.sube : delta < 0 ? texts.baja : texts.igual;

/** Vísperas del Cónclave: cómo ha recibido el Colegio el discurso del jugador. */
export function EveScreen() {
  const save = useGameStore((s) => s.activeSave);
  const enterConclave = useGameStore((s) => s.enterConclave);
  const [busy, run] = useBusy();
  if (!save) return null;
  const { player, world, conclave } = save.state;
  const report = conclave.discurso;
  if (!player || !report) return null;

  const cardinals = world.collegeOfCardinals;
  const blocs = summarizeBlocs(cardinals);
  const background = content.creation.trasfondos.find((b) => b.id === player.trasfondo);
  const support = estimateSupport(cardinals);

  // Las voces más claras del aula: hasta dos que se acercan y dos que se alejan,
  // solo si el discurso les movió de verdad y sin repetir el mismo comentario.
  const ranked = [...report.reaccionCardenales].sort((a, b) => b.delta - a.delta);
  const pickVoices = (pool: typeof ranked) => {
    const seen = new Set<string>();
    return pool
      .flatMap((reaction) => {
        const cardinal = cardinals.find((c) => c.id === reaction.id);
        return cardinal ? [{ reaction, cardinal }] : [];
      })
      .filter(({ cardinal }) => {
        const temperament = cardinal.personalidad.temperamento;
        if (seen.has(temperament)) return false;
        seen.add(temperament);
        return true;
      })
      .slice(0, 2);
  };
  const voices = [
    ...pickVoices(ranked.filter((r) => r.delta >= VOICE_THRESHOLD)),
    ...pickVoices(ranked.filter((r) => r.delta <= -VOICE_THRESHOLD).reverse()),
  ];
  const viaInterpreter = report.reaccionCardenales.filter((r) => !r.entendio).length;

  return (
    <GameScreen
      escena="santa-marta"
      antetitulo={eveTexts.antetitulo}
      titulo={eveTexts.titulo}
      proemio={eveTexts.proemio}
      nota={eveTexts.siguiente}
      accion={
        <Button
          variant="oro"
          disabled={busy}
          onClick={() => run(enterConclave)}
          icon={<ArrowRight size={16} aria-hidden="true" />}
        >
          {eveTexts.continuar}
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <Dossier title={eveTexts.bloques} index={0}>
          <ul className="space-y-3 text-sm">
            {blocs.map(({ bloque, votos }) => {
              const mood = describeAffinity(blocAffinity(cardinals, bloque));
              return (
                <li key={bloque}>
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="font-titulo font-bold">{blocLabels[bloque].nombre}</span>
                    <span className="shrink-0 font-cifra text-xs text-tinta/75">{votos} votos</span>
                  </p>
                  <p className="leading-relaxed">
                    Mientras hablabas, {pickBand(eveTexts.reaccionBloque, report.reaccionBloques[bloque]).texto}.
                    Ahora te miran <span className={TONE_CLASS[mood.tono]}>{mood.etiqueta}</span>.
                  </p>
                </li>
              );
            })}
          </ul>
        </Dossier>

        <Dossier title={eveTexts.voces} index={1}>
          {voices.length === 0 ? (
            <p className="text-sm italic text-tinta/75">Nadie comenta tu intervención.</p>
          ) : (
            <ul className="space-y-4 text-sm">
              {voices.map(({ reaction, cardinal }) => (
                <li key={cardinal.id}>
                  <div className="flex items-center gap-3">
                    <Medallion nombre={cardinal.nombre} bloque={cardinal.bloque} id={cardinal.id} ficha />
                    <div className="min-w-0">
                      <p className="font-titulo font-bold">{cardinal.nombre}</p>
                      <p className="text-tinta/75">
                        {cardinal.sede} · {blocLabels[cardinal.bloque].nombre}
                      </p>
                    </div>
                  </div>
                  <p className="mt-1 italic leading-relaxed">
                    {reaction.delta > 0
                      ? temperamentRemarks[cardinal.personalidad.temperamento].favorable
                      : temperamentRemarks[cardinal.personalidad.temperamento].adverso}
                  </p>
                  {!reaction.entendio && <p className="text-tinta/75">{eveTexts.interprete}</p>}
                </li>
              ))}
            </ul>
          )}
          {viaInterpreter > 0 && (
            <p className="mt-4 border-t border-tinta/15 pt-3 text-sm text-tinta/85">
              <span className="font-cifra font-semibold">{viaInterpreter}</span> de los{' '}
              <span className="font-cifra font-semibold">{cardinals.length}</span> cardenales más
              influyentes te siguieron por el intérprete: tus palabras les llegaron a medias.
            </p>
          )}
        </Dossier>

        <div className="space-y-4">
          <Dossier title={eveTexts.tu} index={2}>
            <ul className="space-y-2 text-sm leading-relaxed">
              <li>{pickBand(eveTexts.apoyo, support).texto}</li>
              <li>
                Unos <span className="font-cifra font-semibold">{support}</span> de los{' '}
                <span className="font-cifra font-semibold">{content.conclave.totalElectores}</span>{' '}
                electores te mirarían hoy con buenos ojos.
              </li>
              <li>{trend(report.ambicionDelta, eveTexts.ambicion)}</li>
              <li>{trend(report.pazDelta, eveTexts.paz)}</li>
            </ul>
          </Dossier>

          <Dossier title={creationTexts.ficha} index={3}>
            <CharacterSheet
              player={player}
              trayectoria={background?.nombre ?? ''}
              sinNombre={creationTexts.sinNombre}
            />
          </Dossier>
        </div>
      </div>
    </GameScreen>
  );
}
