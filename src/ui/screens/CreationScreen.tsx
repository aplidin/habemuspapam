import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import {
  attributeLabels,
  content,
  creationTexts,
  draftIssueTexts,
  languageLabels,
  regionLabels,
} from '@data/index';
import {
  ATTRIBUTE_KEYS,
  ATTRIBUTE_MAX,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
  ageBandFor,
  backgroundOf,
  buildPlayer,
  createDraft,
  draftAttributes,
  grantedLanguages,
  inspectDraft,
  motherTonguesOf,
  pointsSpent,
  type AttributeKey,
} from '@engine/rules/character';
import {
  LANGUAGE_IDS,
  PLAYER_AGE_MAX,
  PLAYER_AGE_MIN,
  type Background,
  type CardinalDraft,
  type LanguageId,
  type RegionId,
} from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { CharacterSheet } from '@ui/components/CharacterSheet';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dossier } from '@ui/components/Dossier';
import { GameScreen } from '@ui/components/GameScreen';

const { creation } = content;
const LAST_STEP = creationTexts.pasos.length - 1;
const NO_POINTS = { pastoral: 0, gobierno: 0, diplomacia: 0, doctrina: 0 };

const fieldClass =
  'mt-1 block min-h-[44px] w-full rounded-sm border border-tinta/30 bg-white/60 px-3 py-2 font-lectura text-base text-tinta';

