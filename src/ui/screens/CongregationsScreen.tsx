import { Mic } from 'lucide-react';
import { useId, useState } from 'react';
import {
  attributeLabels,
  blocExpectations,
  blocLabels,
  congregationsTexts,
  content,
  creationTexts,
  languageLabels,
} from '@data/index';
import { describeAffinity, summarizeBlocs } from '@engine/narrative/descriptors';
import {
  blocAffinity,
  chosenOptions,
  countUnderstanding,
  isSpeechReady,
} from '@engine/rules/speech';
import type { LanguageId, SpeechChoices, SpeechDuration } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { CharacterSheet } from '@ui/components/CharacterSheet';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dialog } from '@ui/components/Dialog';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { GameScreen } from '@ui/components/GameScreen';
import { RichText } from '@ui/components/RichText';

const { speech } = content;

/** Congregaciones Generales: el jugador compone y pronuncia su intervención. */
export function CongregationsScreen() {
  const save = useGameStore((s) => s.activeSave);
  const deliverSpeech = useGameStore((s) => s.deliverSpeech);
  const languageId = useId();
  const player = save?.state.player ?? null;

  const [choices, setChoices] = useState<SpeechChoices>(() => ({
    pasajes: {},
    idioma: player?.idiomas.includes('it') ? 'it' : (player?.idiomas[0] ?? 'it'),
    duracion: 'MEDIDO',
  }));
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!save || !player) return null;
  const cardinals = save.state.world.collegeOfCardinals;
  const blocs = summarizeBlocs(cardinals);
  const draftText = chosenOptions(choices, speech);
  const ready = isSpeechReady(choices, player, speech);
  const understood = countUnderstanding(cardinals, choices.idioma);
  const background = content.creation.trasfondos.find((b) => b.id === player.trasfondo);

  const pronounce = async () => {
    setBusy(true);
    try {
      await deliverSpeech(choices);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <GameScreen
      escena="aula"
      antetitulo={congregationsTexts.antetitulo}
      titulo={congregationsTexts.titulo}
      proemio={congregationsTexts.proemio}
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <div className="space-y-4 lg:col-span-2">
          {speech.secciones.map((section, index) => (
            <Dossier key={section.id} title={`${index + 1}. ${section.titulo}`} index={index}>
              <fieldset>
                <legend className="text-sm leading-relaxed text-tinta/85">{section.pregunta}</legend>
                <div className="mt-2 space-y-2">
                  {section.opciones.map((option) => (
                    <ChoiceCard
                      key={option.id}
                      name={section.id}
                      value={option.id}
                      checked={choices.pasajes[section.id] === option.id}
                      onSelect={() =>
                        setChoices((c) => ({ ...c, pasajes: { ...c.pasajes, [section.id]: option.id } }))
                      }
                      title={option.titulo}
                      aside={option.atributo ? attributeLabels[option.atributo].nombre : undefined}
                    >
                      {option.texto}
                    </ChoiceCard>
                  ))}
                </div>
              </fieldset>
            </Dossier>
          ))}

          <Dossier title={`${speech.secciones.length + 1}. Voz y medida`} index={3}>
            <label htmlFor={languageId} className="font-titulo text-sm font-bold tracking-wide">
              {congregationsTexts.idioma}
            </label>
            <select
              id={languageId}
              value={choices.idioma}
              onChange={(event) => setChoices((c) => ({ ...c, idioma: event.target.value as LanguageId }))}
              className="mt-1 block min-h-[44px] w-full rounded-sm border border-tinta/30 bg-white/60 px-3 py-2 text-base text-tinta"
            >
              {player.idiomas.map((language) => (
                <option key={language} value={language}>
                  {languageLabels[language]}
                </option>
              ))}
            </select>
            <p role="status" className="mt-1 text-sm text-tinta/85">
              <span className="font-cifra font-semibold">{understood}</span> de los{' '}
              <span className="font-cifra font-semibold">{cardinals.length}</span> cardenales más
              influyentes te entenderán sin intérprete.
            </p>

            <fieldset className="mt-5">
              <legend className="font-titulo text-sm font-bold tracking-wide">
                {congregationsTexts.duracion}
              </legend>
              <div className="mt-2 space-y-2">
                {speech.duraciones.map((duration) => (
                  <ChoiceCard
                    key={duration.id}
                    name="duracion"
                    value={duration.id}
                    checked={choices.duracion === duration.id}
                    onSelect={() => setChoices((c) => ({ ...c, duracion: duration.id as SpeechDuration }))}
                    title={duration.nombre}
                  >
                    {duration.descripcion}
                  </ChoiceCard>
                ))}
              </div>
            </fieldset>
          </Dossier>

          <Dossier title={congregationsTexts.borrador} index={4}>
            {draftText ? (
              <div className="space-y-3 text-base italic leading-relaxed">
                {draftText.map((option) => (
                  <p key={option.id}>{option.texto}</p>
                ))}
              </div>
            ) : (
              <p className="text-sm italic text-tinta/70">{congregationsTexts.borradorVacio}</p>
            )}
            <div className="mt-5 border-t border-tinta/15 pt-4">
              <Button
                block
                disabled={!ready || busy}
                onClick={() => setConfirming(true)}
                icon={<Mic size={16} aria-hidden="true" />}
              >
                {congregationsTexts.pronunciar}
              </Button>
            </div>
          </Dossier>
        </div>

        <div className="space-y-4">
          <Dossier title={congregationsTexts.aula} index={1}>
            <p className="text-sm leading-relaxed text-tinta/80">{congregationsTexts.aulaNota}</p>
            <ul className="mt-3 space-y-3 text-sm">
              {blocs.map(({ bloque, votos }) => {
                const mood = describeAffinity(blocAffinity(cardinals, bloque));
                return (
                  <li key={bloque}>
                    <p className="flex items-baseline justify-between gap-3">
                      <span className="font-titulo font-bold">{blocLabels[bloque].nombre}</span>
                      <span className="shrink-0 font-cifra text-xs text-tinta/75">{votos} votos</span>
                    </p>
                    <p className="leading-relaxed">{blocExpectations[bloque]}</p>
                    <p className="text-tinta/85">
                      Hoy te miran <span className={TONE_CLASS[mood.tono]}>{mood.etiqueta}</span>.
                    </p>
                  </li>
                );
              })}
            </ul>
          </Dossier>

          <Dossier title={creationTexts.ficha} index={2}>
            <CharacterSheet
              player={player}
              trayectoria={background?.nombre ?? ''}
              sinNombre={creationTexts.sinNombre}
            />
          </Dossier>
        </div>
      </div>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={congregationsTexts.confirmarTitulo}
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setConfirming(false)}>
              Seguir revisando
            </Button>
            <Button disabled={busy} onClick={() => void pronounce()}>
              {congregationsTexts.confirmarBoton}
            </Button>
          </>
        }
      >
        <p>
          <RichText text={congregationsTexts.confirmarTexto} />
        </p>
      </Dialog>
    </GameScreen>
  );
}
