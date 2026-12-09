import { blocLabels } from '@data/index';
import { candidateName, rankTally, type Tally } from '@engine/rules/conclave';
import { PLAYER_CANDIDATE, type GameState } from '@engine/types';
import { BLOC_COLOR } from '@ui/theme';
import { Medallion } from './Medallion';

interface TallyListProps {
  tally: Tally;
  state: GameState;
  /** Votos necesarios para la elección. */
  needed: number;
}

/** Recuento de un escrutinio, tal como lo cantan los escrutadores. */
export function TallyList({ tally, state, needed }: TallyListProps) {
  const ranked = rankTally(tally);
  const cardinals = state.world.collegeOfCardinals;
  const scale = Math.max(needed, ranked[0]?.[1] ?? 0);

  return (
    <ol className="text-sm">
      {ranked.map(([id, votes], index) => {
        const isPlayer = id === PLAYER_CANDIDATE;
        const cardinal = cardinals.find((c) => c.id === id);
        return (
          <li key={id} className="py-2.5">
            <div className="flex items-center gap-3">
              <Medallion
                nombre={candidateName(id, state)}
                size="sm"
                {...(cardinal ? { bloque: cardinal.bloque, id: cardinal.id, ficha: true } : {})}
              />
              <span className="min-w-0 flex-1 leading-tight">
                <span className={`block font-titulo font-bold ${isPlayer ? 'text-purpura' : ''}`}>
                  {candidateName(id, state)}
                </span>
                <span className="block text-xs text-tinta/70">
                  {isPlayer ? 'tú' : cardinal ? blocLabels[cardinal.bloque].nombre : ''}
                </span>
              </span>
              <span className="shrink-0 font-cifra">
                <span className={`text-lg font-semibold ${index === 0 ? 'text-purpura' : ''}`}>{votes}</span>
                <span className="text-xs text-tinta/60"> / {needed}</span>
              </span>
            </div>
            {/* Cuánto le falta: la marca señala los dos tercios. */}
            <div aria-hidden="true" className="relative mt-1.5 h-1.5 rounded-full bg-tinta/10">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, (votes / scale) * 100)}%`,
                  backgroundColor: cardinal ? BLOC_COLOR[cardinal.bloque] : '#1C1917',
                }}
              />
              <span
                className="absolute -top-1 h-3.5 w-0.5 bg-purpura"
                style={{ left: `${(needed / scale) * 100}%` }}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
