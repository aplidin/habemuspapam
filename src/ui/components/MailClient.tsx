import { useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, Lock, Mail, Newspaper } from 'lucide-react';
import { createPortal } from 'react-dom';
import { content, curiaPostLabels, governanceTexts, lawTexts, leaderDossiers, mailTexts as t, sceneTexts, metricLabels, osservatoreTexts, pontTexts, regionLabels } from '@data/index';
import { currentProposal, diagnosisBand, govOf, waywardCardinal } from '@engine/rules/governance';
import { inboxOf, type MailItem } from '@engine/rules/inbox';
import { dispatchesLeft, infoOf } from '@engine/rules/info';
import type { GameState, RegionId } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { HolySeeEmblem } from '@ui/art/HolySeeEmblem';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';
import { DEPTH, useBackLayer } from '@ui/hooks/backStack';
import { useDeskNav } from '@ui/hooks/useDeskNav';
import { useOverlay } from '@ui/hooks/useOverlay';
import { Opened } from '@ui/screens/desk/DispatchModule';
import { Fraternity, Meetings, Wayward } from '@ui/screens/desk/GovernanceModule';
import { ConstitutionModule } from '@ui/screens/desk/ConstitutionModule';
import { OsservatoreModule } from '@ui/screens/desk/OsservatoreModule';
import { Button } from './Button';
import { Medallion } from './Medallion';

const BLUE = '#1B9AD7';
type Filter = 'todos' | 'pendientes' | 'urgentes';

interface Line {
  remitente: string;
  asunto: string;
  avance: string;
  avatar: ReactNode;
}

const seal = (icon: ReactNode) => (
  <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-tinta/20 bg-white" style={{ color: BLUE }}>
    {icon}
  </span>
);

/** Asunto y primera línea del correo de un prefecto, escritos a partir de lo que ha pasado. */
function motiveText(state: GameState, item: Extract<MailItem, { tipo: 'PREFECTO' }>): { asunto: string; linea: string } | null {
  const motive = item.motivo;
  if (!motive) return null;
  const quarter = state.world.act === 'ACT_3_PONTIFICATE';
  const sujeto =
    motive.id === 'LLAMADA'
      ? (leaderDossiers[motive.sujeto ?? '']?.nombre ?? '')
      : motive.id === 'REGION'
        ? (regionLabels[motive.sujeto as RegionId]?.nombre ?? '')
        : motive.id === 'DISCOLO'
          ? (state.world.collegeOfCardinals.find((c) => c.id === motive.sujeto)?.nombre ?? '')
          : '';
  const values = {
    sujeto,
    n: motive.periodos ?? 0,
    periodos: t.periodos[quarter ? 'trimestre' : 'semana'],
    materia: metricLabels[content.desk.curia.metricaPorPuesto[item.puesto]].nombre,
  };
  return { asunto: fill(t.motivos[motive.id].asunto, values), linea: fill(t.motivos[motive.id].linea, values) };
}

