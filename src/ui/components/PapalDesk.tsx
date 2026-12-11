import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Armchair, ChevronLeft, ChevronRight, Coins, CreditCard, Cross, DoorClosed, Home, Mail, Mails, Map, Monitor, Newspaper, NotebookPen, Phone, ShieldCheck, Wifi } from 'lucide-react';
import { createPortal } from 'react-dom';
import { content, sceneTexts as t } from '@data/index';
import { pendingMail } from '@engine/rules/inbox';
import { phoneOf } from '@engine/rules/phone';
import type { GameState } from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { DeskScene } from '@ui/art/DeskScene';
import { HolySeeEmblem } from '@ui/art/HolySeeEmblem';
import { fill } from '@ui/format';
import { DEPTH, useBackLayer } from '@ui/hooks/backStack';
import { useDeskNav, type AppId, type PlaceId } from '@ui/hooks/useDeskNav';
import { useOverlay } from '@ui/hooks/useOverlay';
import { useRing } from '@ui/hooks/useRing';
import { EconomyModule, BankMark } from '@ui/screens/desk/EconomyModule';
import { HouseholdModule } from '@ui/screens/desk/HouseholdModule';
import { MailClient } from './MailClient';

export type { PlaceId };

export interface DeskPlace {
  /** Título de la capa que se abre al tocar el objeto. */
  titulo: string;
  contenido: ReactNode;
  /** Asuntos que esperan en ese objeto; se muestra como distintivo. */
  pendientes?: number;
}

interface PapalDeskProps {
  state: GameState;
  lugares: Record<Exclude<PlaceId, 'ordenador'>, DeskPlace>;
  /** Formulario del asunto del trimestre, para responderlo desde el correo. */
  asunto?: ReactNode;
  /** Se llama cada vez que se toca el letrero con el nombre del Papa. */
  onLetrero?: () => void;
  /** Abre la confirmación de cierre del periodo (atajo de teclado). */
  onCerrar?: () => void;
}

/** Posición de cada objeto sobre la escena, en porcentaje. */
const SPOTS: Record<PlaceId, { left: number; top: number; width: number; height: number; arriba?: boolean }> = {
  crucifijo: { left: 40, top: 1.5, width: 20, height: 21.5 },
  puerta: { left: 3, top: 6, width: 19.5, height: 24 },
  telefono: { left: 68, top: 44.5, width: 26, height: 17, arriba: true },
  mapa: { left: 63, top: 9.5, width: 34, height: 18.5 },
  silla: { left: 36.5, top: 23.5, width: 27, height: 30 },
  ordenador: { left: 5, top: 30, width: 37, height: 36 },
  diario: { left: 62, top: 61, width: 34, height: 19.5 },
  cartas: { left: 6, top: 66, width: 31, height: 15.5 },
  cuaderno: { left: 27, top: 82, width: 47, height: 17.5 },
};
const ORDER: PlaceId[] = ['ordenador', 'cartas', 'cuaderno', 'diario', 'silla', 'telefono', 'puerta', 'mapa', 'crucifijo'];

const ICONS: Record<PlaceId, ReactNode> = {
  ordenador: <Monitor size={18} aria-hidden="true" />,
  cartas: <Mails size={18} aria-hidden="true" />,
  cuaderno: <NotebookPen size={18} aria-hidden="true" />,
  diario: <Newspaper size={18} aria-hidden="true" />,
  silla: <Armchair size={18} aria-hidden="true" />,
  telefono: <Phone size={18} aria-hidden="true" />,
  puerta: <DoorClosed size={18} aria-hidden="true" />,
  mapa: <Map size={18} aria-hidden="true" />,
  crucifijo: <Cross size={18} aria-hidden="true" />,
};

