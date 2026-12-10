import { Phone, PhoneIncoming, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { content, leaderDossiers, phoneTexts as t, regionLabels } from '@data/index';
import { describeLevel } from '@engine/narrative/descriptors';
import { isInformed } from '@engine/rules/info';
import { callBlock, dealOdds, phoneOf, troubledCountries } from '@engine/rules/phone';
import { PHONE_STANCES, type GameState, type PhoneStance } from '@engine/types';
import type { PhoneCountryDef } from '@engine/types/content';
import { useGameStore } from '@store/gameStore';
import { Portrait } from '@ui/art/Portrait';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dossier } from '@ui/components/Dossier';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';
import { useRingPrefs } from '@ui/hooks/useRing';

const rapportLabel = (value: number): string =>
  value < 30 ? t.tratos.hostil : value < 50 ? t.tratos.frio : value < 70 ? t.tratos.correcto : t.tratos.cordial;

function Leader({ country, state, urgent = false }: { country: PhoneCountryDef; state: GameState; urgent?: boolean }) {
  const leader = leaderDossiers[country.id];
  const trato = phoneOf(state, content).trato[country.id] ?? country.trato;
  if (!leader) return null;
  return (
    <div className="flex items-start gap-3">
      <span className="block h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-tinta/20">
        <Portrait spec={leader.retrato} fondo={leader.fondo} laico className="h-full w-full" />
      </span>
      <div className="min-w-0 text-sm leading-snug">
        <p className="font-titulo font-bold">{leader.nombre}</p>
        <p className="text-tinta/75">
          {leader.cargo} de {leader.pais}
        </p>
        <p className="mt-1 italic">«{urgent ? leader.urgente : leader.saludo}»</p>
        <p className="mt-1 text-xs text-tinta/70">
          {t.trato}: <span className="font-semibold text-tinta">{rapportLabel(trato)}</span> · {t.libertad}:{' '}
          <span className="font-semibold text-tinta">{describeLevel(state.world.regions[country.region].libertadReligiosa).etiqueta}</span>
        </p>
      </div>
    </div>
  );
}

function Stances({ state, pais, name, onSay, busy }: { state: GameState; pais: string; name: string; onSay: (stance: PhoneStance) => void; busy: boolean }) {
  const [stance, setStance] = useState<PhoneStance | null>(null);
  const odds = dealOdds(state, pais, content);
  return (
    <form
      className="mt-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (stance) onSay(stance);
      }}
    >
      <fieldset className="space-y-2">
        <legend className="sr-only">{t.decir}</legend>
        {PHONE_STANCES.map((id) => (
          <ChoiceCard
            key={id}
            name={name}
            value={id}
            checked={stance === id}
            onSelect={() => setStance(id)}
            title={t.posturas[id].titulo}
            aside={id === 'NEGOCIAR' ? t.probabilidad[odds >= 0.6 ? 'alta' : odds >= 0.4 ? 'media' : 'baja'] : undefined}
          >
            {t.posturas[id].nota}
          </ChoiceCard>
        ))}
      </fieldset>
      <div className="mt-3">
        <Button type="submit" block disabled={!stance || busy}>
          {t.decir}
        </Button>
      </div>
    </form>
  );
}