/** Remitente, asunto y avance de cada mensaje, tal como se ven en la lista. */
function lineOf(state: GameState, item: MailItem): Line {
  const rules = content.governance;
  switch (item.tipo) {
    case 'DISCOLO': {
      const cardinal = waywardCardinal(state);
      const motivo = govOf(state).discolo?.motivo ?? 'POLEMIZA';
      return {
        remitente: cardinal?.nombre ?? '',
        asunto: t.asuntos.discolo[motivo],
        avance: `${cardinal?.nombre ?? ''} ${rules.discolos.motivos[motivo].texto}.`,
        avatar: cardinal ? <Medallion nombre={cardinal.nombre} bloque={cardinal.bloque} id={cardinal.id} size="sm" /> : seal(<Mail size={18} />),
      };
    }
    case 'ASUNTO': {
      const matter = content.matters.find((m) => m.id === item.plantilla);
      const matterRegion = state.pontificate?.asunto?.region ?? null;
      return {
        remitente: t.remitentes.secretaria,
        asunto: fill(t.asuntos.asunto, { titulo: matter?.titulo ?? '' }),
        avance: fill(matter?.texto ?? '', { region: matterRegion ? regionLabels[matterRegion].nombre : pontTexts.toda }),
        avatar: seal(<HolySeeEmblem className="h-7 w-7" />),
      };
    }
    case 'FRATERNIDAD':
      return {
        remitente: rules.fraternidad.nombre,
        asunto: item.pendiente ? t.asuntos.fraternidad : t.asuntos.fraternidadEspera,
        avance: item.pendiente ? rules.fraternidad.presentacion : t.avances.fraternidadEspera,
        avatar: seal(<Mail size={18} />),
      };
    case 'PREFECTO': {
      const seat = state.world.curiaAppointments[item.puesto];
      const proposal = item.enSala ? currentProposal(state, content) : null;
      const reason = motiveText(state, item);
      return {
        remitente: `${seat.titularNombre ?? t.remitentes.vacante} · ${curiaPostLabels[item.puesto]}`,
        asunto: proposal ? fill(t.asuntos.enSala, { titulo: proposal.titulo }) : (reason?.asunto ?? fill(t.asuntos.audiencia, { puesto: curiaPostLabels[item.puesto] })),
        avance: proposal ? proposal.texto : (reason?.linea ?? ''),
        avatar: seal(<HolySeeEmblem className="h-7 w-7" />),
      };
    }
    case 'CONSTITUCION':
      return {
        remitente: t.remitentes.secretaria,
        asunto: fill(t.asuntos.constitucion, { titulo: lawTexts.materias[item.materia].nombre }),
        avance: lawTexts.materias[item.materia].asunto,
        avatar: seal(<HolySeeEmblem className="h-7 w-7" />),
      };
    case 'INFORME': {
      const seat = state.world.curiaAppointments[item.puesto];
      const proposal = content.governance.prefectos[item.puesto].propuestas.find((p) => p.id === item.propuesta);
      return {
        remitente: `${seat.titularNombre ?? t.remitentes.vacante} · ${curiaPostLabels[item.puesto]}`,
        asunto: fill(t.asuntos.informe[item.resultado], { titulo: proposal?.titulo ?? '' }),
        avance: governanceTexts.resultados[item.resultado],
        avatar: seal(<HolySeeEmblem className="h-7 w-7" />),
      };
    }
    case 'DESPACHO': {
      const region = regionLabels[item.region].nombre;
      return {
        remitente: fill(t.remitentes.nunciatura, { region }),
        asunto: fill(t.asuntos.despacho, { region }),
        avance: !item.cifrado ? t.avances.descifrado : item.pendiente ? t.avances.cifrado : t.avances.sinCupo,
        avatar: seal(item.cifrado ? <Lock size={18} /> : <Mail size={18} />),
      };
    }
    case 'DIARIO': {
      const head = infoOf(state).edicion?.titular;
      const titular = head
        ? fill(osservatoreTexts.titulares[head.clave], { region: head.region ? regionLabels[head.region].nombre : '' })
        : '';
      return {
        remitente: t.remitentes.redaccion,
        asunto: fill(t.asuntos.diario, { titular }),
        avance: t.avances.diario,
        avatar: seal(<Newspaper size={18} />),
      };
    }
  }
}