/** Tecla que lleva a cada sitio desde cualquier punto del despacho. */
const KEYS: Record<string, { lugar: PlaceId; app?: AppId }> = {
  o: { lugar: 'ordenador' },
  c: { lugar: 'ordenador', app: 'correo' },
  h: { lugar: 'ordenador', app: 'hacienda' },
  l: { lugar: 'cartas' },
  n: { lugar: 'cuaderno' },
  d: { lugar: 'diario' },
  a: { lugar: 'silla' },
  t: { lugar: 'telefono' },
  p: { lugar: 'puerta' },
  m: { lugar: 'mapa' },
  r: { lugar: 'crucifijo' },
};

const pendingLabel = (n: number): string => (n === 1 ? `1 ${t.pendiente}` : fill(t.pendientes, { n }));

/** Tira para saltar de un sitio a otro sin pasar por la escena. */
function PlaceStrip({ actual, claro, conDespacho }: { actual: PlaceId; claro: boolean; conDespacho: boolean }) {
  const avisos = useDeskNav((s) => s.avisos);
  const ir = useDeskNav((s) => s.ir);
  const current = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    current.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [actual]);
  const tone = claro ? 'text-tinta/75 hover:bg-tinta/5' : 'text-papal/75 hover:bg-papal/10';
  const active = claro ? 'bg-[#1B9AD7]/10 font-bold text-[#0f6f9e]' : 'bg-oro/15 font-bold text-oro';
  return (
    <nav aria-label={t.irA} className="relative mx-auto flex max-w-3xl gap-1 overflow-x-auto px-2 pb-1.5 [scrollbar-width:none]">
      {conDespacho && (
        <button type="button" onClick={() => ir(null)} className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-sm px-3 font-cifra text-sm ${tone}`}>
          <Home size={18} aria-hidden="true" />
          {t.volver}
        </button>
      )}
      {ORDER.map((id) => {
        const n = avisos[id] ?? 0;
        return (
          <button
            key={id}
            ref={id === actual ? current : undefined}
            type="button"
            aria-current={id === actual ? 'page' : undefined}
            onClick={() => ir(id)}
            className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-sm px-3 font-cifra text-sm ${id === actual ? active : tone}`}
          >
            {ICONS[id]}
            {t.lugares[id]}
            {n > 0 && (
              <span className="rounded-full bg-purpura px-1.5 py-0.5 text-xs font-bold leading-none text-white">
                {n}
                <span className="sr-only"> {pendingLabel(n).replace(`${n} `, '')}</span>
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

interface SheetProps {
  lugar: PlaceId;
  titulo: string;
  claro?: boolean;
  /** Adónde lleva la flecha: por defecto, al despacho. */
  atras?: { rotulo: string; accion: () => void };
  onClose: () => void;
  children: ReactNode;
}

/** Capa a pantalla completa en la que se trabaja con un objeto del despacho. */
function PlaceSheet({ lugar, titulo, claro = false, atras, onClose, children }: SheetProps) {
  const root = useRef<HTMLDivElement>(null);
  useOverlay(root, onClose);
  // Cada sitio se abre por arriba, no donde quedó el anterior.
  useEffect(() => {
    root.current?.scrollTo(0, 0);
  }, [lugar, atras?.rotulo]);
  return createPortal(
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      data-despacho=""
      className={`fixed inset-0 z-40 overflow-y-auto overflow-x-hidden outline-none ${claro ? 'bg-[#E3ECF1] text-tinta' : 'bg-sacro text-papal'}`}
    >
      <header className={`sticky top-0 z-10 border-b ${claro ? 'border-tinta/15 bg-white' : 'border-oro/30 bg-sacro/95 backdrop-blur'}`}>
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-2 pt-1.5">
          <button
            type="button"
            onClick={atras?.accion ?? onClose}
            className={`flex min-h-[44px] shrink-0 items-center gap-1 rounded-sm px-2 font-titulo text-sm font-semibold ${claro ? 'text-[#0f6f9e]' : 'text-oro'}`}
          >
            <ChevronLeft size={18} aria-hidden="true" />
            {atras?.rotulo ?? t.volver}
          </button>
          <h2 className="min-w-0 flex-1 truncate text-right font-titulo text-base font-bold">{titulo}</h2>
        </div>
        <PlaceStrip actual={lugar} claro={claro} conDespacho={Boolean(atras)} />
      </header>
      <div className="mx-auto max-w-3xl space-y-4 px-3 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 sm:px-5">{children}</div>
    </div>,
    document.body,
  );
}

/** La tarjeta del Papa, dibujada: negra, con chip y la marca del Instituto. */
export function BankCard() {
  return (
    <div
      role="img"
      aria-label={t.tarjeta.aria}
      className="relative mx-auto aspect-[392/245] w-full max-w-sm overflow-hidden rounded-2xl text-white shadow-xl"
      style={{ background: 'linear-gradient(135deg, #2B2B2D 0%, #0D0D0E 48%, #1E1E20 52%, #101011 100%)' }}
    >
      <div className="absolute left-[6%] top-[8%] flex items-center gap-2">
        <BankMark className="h-9 w-9 text-white" />
        <span className="leading-none">
          <span className="block font-cifra text-xl font-light tracking-wide">{t.tarjeta.banco}</span>
          <span lang="it" className="block font-cifra text-[0.5rem] uppercase tracking-wider text-white/75">
            {t.tarjeta.lema}
          </span>
        </span>
      </div>
      <Wifi size={26} aria-hidden="true" className="absolute right-[7%] top-[9%] rotate-90 text-white/90" />
      <div
        className="absolute left-[9%] top-[30%] h-[19%] w-[14%] rounded-md"
        style={{ background: 'linear-gradient(135deg, #F3D58A, #B98A2E 55%, #EBC96F)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.25)' }}
      />
      <p
        className="absolute bottom-[12%] right-[7%] text-3xl italic"
        style={{ fontFamily: "'Snell Roundhand', 'Apple Chancery', 'Lucida Handwriting', 'Playfair Display', cursive" }}
      >
        {t.tarjeta.titular}
      </p>
    </div>
  );
}

function Computer({ state, asunto, onClose }: { state: GameState; asunto?: ReactNode; onClose: () => void }) {
  const app = useDeskNav((s) => s.app);
  const setApp = useDeskNav((s) => s.abrirApp);
  // El correo trae su propia capa; las demás aplicaciones se cierran con «atrás».
  useBackLayer(app !== null && app !== 'correo', () => setApp(null), DEPTH.app);
  const inApp = app !== null && app !== 'correo';
  const mail = pendingMail(state, content);
  const apps: { id: AppId; icon: ReactNode; cuenta?: number }[] = [
    { id: 'correo', icon: <Mail size={26} aria-hidden="true" />, cuenta: mail },
    { id: 'hacienda', icon: <Coins size={26} aria-hidden="true" /> },
    { id: 'banca', icon: <CreditCard size={26} aria-hidden="true" /> },
    { id: 'seguridad', icon: <ShieldCheck size={26} aria-hidden="true" /> },
  ];

  return (
    <PlaceSheet
      lugar="ordenador"
      titulo={inApp ? t.ordenador.apps[app].titulo : t.ordenador.titulo}
      claro
      onClose={onClose}
      {...(inApp ? { atras: { rotulo: t.ordenador.volver, accion: () => setApp(null) } } : {})}
    >
      {app === null || app === 'correo' ? (
        <>
          <div className="flex items-center gap-3 text-[#1B9AD7]">
            <HolySeeEmblem className="h-10 w-10" />
            <p className="font-titulo text-lg font-bold">{t.ordenador.escritorio}</p>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {apps.map(({ id, icon, cuenta }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => setApp(id)}
                  className="relative flex min-h-[112px] w-full flex-col items-start justify-between rounded-lg border border-tinta/10 bg-white p-3 text-left shadow-sm hover:border-[#1B9AD7]"
                >
                  <span className="text-[#1B9AD7]">{icon}</span>
                  <span>
                    <span className="block font-titulo text-base font-bold">{t.ordenador.apps[id].titulo}</span>
                    <span className="block text-xs text-tinta/70">{t.ordenador.apps[id].nota}</span>
                  </span>
                  {cuenta ? (
                    <span className="absolute right-3 top-3 rounded-full bg-purpura px-2 py-0.5 font-cifra text-xs font-bold text-white">
                      {cuenta}
                      <span className="sr-only"> {cuenta === 1 ? t.pendiente : t.pendientes.replace('{n} ', '')}</span>
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
          {app === 'correo' && <MailClient state={state} asunto={asunto} onClose={() => setApp(null)} />}
        </>
      ) : (
        <>
          {app === 'hacienda' && <EconomyModule state={state} />}
          {app === 'banca' && (
            <>
              <BankCard />
              <HouseholdModule state={state} partes={['bolsa']} />
            </>
          )}
          {app === 'seguridad' && <HouseholdModule state={state} partes={['seguridad']} />}
        </>
      )}
    </PlaceSheet>
  );
}

/**
 * El despacho como interfaz: cada objeto de la escena abre el trabajo que le
 * corresponde. El ordenador reúne correo, hacienda y la cuenta personal.
 */
export function PapalDesk({ state, lugares, asunto, onLetrero, onCerrar }: PapalDeskProps) {
  const nombre = state.player?.nombrePontificio ?? state.player?.nombreSecular ?? '';
  const ringing = phoneOf(state, content).entrante !== null;
  useRing(ringing ? `${state.world.act}:${state.world.turn}` : null);
  const partida = useGameStore((s) => s.activeSave?.id ?? '');
  const clave = `${partida}:${state.world.act}:${state.world.turn}`;
  // Al cambiar de turno o de partida se vuelve a la escena; al recargar, no.
  useState(() => useDeskNav.getState().sincronizar(clave));
  const open = useDeskNav((s) => s.lugar);
  const setOpen = useDeskNav((s) => s.ir);
  const publicar = useDeskNav((s) => s.publicar);
  const counts: Record<PlaceId, number> = {
    ordenador: pendingMail(state, content),
    cartas: lugares.cartas.pendientes ?? 0,
    cuaderno: lugares.cuaderno.pendientes ?? 0,
    mapa: lugares.mapa.pendientes ?? 0,
    silla: lugares.silla.pendientes ?? 0,
    diario: lugares.diario.pendientes ?? 0,
    crucifijo: lugares.crucifijo.pendientes ?? 0,
    puerta: lugares.puerta.pendientes ?? 0,
    telefono: (lugares.telefono.pendientes ?? 0) + (ringing ? 1 : 0),
  };

  const firma = ORDER.map((id) => counts[id]).join(',');
  useEffect(() => {
    publicar(counts);
    // `firma` resume `counts`: se publica solo cuando cambia algún número.
  }, [firma, publicar]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      const anyLayer = document.querySelector('[role="dialog"]');
      if (event.key === 'Enter') {
        // Solo desde la escena y sin nada enfocado: Intro sobre un botón es de ese botón.
        if (!anyLayer && onCerrar && (!target || target === document.body)) onCerrar();
        return;
      }
      // Con un pergamino o el correo delante, las letras no mueven nada.
      if (document.querySelector('[role="dialog"]:not([data-despacho])')) return;
      const jump = KEYS[event.key.toLowerCase()];
      if (!jump) return;
      event.preventDefault();
      setOpen(jump.lugar, jump.app ?? null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCerrar, setOpen]);

  return (
    <section aria-label={t.escena}>
      <p className="mb-2 text-center text-sm italic text-papal/70">{t.ayuda}</p>
      <div className="relative mx-auto w-full max-w-[34rem] overflow-hidden rounded-sm border border-oro/40 shadow-2xl">
        <DeskScene className="block h-auto w-full" escudo={state.player?.escudo ?? null} nombre={nombre} suena={ringing} />
        {ORDER.map((id) => {
          const spot = SPOTS[id];
          const n = counts[id];
          return (
            <button
              key={id}
              type="button"
              onClick={() => setOpen(id)}
              style={{ left: `${spot.left}%`, top: `${spot.top}%`, width: `${spot.width}%`, height: `${spot.height}%` }}
              className={`group absolute flex min-h-[44px] min-w-[44px] ${spot.arriba ? 'items-start' : 'items-end'} justify-center rounded-md outline-none ring-oro transition hover:bg-oro/10 focus-visible:ring-2 active:bg-oro/20`}
            >
              <span className="my-1 rounded-sm bg-sacro/85 px-1.5 py-0.5 font-titulo text-[0.7rem] font-semibold text-papal group-hover:bg-oro group-hover:text-sacro">
                {t.lugares[id]}
              </span>
              {n > 0 && (
                <span className={`absolute right-0.5 ${spot.arriba ? 'bottom-0.5' : 'top-0.5'} min-w-[1.4rem] rounded-full border border-papal/70 bg-purpura px-1.5 py-0.5 text-center font-cifra text-xs font-bold text-white`}>
                  {n}
                  <span className="sr-only"> {n === 1 ? t.pendiente : fill(t.pendientes, { n }).replace(`${n} `, '')}</span>
                </span>
              )}
            </button>
          );
        })}
        {/* El letrero de la mesa no abre nada… salvo que se insista. */}
        <button
          type="button"
          aria-label={nombre}
          onClick={onLetrero}
          style={{ left: '37%', top: '53.5%', width: '26%', height: '9.2%' }}
          className="absolute min-h-[44px] rounded-md outline-none ring-oro focus-visible:ring-2"
        />
      </div>

      <p className="mt-3 hidden text-center text-xs text-papal/60 lg:block">
        {t.atajos.titulo}:{' '}
        {Object.entries(KEYS).map(([key, jump]) => (
          <span key={key} className="mx-1 whitespace-nowrap">
            <kbd className="rounded-sm border border-papal/30 px-1 font-cifra uppercase">{key}</kbd>{' '}
            {jump.app === 'correo' ? t.atajos.correo : jump.app === 'hacienda' ? t.atajos.hacienda : t.lugares[jump.lugar].toLowerCase()}
          </span>
        ))}
        {onCerrar && (
          <span className="mx-1 whitespace-nowrap">
            <kbd className="rounded-sm border border-papal/30 px-1 font-cifra">{t.atajos.tecla}</kbd> {t.atajos.cerrar}
          </span>
        )}
      </p>

      {open === 'ordenador' && <Computer state={state} asunto={asunto} onClose={() => setOpen(null)} />}
      {open && open !== 'ordenador' && (
        <PlaceSheet lugar={open} titulo={lugares[open].titulo} onClose={() => setOpen(null)}>
          {lugares[open].contenido}
        </PlaceSheet>
      )}
    </section>
  );
}

/** Lo que aún espera en el despacho, con acceso directo, para el aviso de cierre. */
export function DeskPending({ onIr }: { onIr: () => void }) {
  const avisos = useDeskNav((s) => s.avisos);
  const ir = useDeskNav((s) => s.ir);
  const waiting = ORDER.filter((id) => (avisos[id] ?? 0) > 0);
  if (waiting.length === 0) return <p className="text-sm text-tinta/75">{t.cierre.nada}</p>;
  return (
    <>
      <p className="font-semibold">{t.cierre.espera}</p>
      <ul className="mt-2 divide-y divide-tinta/10 rounded-sm border border-tinta/15">
        {waiting.map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => {
                onIr();
                ir(id, id === 'ordenador' ? 'correo' : null);
              }}
              className="flex min-h-[48px] w-full items-center gap-3 px-3 text-left hover:bg-tinta/5"
            >
              <span className="text-purpura">{id === 'ordenador' ? <Mail size={18} aria-hidden="true" /> : ICONS[id]}</span>
              <span className="flex-1 font-titulo text-sm font-semibold">{id === 'ordenador' ? t.cierre.correo : t.lugares[id]}</span>
              <span className="font-cifra text-sm text-tinta/75">{pendingLabel(avisos[id] ?? 0)}</span>
              <ChevronRight size={18} aria-hidden="true" className="text-tinta/50" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