/** El teléfono blanco: llamadas entrantes graves y la agenda de frentes abiertos. */
export function PhoneModule({ state }: { state: GameState }) {
  const callLeader = useGameStore((s) => s.callLeader);
  const pickUpPhone = useGameStore((s) => s.pickUpPhone);
  const { sonido, setSonido } = useRingPrefs();
  const [dialing, setDialing] = useState<string | null>(null);
  const [busy, run] = useBusy();

  const phone = phoneOf(state, content);
  const incoming = content.phone.paises.find((p) => p.id === phone.entrante) ?? null;
  const agenda = troubledCountries(state, content).filter((p) => p.id !== phone.entrante);
  const gate = callBlock(state, content);
  const quarter = state.world.act === 'ACT_3_PONTIFICATE';
  const last = phone.registro[phone.registro.length - 1];
  const nameOf = (pais: string) => leaderDossiers[pais]?.nombre ?? pais;

  return (
    <div className="space-y-4">
      {incoming && (
        <Dossier title={t.entrante}>
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-purpura">
            <PhoneIncoming size={18} aria-hidden="true" />
            {t.entranteAviso}
          </p>
          <Leader country={incoming} state={state} urgent />
          <Stances state={state} pais={incoming.id} name="llamada-entrante" busy={busy} onSay={(stance) => run(() => pickUpPhone(stance))} />
        </Dossier>
      )}

      <Dossier title={t.agenda} index={incoming ? 1 : 0}>
        <p className="text-sm leading-relaxed text-tinta/80">{t.intro}</p>
        <p className="mt-1 text-sm italic text-tinta/70">{t.nota}</p>
        {last && last.turno === state.world.turn && (
          <p role="status" className="mt-3 border-l-2 border-oro pl-3 text-sm font-semibold">
            {fill(t.resultados[last.resultado], { nombre: nameOf(last.pais) })}
          </p>
        )}
        {gate && (
          <p role="status" className="mt-3 text-sm font-semibold text-[#8a5a12]">
            {t.bloqueos[gate]}
          </p>
        )}
        {agenda.length === 0 && <p className="mt-3 text-sm italic">{t.sinFrentes}</p>}
        <ul className="mt-2 divide-y divide-tinta/15">
          {agenda.map((country) => (
            <li key={country.id} className="py-3">
              <p className="mb-2 text-sm font-semibold">
                {leaderDossiers[country.id]?.pais} · {regionLabels[country.region].nombre}
              </p>
              <p className="mb-2 text-sm leading-relaxed">{leaderDossiers[country.id]?.asunto}</p>
              {dialing === country.id ? (
                <>
                  <Leader country={country} state={state} />
                  {isInformed(state, country.region) && <p className="mt-2 text-xs font-semibold text-[#2f5a3a]">{t.informado}</p>}
                  <Stances
                    state={state}
                    pais={country.id}
                    name={`llamada-${country.id}`}
                    busy={busy}
                    onSay={(stance) =>
                      run(async () => {
                        await callLeader(country.id, stance);
                        setDialing(null);
                      })
                    }
                  />
                  <div className="mt-2">
                    <Button variant="tinta" block onClick={() => setDialing(null)}>
                      {t.colgar}
                    </Button>
                  </div>
                </>
              ) : (
                <Button variant="tinta" disabled={gate !== null || busy} onClick={() => setDialing(country.id)} icon={<Phone size={16} aria-hidden="true" />}>
                  {t.llamar}
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Dossier>

      {(phone.compromisos.length > 0 || phone.registro.length > 0) && (
        <Dossier title={t.registro} index={2}>
          {phone.compromisos.length > 0 && (
            <>
              <h4 className="font-titulo text-sm font-bold">{t.compromisos}</h4>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                {phone.compromisos.map((c) => (
                  <li key={c.pais}>{fill(t.compromiso[quarter ? 'trimestre' : 'semana'], { pais: nameOf(c.pais), n: c.vence })}</li>
                ))}
              </ul>
            </>
          )}
          <ul className="mt-2 space-y-1 text-sm">
            {[...phone.registro].reverse().map((call, i) => (
              <li key={`${call.turno}-${call.pais}-${i}`} className="leading-snug">
                <span className="font-cifra text-xs text-tinta/60">{call.turno} · </span>
                {fill(t.resultados[call.resultado], { nombre: nameOf(call.pais) })}
              </li>
            ))}
          </ul>
        </Dossier>
      )}

      <Button variant="tinta" onClick={() => setSonido(!sonido)} icon={sonido ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}>
        {sonido ? t.sonido.silenciar : t.sonido.activar}
      </Button>
    </div>
  );
}