function Body({ state, item, asunto }: { state: GameState; item: MailItem; asunto?: ReactNode }) {
  const summonPrefect = useGameStore((s) => s.summonPrefect);
  const decipherDispatch = useGameStore((s) => s.decipherDispatch);
  const archiveReport = useGameStore((s) => s.archiveReport);
  const [busy, run] = useBusy();
  switch (item.tipo) {
    case 'DISCOLO':
      return <Wayward state={state} />;
    case 'FRATERNIDAD':
      return <Fraternity state={state} />;
    case 'ASUNTO':
      return <>{asunto}</>;
    case 'DIARIO':
      return <OsservatoreModule state={state} />;
    case 'CONSTITUCION':
      return <ConstitutionModule state={state} />;
    case 'INFORME': {
      const proposal = content.governance.prefectos[item.puesto].propuestas.find((p) => p.id === item.propuesta);
      return (
        <div className="text-sm leading-relaxed">
          <p>{t.audiencia.saludo}</p>
          <p className="mt-2">
            <span className="font-titulo font-bold">{proposal?.titulo}. </span>
            {governanceTexts.resultados[item.resultado]}
          </p>
          {item.resultado === 'MALOGRADO' && proposal && <p className="mt-2 italic">«{proposal.advertencia}»</p>}
          <div className="mt-4">
            <Button block disabled={busy} onClick={() => run(() => archiveReport(item.puesto, item.propuesta))}>
              {governanceTexts.enterado}
            </Button>
          </div>
        </div>
      );
    }
    case 'PREFECTO': {
      if (item.enSala) return <Meetings state={state} />;
      const brief = content.governance.prefectos[item.puesto];
      const reason = motiveText(state, item);
      return (
        <div className="text-sm leading-relaxed">
          <p>{t.audiencia.saludo}</p>
          {reason && <p className="mt-2">{reason.linea}</p>}
          <p className="mt-2 italic">«{brief.diagnostico[diagnosisBand(state, item.puesto, content)]}»</p>
          <p className="mt-2">{t.audiencia.cierre}</p>
          <p className="mt-4 text-xs italic text-tinta/70">{t.audiencia.nota}</p>
          <div className="mt-3">
            <Button block disabled={busy} onClick={() => run(() => summonPrefect(item.puesto))}>
              {t.audiencia.recibir}
            </Button>
          </div>
        </div>
      );
    }
    case 'DESPACHO':
      return item.cifrado ? (
        <div className="text-sm leading-relaxed">
          <p>{dispatchesLeft(state, content) > 0 ? t.avances.cifrado : t.avances.sinCupo}</p>
          <div className="mt-3">
            <Button block disabled={busy || !item.pendiente} onClick={() => run(() => decipherDispatch(item.region))}>
              {t.descifrar}
            </Button>
          </div>
        </div>
      ) : (
        <Opened state={state} region={item.region} />
      );
  }
}

function Badge({ item }: { item: MailItem }) {
  if (item.urgente) return <span className="shrink-0 whitespace-nowrap rounded-sm bg-purpura px-1.5 py-0.5 text-[0.65rem] font-bold text-white">{t.urgente}</span>;
  if (item.pendiente) return <span className="shrink-0 whitespace-nowrap rounded-sm px-1.5 py-0.5 text-[0.65rem] font-bold text-white" style={{ background: BLUE }}>{t.pendiente}</span>;
  return <span className="shrink-0 text-[0.65rem] text-tinta/60">{t.leido}</span>;
}

