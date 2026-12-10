import { content, householdTexts as t } from '@data/index';
import { describeRisk } from '@engine/narrative/descriptors';
import {
  canDonate,
  checkupBlock,
  confessionBlock,
  houseOf,
  incidentRisk,
  retreatBlock,
  type HouseholdBlock,
} from '@engine/rules/household';
import { ADVISORS, CONFESSIONS, GUARD_LEVELS, POPEMOBILES, type GameState } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

const rules = content.household;
const euros = (thousands: number): string =>
  fill(t.miles, { n: new Intl.NumberFormat('es-ES').format(Math.round(thousands * 1000)) });
const blocks = (n: number): string => (n === 1 ? t.bloques.uno : fill(t.bloques.varios, { n }));

/** Casa Pontificia: donaciones personales, seguridad, salud, vida espiritual y asesores laicos. */
export type HouseholdPart = 'bolsa' | 'seguridad' | 'salud' | 'asesores';
const ALL_PARTS: HouseholdPart[] = ['bolsa', 'seguridad', 'salud', 'asesores'];

/** La Casa Pontificia. `partes` limita qué secciones se muestran. */
export function HouseholdModule({ state, partes = ALL_PARTS }: { state: GameState; partes?: HouseholdPart[] }) {
  const show = (part: HouseholdPart) => partes.includes(part);
  const store = useGameStore();
  const [busy, run] = useBusy();
  const house = houseOf(state, content);
  const risk = describeRisk(Math.min(100, incidentRisk(state, content) * 700));

  const practice = (
    key: string,
    text: { titulo: string; nota: string },
    cost: number,
    block: HouseholdBlock | null,
    action: () => Promise<void>,
  ) => (
    <li key={key} className="py-3 text-sm">
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-titulo font-bold">{text.titulo}</span>
        <span className="shrink-0 font-cifra text-xs text-tinta/70">{blocks(cost)}</span>
      </p>
      <p className="mt-0.5 leading-relaxed">{text.nota}</p>
      <div className="mt-2">
        <Button variant="tinta" disabled={block !== null || busy} onClick={() => run(action)}>
          {t.hacer}
        </Button>
        {block && <p className="mt-1 text-xs text-tinta/70">{t.bloqueos[block]}</p>}
      </div>
    </li>
  );

  return (
    <div className="space-y-4">
      {house.incidente && (
        <p role="alert" className="rounded-sm border-2 border-purpura bg-pergamino px-4 py-3 text-sm font-semibold text-purpura">
          {t.incidentes[house.incidente]}
        </p>
      )}

      {show('bolsa') && (
        <Dossier title={t.titulo}>
          <p className="text-sm leading-relaxed text-tinta/80">{t.nota}</p>
          <h4 className="mt-4 font-titulo text-sm font-bold">{t.peculio}</h4>
          <p className="text-sm leading-relaxed">
            {fill(t.peculioNota, { mes: euros(rules.asignacionSemanal * 4) })}{' '}
            <span className="font-cifra font-semibold">{fill(t.saldo, { saldo: euros(house.peculio) })}</span>
          </p>
          <h4 className="mt-4 font-titulo text-sm font-bold">{t.obras}</h4>
          <ul className="divide-y divide-tinta/10">
            {rules.donaciones.map((donation) => {
              const times = house.donaciones[donation.id] ?? 0;
              const affordable = canDonate(state, donation.id, content);
              return (
                <li key={donation.id} className="py-3 text-sm">
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="font-titulo font-bold">{donation.titulo}</span>
                    <span className="shrink-0 text-xs italic text-tinta/70">{donation.anonima ? t.anonima : t.publica}</span>
                  </p>
                  <p className="mt-0.5 leading-relaxed">{donation.texto}</p>
                  {times > 0 && (
                    <p className="mt-0.5 text-xs italic text-tinta/70">
                      {times === 1 ? t.repetida.uno : fill(t.repetida.varios, { n: times })}
                    </p>
                  )}
                  <div className="mt-2">
                    <Button
                      variant="tinta"
                      disabled={!affordable || busy}
                      aria-label={fill(t.darAria, { coste: euros(donation.coste), titulo: donation.titulo })}
                      onClick={() => run(() => store.giveAlms(donation.id))}
                    >
                      {fill(t.dar, { coste: euros(donation.coste) })}
                    </Button>
                    {!affordable && <p className="mt-1 text-xs text-tinta/70">{t.sinFondos}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </Dossier>
      )}

      {show('seguridad') && (
        <Dossier title={t.seguridad}>
          <p className="text-sm leading-relaxed text-tinta/80">{t.seguridadNota}</p>
          <p className="mt-2 text-sm">
            {t.riesgo} <span className={TONE_CLASS[risk.tono]}>{risk.etiqueta}</span>.
          </p>
          <fieldset className="mt-3" disabled={busy}>
            <legend className="font-titulo text-xs font-bold text-tinta/70">{t.papamovil}</legend>
            <div className="mt-1 space-y-2">
              {POPEMOBILES.map((option) => (
                <ChoiceCard
                  key={option}
                  name="papamovil"
                  value={option}
                  checked={house.papamovil === option}
                  onSelect={() => house.papamovil !== option && run(() => store.choosePopemobile(option))}
                  title={t.papamoviles[option].nombre}
                >
                  {t.papamoviles[option].nota}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-3" disabled={busy}>
            <legend className="font-titulo text-xs font-bold text-tinta/70">{t.guardia}</legend>
            <div className="mt-1 space-y-2">
              {GUARD_LEVELS.map((option) => (
                <ChoiceCard
                  key={option}
                  name="guardia"
                  value={option}
                  checked={house.guardia === option}
                  onSelect={() => house.guardia !== option && run(() => store.chooseGuard(option))}
                  title={t.guardias[option].nombre}
                >
                  {t.guardias[option].nota}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>
        </Dossier>
      )}

      {show('salud') && (
        <Dossier title={t.salud}>
          <ul className="divide-y divide-tinta/10">
            {practice('revision', t.revision, rules.revision.bloques, checkupBlock(state, content), store.seeDoctor)}
            {CONFESSIONS.map((kind) =>
              practice(kind, t.confesiones[kind], rules.confesiones[kind].bloques, confessionBlock(state, kind, content), () =>
                store.goToConfession(kind),
              ),
            )}
            {practice('ejercicios', t.ejercicios, rules.ejercicios.bloques, retreatBlock(state, content), store.makeRetreat)}
          </ul>
        </Dossier>
      )}

      {show('asesores') && (
        <Dossier title={t.asesores}>
          <p className="text-sm leading-relaxed text-tinta/80">{t.asesoresNota}</p>
          <div className="mt-2 space-y-2">
            {ADVISORS.map((advisor) => {
              const hired = house.asesores.includes(advisor);
              return (
                <label
                  key={advisor}
                  className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-sm border px-4 py-3 text-sm ${hired ? 'border-purpura bg-purpura/10' : 'border-tinta/20 hover:bg-tinta/5'}`}
                >
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 accent-[#7A1C24]"
                    checked={hired}
                    disabled={busy}
                    onChange={() => run(() => store.hireAdvisor(advisor))}
                  />
                  <span>
                    <span className="block font-titulo font-bold">{t.asesor[advisor].nombre}</span>
                    <span className="block leading-relaxed">{t.asesor[advisor].ve}</span>
                    {hired && <span className="block text-xs italic text-purpura">{t.contratado}</span>}
                  </span>
                </label>
              );
            })}
          </div>
        </Dossier>
      )}
    </div>
  );
}
