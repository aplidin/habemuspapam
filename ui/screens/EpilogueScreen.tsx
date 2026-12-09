import { blocLabels, epilogueTexts, regionLabels } from '@data/index';
import { BLOCS, REGION_IDS, type ChronicleLine, type RegionId } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Dossier } from '@ui/components/Dossier';
import { Fumata } from '@ui/components/Fumata';
import { GameScreen } from '@ui/components/GameScreen';
import { fill } from '@ui/format';

const LINES: Record<string, string> = epilogueTexts.lineas;

function lineText(line: ChronicleLine): string | null {
  const template = LINES[line.clave];
  if (!template) return null;
  const isRegion = (REGION_IDS as readonly string[]).includes(line.ref ?? '');
  const ref = isRegion ? regionLabels[line.ref as RegionId].nombre : (line.ref ?? '');
  // «1 años» no existe: el singular se corrige al componer la frase.
  return fill(template, { ref }).replace(/\b1 años\b/, '1 año');
}

/** Epílogo: el cónclave siguiente, la crónica a veinticinco años y la causa. */
export function EpilogueScreen() {
  const save = useGameStore((s) => s.activeSave);
  const epilogue = save?.state.epilogo;
  const player = save?.state.player;
  if (!epilogue || !player) return null;
  const { sucesor, reparto, cronica, causa } = epilogue;
  const ranked = [...BLOCS].sort((a, b) => reparto[b] - reparto[a]);

  return (
    <GameScreen
      escena="archivo"
      antetitulo={epilogueTexts.antetitulo}
      titulo={epilogueTexts.titulo}
      proemio={epilogueTexts.proemio}
      nota={epilogueTexts.fin}
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <Dossier title={epilogueTexts.conclave}>
          <div className="flex items-start gap-4">
            <Fumata color="blanca" className="h-20 w-16 shrink-0" />
            <p className="text-sm leading-relaxed">
              {fill(epilogueTexts.sucesor, {
                nombre: sucesor.nombre,
                bloque: blocLabels[sucesor.bloque].nombre.toLowerCase(),
              })}{' '}
              {sucesor.propio ? epilogueTexts.propio : epilogueTexts.heredado}
            </p>
          </div>
          <p className="mt-4 font-titulo text-sm font-bold tracking-wide">{epilogueTexts.reparto}</p>
          <ul className="mt-1 divide-y divide-tinta/10 text-sm">
            {ranked.map((bloc) => (
              <li key={bloc} className="flex items-baseline justify-between gap-3 py-1.5">
                <span className={bloc === sucesor.bloque ? 'font-titulo font-bold text-purpura' : 'font-titulo'}>
                  {blocLabels[bloc].nombre}
                </span>
                <span className="shrink-0 font-cifra font-semibold">{reparto[bloc]} %</span>
              </li>
            ))}
          </ul>
        </Dossier>

        <Dossier title={`${epilogueTexts.cronica}: ${player.nombrePontificio ?? player.nombreSecular}`} index={1}>
          <div className="space-y-3 text-base leading-relaxed">
            {cronica.flatMap((line, index) => {
              const text = lineText(line);
              return text ? [<p key={index}>{text}</p>] : [];
            })}
          </div>
        </Dossier>

        <Dossier title={epilogueTexts.causa} index={2}>
          <p className="text-base italic leading-relaxed">{epilogueTexts.causas[causa]}</p>
        </Dossier>
      </div>
    </GameScreen>
  );
}
