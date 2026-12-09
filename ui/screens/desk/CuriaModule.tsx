import { useId, useState } from 'react';
import { blocLabels, content, curiaPostLabels, deskTexts, habemusTexts } from '@data/index';
import { describeLevel } from '@engine/narrative/descriptors';
import { isOfficeDebt, openDebts, prefectCandidates } from '@engine/rules/desk';
import { blocksLeft } from '@engine/rules/deskCore';
import { CURIA_POSTS, type CuriaPost, type DebtVerdict, type GameState } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dialog } from '@ui/components/Dialog';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { Medallion } from '@ui/components/Medallion';
import { RichText } from '@ui/components/RichText';
import { fill, plural } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

type Move = 'CONFIRMAR' | 'NOMBRAR';

/** Configuración de la Curia y liquidación de las promesas del Cónclave. */
export function CuriaModule({ state }: { state: GameState }) {
  const confirmSeat = useGameStore((s) => s.confirmSeat);
  const appointSeat = useGameStore((s) => s.appointSeat);
  const resolveDebt = useGameStore((s) => s.resolveDebt);
  const [post, setPost] = useState<CuriaPost | null>(null);
  const [move, setMove] = useState<Move | null>(null);
  const [candidate, setCandidate] = useState('');
  const [verdict, setVerdict] = useState<{ cardinalId: string; debtId: string; verdict: DebtVerdict } | null>(null);
  const [busy, run] = useBusy();
  const candidateId = useId();
  const noTime = blocksLeft(state) <= 0;
  const seat = post ? state.world.curiaAppointments[post] : null;
  const candidates = post ? prefectCandidates(state, post, content) : [];
  const debts = openDebts(state);
  const seatedIds = new Set(CURIA_POSTS.map((p) => state.world.curiaAppointments[p].titularId));

  const open = (target: CuriaPost) => {
    const current = state.world.curiaAppointments[target];
    setPost(target);
    setMove(current.estatus === 'DONEC_ALITER_PROVIDEATUR' ? null : 'NOMBRAR');
    setCandidate(prefectCandidates(state, target, content)[0]?.cardinal.id ?? '');
  };

  const ready = move === 'CONFIRMAR' || (move === 'NOMBRAR' && candidate !== '');

  return (
    <div className="space-y-4">
      <Dossier title={deskTexts.curia}>
        <p className="text-sm leading-relaxed text-tinta/80">
          <RichText text={deskTexts.curiaNota} />
        </p>
        <ul className="mt-3 divide-y divide-tinta/10">
          {CURIA_POSTS.map((id) => {
            const current = state.world.curiaAppointments[id];
            const vacant = current.estatus === 'VACANTE';
            const loyalty = describeLevel(current.lealtad);
            const skill = describeLevel(current.competencia);
            return (
              <li key={id} className="py-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-titulo font-bold">{curiaPostLabels[id]}</p>
                    {vacant ? (
                      <p className="font-semibold text-purpura">{deskTexts.estatus.VACANTE}</p>
                    ) : (
                      <>
                        <p>
                          {current.titularNombre}
                          <span className="text-tinta/70"> · {deskTexts.estatus[current.estatus]}</span>
                        </p>
                        <p>
                          Lealtad <span className={TONE_CLASS[loyalty.tono]}>{loyalty.etiqueta}</span>,
                          competencia <span className={TONE_CLASS[skill.tono]}>{skill.etiqueta}</span>.
                        </p>
                        {current.rodaje > 0 && (
                          <p className="text-[#8a5a12]">{plural(current.rodaje, deskTexts.rodaje)}</p>
                        )}
                      </>
                    )}
                  </div>
                  <Button
                    variant="tinta"
                    className="shrink-0"
                    disabled={noTime || busy}
                    onClick={() => open(id)}
                    aria-label={`${vacant ? deskTexts.cubrir : deskTexts.decidir}: ${curiaPostLabels[id]}`}
                  >
                    {vacant ? deskTexts.cubrir : deskTexts.decidir}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </Dossier>

      <Dossier title={deskTexts.deudas} index={1}>
        {debts.length === 0 ? (
          <p className="text-sm leading-relaxed">{deskTexts.sinDeudas}</p>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-tinta/80">{deskTexts.deudasNota}</p>
            <ul className="mt-3 divide-y divide-tinta/10">
              {debts.map(({ cardinal, debt }) => (
                <li key={debt.id} className="py-3 text-sm">
                  <p className="flex items-center gap-2.5">
                    <Medallion nombre={cardinal.nombre} bloque={cardinal.bloque} id={cardinal.id} ficha size="sm" />
                    <span className="font-titulo font-bold">{cardinal.nombre}</span>
                    <span className="font-cifra text-xs text-purpura">
                      {' '}
                      · {debt.ilicita ? habemusTexts.simonia : habemusTexts.capitulacion}
                    </span>
                  </p>
                  <p className="leading-relaxed">{debt.descripcion}</p>
                  {isOfficeDebt(debt) && (
                    <p className="mt-1 text-tinta/75">
                      {deskTexts.deudaCargo}
                      {!seatedIds.has(cardinal.id) && ' Ahora mismo no dirige ninguno.'}
                    </p>
                  )}
                  <div className="mt-2 flex gap-2">
                    {!isOfficeDebt(debt) && (
                      <Button
                        variant="tinta"
                        disabled={noTime || busy}
                        onClick={() => setVerdict({ cardinalId: cardinal.id, debtId: debt.id, verdict: 'HONRAR' })}
                        aria-label={`${deskTexts.honrar} la promesa a ${cardinal.nombre}`}
                      >
                        {deskTexts.honrar}
                      </Button>
                    )}
                    <Button
                      variant="peligro"
                      disabled={noTime || busy}
                      onClick={() => setVerdict({ cardinalId: cardinal.id, debtId: debt.id, verdict: 'ROMPER' })}
                      aria-label={`${deskTexts.romper} la promesa a ${cardinal.nombre}`}
                    >
                      {deskTexts.romper}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Dossier>

      <Dialog
        open={post !== null}
        onClose={() => setPost(null)}
        title={post ? curiaPostLabels[post] : ''}
        wide
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setPost(null)}>
              {deskTexts.mantener}
            </Button>
            <Button
              disabled={!ready || busy}
              onClick={() =>
                post &&
                run(async () => {
                  if (move === 'CONFIRMAR') await confirmSeat(post);
                  else await appointSeat(post, candidate);
                  setPost(null);
                })
              }
            >
              {deskTexts.ejecutar}
            </Button>
          </>
        }
      >
        {seat && (
          <>
            <fieldset>
              <legend className="sr-only">Qué hacer con el despacho</legend>
              <div className="space-y-2">
                {seat.estatus === 'DONEC_ALITER_PROVIDEATUR' && (
                  <ChoiceCard
                    name="movimiento"
                    value="CONFIRMAR"
                    checked={move === 'CONFIRMAR'}
                    onSelect={() => setMove('CONFIRMAR')}
                    title={`${deskTexts.confirmar}: ${seat.titularNombre}`}
                  >
                    {deskTexts.confirmarNota}
                  </ChoiceCard>
                )}
                <ChoiceCard
                  name="movimiento"
                  value="NOMBRAR"
                  checked={move === 'NOMBRAR'}
                  onSelect={() => setMove('NOMBRAR')}
                  title={seat.estatus === 'VACANTE' ? deskTexts.nombrar : `${deskTexts.relevar}: ${seat.titularNombre}`}
                >
                  {seat.estatus === 'VACANTE' ? deskTexts.nombrarNota : deskTexts.relevarNota}
                </ChoiceCard>
              </div>
            </fieldset>
            {move === 'NOMBRAR' && (
              <div className="mt-3">
                <label htmlFor={candidateId} className="font-titulo text-sm font-bold tracking-wide">
                  {deskTexts.candidato}
                </label>
                <select
                  id={candidateId}
                  value={candidate}
                  onChange={(event) => setCandidate(event.target.value)}
                  className="mt-1 block min-h-[44px] w-full rounded-sm border border-tinta/30 bg-white/60 px-3 py-2 text-base text-tinta"
                >
                  {candidates.map(({ cardinal, lealtad, competencia }) => (
                    <option key={cardinal.id} value={cardinal.id}>
                      {fill(deskTexts.candidatoLinea, {
                        nombre: cardinal.nombre,
                        bloque: blocLabels[cardinal.bloque].nombre,
                        lealtad: describeLevel(lealtad).etiqueta,
                        aptitud: describeLevel(competencia).etiqueta,
                      })}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </>
        )}
      </Dialog>

      <Dialog
        open={verdict !== null}
        onClose={() => setVerdict(null)}
        title={verdict?.verdict === 'HONRAR' ? deskTexts.honrarTitulo : deskTexts.romperTitulo}
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setVerdict(null)}>
              {deskTexts.mantener}
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                verdict &&
                run(async () => {
                  await resolveDebt(verdict.cardinalId, verdict.debtId, verdict.verdict);
                  setVerdict(null);
                })
              }
            >
              {verdict?.verdict === 'HONRAR' ? deskTexts.honrar : deskTexts.romper}
            </Button>
          </>
        }
      >
        <p>{verdict?.verdict === 'HONRAR' ? deskTexts.honrarTexto : deskTexts.romperTexto}</p>
      </Dialog>
    </div>
  );
}
