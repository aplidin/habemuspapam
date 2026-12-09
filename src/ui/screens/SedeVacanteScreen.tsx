import { blocLabels, vacantTexts } from '@data/index';
import { popeAge, quarterOf } from '@engine/rules/pontificate';
import { BLOCS, type MetricId } from '@engine/types';
import { ArrowRight } from 'lucide-react';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { useBusy } from '@ui/hooks/useBusy';
import { Dossier } from '@ui/components/Dossier';
import { Fumata } from '@ui/components/Fumata';
import { GameScreen } from '@ui/components/GameScreen';
import { MetricList } from '@ui/components/MetricList';
import { SedeVacanteEmblem } from '@ui/art/SedeVacanteEmblem';
import { fill } from '@ui/format';

const LOWER_IS_BETTER: ReadonlySet<MetricId> = new Set(['riesgoFiltracionVatileaks']);

const count = (n: number, forms: { cero: string; uno: string; varios: string }): string =>
  n === 0 ? forms.cero : n === 1 ? forms.uno : fill(forms.varios, { n });

/** El pontificado ha terminado con la muerte del Papa. */
export function SedeVacanteScreen() {
  const save = useGameStore((s) => s.activeSave);
  const readEpilogue = useGameStore((s) => s.readEpilogue);
  const [busy, run] = useBusy();
  if (!save?.state.pontificate || !save.state.player) return null;
  const { state } = save;
  const { player, world, pontificate: pont } = state;
  if (!pont || !player) return null;

  const years = quarterOf(world.turn).anio;
  const resigned = pont.fin === 'RENUNCIA';
  const inherited = world.collegeOfCardinals.length;
  const trend = (id: MetricId): string => {
    const delta = (world.metrics[id] - pont.inicio[id]) * (LOWER_IS_BETTER.has(id) ? -1 : 1);
    return delta >= 3 ? vacantTexts.mejor : delta <= -3 ? vacantTexts.peor : vacantTexts.igual;
  };

  return (
    <GameScreen
      escena="silla"
      antetitulo={vacantTexts.antetitulo}
      titulo={resigned ? vacantTexts.renunciaTitulo : vacantTexts.titulo}
      proemio={resigned ? vacantTexts.renunciaProemio : vacantTexts.proemio}
      nota={vacantTexts.siguiente}
      accion={
        <Button
          variant="oro"
          disabled={busy}
          onClick={() => run(readEpilogue)}
          icon={<ArrowRight size={16} aria-hidden="true" />}
        >
          {vacantTexts.continuar}
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <Dossier title={vacantTexts.pontificado}>
          <div className="flex items-start gap-4">
            <Fumata color="negra" className="h-20 w-16 shrink-0" />
            <div>
              <p className="font-titulo text-xl font-bold leading-tight text-purpura">
                {player.nombrePontificio}
              </p>
              <p className="text-sm text-tinta/80">{player.nombreSecular}</p>
            </div>
          </div>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed">
            <li>
              {years === 1 ? vacantTexts.duracion.uno : fill(vacantTexts.duracion.varios, { n: years })}{' '}
              {fill(resigned ? vacantTexts.edadRenuncia : vacantTexts.edad, { edad: popeAge(state) })}
            </li>
            <li>{count(pont.viajes.length, vacantTexts.viajes)}</li>
            <li>{count(pont.creados.length, vacantTexts.creados)}</li>
          </ul>
        </Dossier>

        <Dossier title={vacantTexts.iglesia} index={1}>
          <SedeVacanteEmblem className="mx-auto mb-4 h-24 w-auto" />
          <MetricList metrics={world.metrics} trend={trend} />
        </Dossier>

        <Dossier title={vacantTexts.colegio} index={2}>
          <ul className="space-y-1 text-sm">
            {BLOCS.map((bloc) => {
              const old = world.collegeOfCardinals.filter((c) => c.bloque === bloc).length;
              const mine = pont.creados.filter((c) => c.bloque === bloc).length;
              return (
                <li key={bloc} className="flex items-baseline justify-between gap-3">
                  <span className="font-titulo font-semibold">{blocLabels[bloc].nombre}</span>
                  <span className="shrink-0 font-cifra text-xs text-tinta/80">
                    {old} heredados · {mine} tuyos
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 border-t border-tinta/15 pt-3 text-sm text-tinta/80">
            <span className="font-cifra font-semibold">{inherited}</span> líderes del Colegio que
            encontraste y <span className="font-cifra font-semibold">{pont.creados.length}</span>{' '}
            cardenales creados por ti.
          </p>
        </Dossier>
      </div>
    </GameScreen>
  );
}