/** Asistente de creación del cardenal elector, en cinco pasos. */
export function CreationScreen() {
  const createCardinal = useGameStore((s) => s.createCardinal);
  const [draft, setDraft] = useState<CardinalDraft>(() => createDraft(creation));
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const ids = { name: useId(), age: useId(), tongue: useId(), ageNote: useId(), nameHelp: useId() };

  const background = backgroundOf(draft, creation);
  const attributes = draftAttributes(draft, creation);
  const granted = grantedLanguages(draft, creation);
  const pointsLeft = creation.puntosLibres - pointsSpent(draft);
  const languagesLeft = background.idiomasLibres - draft.idiomasElegidos.length;
  const issues = inspectDraft(draft, creation);
  const preview = useMemo(() => buildPlayer(draft, creation), [draft]);
  const nameLength = draft.nombreSecular.trim().length;
  const nameValid = nameLength >= NAME_MIN_LENGTH && nameLength <= NAME_MAX_LENGTH;
  const canAdvance = step !== 0 || nameValid;

  const patch = (changes: Partial<CardinalDraft>) => setDraft((d) => ({ ...d, ...changes }));

  const chooseOrigin = (region: RegionId) => {
    const tongue = motherTonguesOf({ origenRegional: region }, creation)[0];
    if (!tongue) return;
    setDraft((d) => {
      const fixed = backgroundOf(d, creation).idiomasFijos;
      return {
        ...d,
        origenRegional: region,
        lenguaMaterna: tongue,
        idiomasElegidos: d.idiomasElegidos.filter((l) => l !== tongue && !fixed.includes(l)),
      };
    });
  };

  const chooseTongue = (tongue: LanguageId) =>
    setDraft((d) => ({
      ...d,
      lenguaMaterna: tongue,
      idiomasElegidos: d.idiomasElegidos.filter((l) => l !== tongue),
    }));

  // Cambiar de trayectoria reinicia talentos y lenguas elegidas: parten de otra base.
  const chooseBackground = (id: Background) =>
    setDraft((d) => (d.trasfondo === id ? d : { ...d, trasfondo: id, puntos: NO_POINTS, idiomasElegidos: [] }));

  const adjust = (key: AttributeKey, amount: number) =>
    setDraft((d) => ({ ...d, puntos: { ...d.puntos, [key]: d.puntos[key] + amount } }));

  const toggleLanguage = (language: LanguageId) =>
    setDraft((d) => ({
      ...d,
      idiomasElegidos: d.idiomasElegidos.includes(language)
        ? d.idiomasElegidos.filter((l) => l !== language)
        : [...d.idiomasElegidos, language],
    }));

  const confirm = async () => {
    setBusy(true);
    try {
      await createCardinal(draft);
    } finally {
      setBusy(false);
    }
  };

  return (
    <GameScreen
      escena="mitra"
      antetitulo={creationTexts.antetitulo}
      titulo={creationTexts.titulo}
      proemio={creationTexts.proemio}
    >
      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <Dossier
          key={step}
          title={`${creationTexts.pasos[step]} · paso ${step + 1} de ${LAST_STEP + 1}`}
          className="lg:col-span-2"
        >
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (step < LAST_STEP) {
                if (canAdvance) setStep(step + 1);
              } else if (issues.length === 0) {
                void confirm();
              }
            }}
          >
            {step === 0 && (
              <div className="space-y-5">
                <div>
                  <label htmlFor={ids.name} className="font-titulo text-sm font-bold tracking-wide">
                    {creationTexts.nombre}
                  </label>
                  <input
                    id={ids.name}
                    type="text"
                    name="nombre"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={NAME_MAX_LENGTH}
                    placeholder={creationTexts.nombreEjemplo}
                    aria-describedby={ids.nameHelp}
                    value={draft.nombreSecular}
                    onChange={(event) => patch({ nombreSecular: event.target.value })}
                    className={fieldClass}
                  />
                  <p id={ids.nameHelp} className="mt-1 text-sm text-tinta/75">
                    {creationTexts.nombreAyuda}
                  </p>
                </div>

                <div>
                  <label htmlFor={ids.age} className="font-titulo text-sm font-bold tracking-wide">
                    {creationTexts.edad}:{' '}
                    <span className="font-cifra text-base">{draft.edad}</span> años
                  </label>
                  <input
                    id={ids.age}
                    type="range"
                    min={PLAYER_AGE_MIN}
                    max={PLAYER_AGE_MAX}
                    step={1}
                    value={draft.edad}
                    aria-describedby={ids.ageNote}
                    onChange={(event) => patch({ edad: Number(event.target.value) })}
                    className="mt-2 block h-11 w-full accent-[#7A1C24]"
                  />
                  <p id={ids.ageNote} className="text-sm text-tinta/85">
                    {ageBandFor(draft.edad, creation).nota}
                  </p>
                </div>

                <fieldset>
                  <legend className="font-titulo text-sm font-bold tracking-wide">
                    {creationTexts.origen}
                  </legend>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {creation.origenes.map(({ region }) => (
                      <ChoiceCard
                        key={region}
                        name="origen"
                        value={region}
                        checked={draft.origenRegional === region}
                        onSelect={() => chooseOrigin(region)}
                        title={regionLabels[region].nombre}
                      />
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor={ids.tongue} className="font-titulo text-sm font-bold tracking-wide">
                    {creationTexts.lenguaMaterna}
                  </label>
                  <select
                    id={ids.tongue}
                    value={draft.lenguaMaterna}
                    onChange={(event) => chooseTongue(event.target.value as LanguageId)}
                    className={fieldClass}
                  >
                    {motherTonguesOf(draft, creation).map((language) => (
                      <option key={language} value={language}>
                        {languageLabels[language]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {step === 1 && (
              <fieldset>
                <legend className="font-titulo text-sm font-bold tracking-wide">
                  {creationTexts.trasfondo}
                </legend>
                <div className="mt-2 space-y-2">
                  {creation.trasfondos.map((option) => (
                    <ChoiceCard
                      key={option.id}
                      name="trasfondo"
                      value={option.id}
                      checked={draft.trasfondo === option.id}
                      onSelect={() => chooseBackground(option.id)}
                      title={option.nombre}
                    >
                      {option.descripcion}
                    </ChoiceCard>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 2 && (
              <div>
                <p className="text-sm leading-relaxed text-tinta/85">{creationTexts.talentosAyuda}</p>
                <p role="status" className="mt-3 font-titulo text-sm font-bold tracking-wide">
                  Puntos por repartir: <span className="font-cifra text-base">{pointsLeft}</span>
                </p>
                <ul className="mt-2 divide-y divide-tinta/10">
                  {ATTRIBUTE_KEYS.map((key) => (
                    <li key={key} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="font-titulo text-sm font-bold tracking-wide">
                          {attributeLabels[key].nombre}
                        </p>
                        <p className="text-sm text-tinta/75">{attributeLabels[key].glosa}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Quitar un punto de ${attributeLabels[key].nombre}`}
                          disabled={draft.puntos[key] <= 0}
                          onClick={() => adjust(key, -1)}
                          className="grid h-11 w-11 place-items-center rounded-sm border border-tinta/30 hover:bg-tinta/5 disabled:opacity-35"
                        >
                          <Minus size={16} aria-hidden="true" />
                        </button>
                        <span
                          className="w-6 text-center font-cifra text-lg font-semibold"
                          aria-label={`${attributeLabels[key].nombre}: ${attributes[key]} de ${ATTRIBUTE_MAX}`}
                        >
                          {attributes[key]}
                        </span>
                        <button
                          type="button"
                          aria-label={`Añadir un punto a ${attributeLabels[key].nombre}`}
                          disabled={pointsLeft <= 0 || attributes[key] >= ATTRIBUTE_MAX}
                          onClick={() => adjust(key, 1)}
                          className="grid h-11 w-11 place-items-center rounded-sm border border-tinta/30 hover:bg-tinta/5 disabled:opacity-35"
                        >
                          <Plus size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {step === 3 && (
              <fieldset>
                <legend className="font-titulo text-sm font-bold tracking-wide">
                  {creationTexts.lenguas}
                </legend>
                <p className="mt-1 text-sm leading-relaxed text-tinta/85">{creationTexts.lenguasAyuda}</p>
                <p className="mt-3 text-sm">
                  Ya hablas: <strong>{granted.map((l) => languageLabels[l]).join(', ')}</strong>.
                </p>
                <p role="status" className="mt-1 font-titulo text-sm font-bold tracking-wide">
                  Lenguas por elegir: <span className="font-cifra text-base">{languagesLeft}</span>
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {LANGUAGE_IDS.filter((l) => !granted.includes(l)).map((language) => {
                    const checked = draft.idiomasElegidos.includes(language);
                    return (
                      <label
                        key={language}
                        className={[
                          'flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm border px-3 py-2 text-sm',
                          checked ? 'border-purpura bg-purpura/10' : 'border-tinta/20 hover:bg-tinta/5',
                          !checked && languagesLeft <= 0 ? 'cursor-not-allowed opacity-45' : '',
                        ].join(' ')}
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[#7A1C24]"
                          checked={checked}
                          disabled={!checked && languagesLeft <= 0}
                          onChange={() => toggleLanguage(language)}
                        />
                        {languageLabels[language]}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {step === LAST_STEP && (
              <div>
                <p className="font-titulo text-sm font-bold tracking-wide">{creationTexts.resumen}</p>
                <p className="mt-1 text-sm leading-relaxed text-tinta/85">{creationTexts.resumenAyuda}</p>
                <div className="mt-4 rounded-sm border border-tinta/15 p-4 lg:hidden">
                  <CharacterSheet
                    player={preview}
                    trayectoria={background.nombre}
                    sinNombre={creationTexts.sinNombre}
                  />
                </div>
                {pointsLeft > 0 && (
                  <p className="mt-3 text-sm text-[#8a5a12]">
                    Te quedan {pointsLeft} {pointsLeft === 1 ? 'punto' : 'puntos'} de talento sin
                    repartir.
                  </p>
                )}
                {languagesLeft > 0 && (
                  <p className="mt-1 text-sm text-[#8a5a12]">
                    Aún puedes aprender {languagesLeft}{' '}
                    {languagesLeft === 1 ? 'lengua más' : 'lenguas más'}.
                  </p>
                )}
                {issues.length > 0 && (
                  <ul role="alert" className="mt-3 space-y-1 text-sm font-semibold text-purpura">
                    {issues.map((issue) => (
                      <li key={issue}>{draftIssueTexts[issue]}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-tinta/15 pt-4 sm:flex-row sm:justify-between">
              <Button
                variant="tinta"
                disabled={step === 0 || busy}
                onClick={() => setStep(step - 1)}
                icon={<ArrowLeft size={16} aria-hidden="true" />}
              >
                Atrás
              </Button>
              {step < LAST_STEP ? (
                <Button type="submit" disabled={!canAdvance} icon={<ArrowRight size={16} aria-hidden="true" />}>
                  Continuar
                </Button>
              ) : (
                <Button type="submit" disabled={busy || issues.length > 0}>
                  {creationTexts.confirmar}
                </Button>
              )}
            </div>
            {step === 0 && !nameValid && (
              <p className="mt-2 text-right text-sm text-tinta/75">{draftIssueTexts.NOMBRE}</p>
            )}
          </form>
        </Dossier>

        <Dossier title={creationTexts.ficha} index={1} className="hidden lg:block">
          <CharacterSheet
            player={preview}
            trayectoria={background.nombre}
            sinNombre={creationTexts.sinNombre}
          />
        </Dossier>
      </div>
    </GameScreen>
  );
}