/** Cliente de correo a pantalla completa. */
export function MailClient({ state, asunto, onClose }: { state: GameState; asunto?: ReactNode; onClose: () => void }) {
  const mail = useMemo(() => inboxOf(state, content), [state]);
  const [openId, setOpenId] = useState<string | null>(null);
  const kept = useDeskNav((s) => s.filtro);
  const setFilter = useDeskNav((s) => s.elegirFiltro);
  const filter: Filter = kept === 'pendientes' || kept === 'urgentes' ? kept : 'todos';
  const [answered, setAnswered] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useOverlay(root, onClose, DEPTH.app);
  const open = mail.find((m) => m.id === openId) ?? null;
  useBackLayer(open !== null, () => setOpenId(null), DEPTH.mensaje);
  if (openId && !open) {
    setOpenId(null);
    setAnswered(true);
  }
  const pending = mail.filter((m) => m.pendiente).length;
  const shown = mail.filter((m) => (filter === 'urgentes' ? m.urgente : filter === 'pendientes' ? m.pendiente : true));
  const line = open ? lineOf(state, open) : null;

  return createPortal(
    <div ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t.marca} className="fixed inset-0 z-50 flex flex-col bg-[#F4F6F8] text-tinta">
      <header className="flex items-center gap-3 border-b border-tinta/15 bg-white px-3 py-2">
        <button type="button" onClick={onClose} className="-ml-1 flex min-h-[44px] shrink-0 items-center gap-1 rounded-sm px-2 font-titulo text-sm font-semibold text-[#0f6f9e] hover:bg-tinta/5">
          <ChevronLeft size={18} aria-hidden="true" />
          {sceneTexts.ordenador.volver}
        </button>
        <p className="min-w-0 flex-1 truncate text-right font-titulo text-lg tracking-wide" style={{ color: BLUE }}>
          <span className="uppercase">{t.marca}</span>
        </p>
        <span style={{ color: BLUE }}>
          <HolySeeEmblem className="h-10 w-10 shrink-0" />
        </span>
      </header>

      <div className="mx-auto flex w-full max-w-5xl min-h-0 flex-1 flex-col lg:flex-row">
        <section aria-label={t.bandeja} className={`min-h-0 flex-col border-tinta/15 bg-white lg:flex lg:w-[24rem] lg:border-r ${open ? 'hidden' : 'flex flex-1'}`}>
          <div className="border-b border-tinta/10 px-3 py-2">
            <h2 className="font-titulo text-base font-bold">{t.bandeja}</h2>
            <p role="status" className="text-xs text-tinta/70">
              {answered ? `${t.respondido} ` : ''}
              {pending === 0 ? t.resumen.cero : pending === 1 ? t.resumen.uno : fill(t.resumen.varios, { n: pending })}
            </p>
            <div className="mt-2 flex gap-2">
              {(['todos', 'pendientes', 'urgentes'] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                  className={`min-h-[44px] flex-1 rounded-sm border px-2 text-sm font-semibold ${filter === id ? 'border-transparent text-white' : 'border-tinta/20 text-tinta/75'}`}
                  style={filter === id ? { background: BLUE } : undefined}
                >
                  {t.filtros[id]}
                </button>
              ))}
            </div>
          </div>
          <ul className="min-h-0 flex-1 divide-y divide-tinta/10 overflow-y-auto">
            {shown.length === 0 && <li className="px-3 py-6 text-center text-sm text-tinta/70">{t.vacio}</li>}
            {shown.map((item) => {
              const row = lineOf(state, item);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenId(item.id);
                      setAnswered(false);
                    }}
                    aria-current={open?.id === item.id ? 'true' : undefined}
                    className={`flex w-full items-start gap-3 px-3 py-3 text-left ${open?.id === item.id ? 'bg-[#E8F4FB]' : 'hover:bg-tinta/5'}`}
                  >
                    <span className="pointer-events-none shrink-0">{row.avatar}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={`truncate text-sm ${item.pendiente ? 'font-bold' : 'text-tinta/75'}`}>{row.remitente}</span>
                        <Badge item={item} />
                      </span>
                      <span className={`block truncate text-sm ${item.pendiente ? 'font-semibold' : 'text-tinta/75'}`}>{row.asunto}</span>
                      <span className="block truncate text-xs text-tinta/60">{row.avance}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={`min-h-0 flex-1 overflow-y-auto ${open ? 'block' : 'hidden lg:block'}`}>
          {open && line ? (
            <article className="px-3 py-3 sm:px-5">
              <button type="button" onClick={() => setOpenId(null)} className="mb-2 flex min-h-[44px] items-center gap-1 text-sm font-semibold lg:hidden" style={{ color: BLUE }}>
                <ChevronLeft size={18} aria-hidden="true" />
                {t.volver}
              </button>
              <h2 className="font-titulo text-lg font-bold leading-snug">{line.asunto}</h2>
              <p className="mt-1 text-xs text-tinta/70">
                {t.de}: <span className="font-semibold text-tinta">{line.remitente}</span> · {t.para}
              </p>
              <div className="mt-3 border-t border-tinta/15 pt-3">
                <Body state={state} item={open} asunto={asunto} />
              </div>
            </article>
          ) : (
            <p className="hidden px-6 py-10 text-center text-sm text-tinta/60 lg:block">
              {pending === 0 ? t.resumen.cero : pending === 1 ? t.resumen.uno : fill(t.resumen.varios, { n: pending })}
            </p>
          )}
        </section>
      </div>
    </div>,
    document.body,
  );
}
