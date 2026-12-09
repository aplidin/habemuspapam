import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import {
  antechamberTexts,
  blocLabels,
  content,
  curiaPostLabels,
  regionLabels,
} from '@data/index';
import {
  describeLevel,
  describeRisk,
  summarizeBlocs,
  votesToElect,
} from '@engine/narrative/descriptors';
import { CURIA_POSTS, REGION_IDS } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { GameScreen } from '@ui/components/GameScreen';
import { Medallion } from '@ui/components/Medallion';
import { WorldMap } from '@ui/art/WorldMap';
import { MetricList } from '@ui/components/MetricList';
import { SedeVacanteEmblem } from '@ui/art/SedeVacanteEmblem';
import { RichText } from '@ui/components/RichText';

/**
 * Antecámara del Cónclave: informe reservado sobre el estado de la Iglesia
 * con el que arranca toda partida. Lee exclusivamente del estado guardado.
 */
export function AntechamberScreen() {
  const save = useGameStore((s) => s.activeSave);
  const beginCreation = useGameStore((s) => s.beginCreation);
  const [busy, setBusy] = useState(false);

  if (!save) return null;
  const { world } = save.state;
  const blocs = summarizeBlocs(world.collegeOfCardinals);
  const needed = votesToElect(content.conclave.totalElectores, content.conclave.mayoriaRequerida);

  return (
    <GameScreen
      escena="basilica"
      antetitulo={antechamberTexts.antetitulo}
      titulo={antechamberTexts.titulo}
      proemio={antechamberTexts.proemio}
      nota={antechamberTexts.siguiente}
      accion={
        <Button
          variant="oro"
          disabled={busy}
          icon={<ArrowRight size={16} aria-hidden="true" />}
          onClick={() => {
            setBusy(true);
            void beginCreation().finally(() => setBusy(false));
          }}
        >
          {antechamberTexts.continuar}
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <div className="space-y-4">
          <Dossier title={antechamberTexts.estado} index={0}>
            <SedeVacanteEmblem className="mx-auto mb-4 h-24 w-auto" />
            <MetricList metrics={world.metrics} />
          </Dossier>

          <Dossier title={antechamberTexts.curia} index={1}>
            <p className="text-sm leading-relaxed text-tinta/80">
              <RichText text={antechamberTexts.curiaNota} />
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {CURIA_POSTS.map((post) => {
                const seat = world.curiaAppointments[post];
                return (
                  <li key={post}>
                    <span className="font-titulo font-semibold">{curiaPostLabels[post]}</span>
                    <br />
                    {seat.titularNombre}
                    <span className="text-tinta/70">
                      {' · '}lealtad {describeLevel(seat.lealtad).etiqueta}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Dossier>
        </div>

        <Dossier title={antechamberTexts.colegio} index={2}>
          <p className="text-sm leading-relaxed text-tinta/80">
            <span className="font-cifra font-semibold">{content.conclave.totalElectores}</span>{' '}
            electores. Hacen falta{' '}
            <span className="font-cifra font-semibold">{needed}</span> votos para elegir Papa.
          </p>
          <ul className="mt-3 space-y-4">
            {blocs.map(({ bloque, votos, lideres }) => (
              <li key={bloque}>
                <p className="flex items-baseline justify-between gap-3">
                  <span className="font-titulo text-sm font-bold">{blocLabels[bloque].nombre}</span>
                  <span className="shrink-0 font-cifra text-xs text-tinta/75">
                    {votos} votos
                  </span>
                </p>
                <p className="text-sm italic text-tinta/75">{blocLabels[bloque].divisa}</p>
                <ul className="mt-2 space-y-2 text-sm">
                  {lideres.map((c) => (
                    <li key={c.id} className="flex items-center gap-2.5">
                      <Medallion nombre={c.nombre} bloque={c.bloque} id={c.id} ficha />
                      <span className="leading-tight">
                        {c.nombre}
                        <span className="block text-xs text-tinta/70">{c.sede}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </Dossier>

        <Dossier title={antechamberTexts.regiones} index={3}>
          <div className="mb-4">
            <WorldMap regions={world.regions} />
          </div>
          <ul className="space-y-3 text-sm">
            {REGION_IDS.map((id) => {
              const region = world.regions[id];
              const vocaciones = describeLevel(region.vitalidadVocacional);
              const tension = describeRisk(region.tensionDoctrinal);
              const libertad = describeLevel(region.libertadReligiosa);
              return (
                <li key={id}>
                  <p className="font-titulo font-semibold">
                    {regionLabels[id].nombre}{' '}
                    <span className="font-cifra text-xs font-normal text-tinta/70">
                      {regionLabels[id].organismo}
                    </span>
                  </p>
                  <p className="leading-relaxed">
                    Vitalidad vocacional:{' '}
                    <span className={TONE_CLASS[vocaciones.tono]}>{vocaciones.etiqueta}</span>.
                    Tensión doctrinal:{' '}
                    <span className={TONE_CLASS[tension.tono]}>{tension.etiqueta}</span>. Libertad
                    religiosa: <span className={TONE_CLASS[libertad.tono]}>{libertad.etiqueta}</span>.
                  </p>
                </li>
              );
            })}
          </ul>
        </Dossier>
      </div>

    </GameScreen>
  );
}
