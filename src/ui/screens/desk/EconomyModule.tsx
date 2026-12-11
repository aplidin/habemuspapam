import { useState, type ReactNode } from 'react';
import { useDeskNav } from '@ui/hooks/useDeskNav';
import { bankTexts as b, content, economyTexts as t } from '@data/index';
import { describeLevel } from '@engine/narrative/descriptors';
import {
  creditBlock,
  economyOf,
  ledgerFor,
  pensionBlock,
  periodScale,
  propertyBlock,
  reformBlock,
  reserves,
  salePrice,
} from '@engine/rules/economy';
import {
  BUDGET_LEVELS,
  BUDGET_LINES,
  PORTFOLIOS,
  REFORMS,
  type GameState,
  type Ledger,
  type LedgerLine,
  type LedgerPoint,
  type PropertyDef,
} from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dialog } from '@ui/components/Dialog';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

const number = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const money = (millions: number): string => fill(t.millones, { n: number.format(millions) });
const signed = (millions: number): string => `${millions > 0 ? '+' : millions < 0 ? '−' : ''}${money(Math.abs(millions))}`;

/** Marca de la banca del juego: la cúpula, reducida a unos pocos trazos. */
export function BankMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 44C13 26 22 17 32 17C42 17 51 26 51 44" />
        <path d="M32 17V44M22.5 21.5C20.5 28 20 36 20 44M41.5 21.5C43.5 28 44 36 44 44" />
        <path d="M9 44H55" />
        <path d="M12 51H52" strokeWidth="2" />
        <path d="M28.5 17V12.5H35.5V17" />
        <path d="M32 12.5V5.5M29.4 8H34.6" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

function LedgerTable({ ledger }: { ledger: Ledger }) {
  const notes: Partial<Record<string, string>> = t.librosNota;
  const rows = (title: string, lines: Ledger['ingresos'], sign: 1 | -1) => (
    <tbody>
      <tr>
        <th scope="colgroup" colSpan={2} className="pt-2 text-left font-titulo text-xs font-bold text-tinta/70">
          {title}
        </th>
      </tr>
      {lines.map((line) => (
        <tr key={line.clave} className="align-top">
          <th scope="row" className="py-0.5 pr-3 text-left font-normal">
            {t.lineasLibro[line.clave]}
            {notes[line.clave] && <span className="block text-xs italic text-tinta/65">{notes[line.clave]}</span>}
          </th>
          <td className="whitespace-nowrap py-0.5 text-right font-cifra">{signed(line.importe * sign)}</td>
        </tr>
      ))}
    </tbody>
  );
  return (
    <table className="w-full text-sm">
      {rows(t.ingresos, ledger.ingresos, 1)}
      {rows(t.gastos, ledger.gastos, -1)}
      <tfoot>
        <tr className="border-t border-tinta/25">
          <th scope="row" className="pt-2 text-left font-titulo font-bold">
            {t.saldo}
          </th>
          <td className={`whitespace-nowrap pt-2 text-right font-cifra font-semibold ${ledger.saldo < 0 ? 'text-purpura' : 'text-[#2f5a3a]'}`}>
            {signed(ledger.saldo)}
          </td>
        </tr>
      </tfoot>
    </table>
  );
}

const INK = '#0E2A47';
const INCOME = '#1F6FB2';
const SPEND = '#C2571A';

function Card({ titulo, children }: { titulo?: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-[#0E2A47]/10 bg-white p-4 shadow-sm">
      {titulo && <h4 className="mb-2 font-cifra text-sm font-semibold text-[#0E2A47]">{titulo}</h4>}
      {children}
    </section>
  );
}

function Stat({ etiqueta, valor, nota, tono }: { etiqueta: string; valor: string; nota?: string; tono?: 'mal' | 'bien' }) {
  return (
    <div className="rounded-lg border border-[#0E2A47]/10 bg-white p-3 shadow-sm">
      <p className="font-cifra text-xs text-tinta/70">{etiqueta}</p>
      <p className={`mt-0.5 font-cifra text-xl font-semibold tabular-nums ${tono === 'mal' ? 'text-purpura' : tono === 'bien' ? 'text-[#2f5a3a]' : 'text-[#0E2A47]'}`}>
        {valor}
      </p>
      {nota && <p className="mt-0.5 text-xs leading-snug text-tinta/70">{nota}</p>}
    </div>
  );
}

/** Reservas al cierre de cada periodo: una línea, con el dato del punto que se toca. */
function ReservesChart({ points, labels }: { points: number[]; labels: string[] }) {
  const [at, setAt] = useState(points.length - 1);
  const W = 320;
  const H = 130;
  const pad = { l: 8, r: 8, t: 12, b: 20 };
  // Una línea no necesita partir de cero: el eje se ciñe al rango para que se vea la tendencia.
  const span = Math.max(Math.max(...points) - Math.min(...points), 10);
  const lo = Math.max(0, Math.min(...points) - span * 0.6);
  const hi = Math.max(...points) + span * 0.3;
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / Math.max(1, points.length - 1);
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const path = points.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const pick = Math.min(at, points.length - 1);
  return (
    <figure>
      <p role="status" className="font-cifra text-sm tabular-nums text-tinta">
        <span className="text-tinta/70">{labels[pick]}: </span>
        <span className="font-semibold">{money(points[pick] ?? 0)}</span>
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 block h-auto w-full" role="img" aria-label={b.evolucion}>
        {[0, 0.5, 1].map((f) => (
          <line key={f} x1={pad.l} x2={W - pad.r} y1={y(lo + (hi - lo) * f)} y2={y(lo + (hi - lo) * f)} stroke={INK} strokeOpacity="0.1" />
        ))}
        <path d={path} fill="none" stroke={INCOME} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <line x1={x(pick)} x2={x(pick)} y1={pad.t} y2={y(lo)} stroke={INK} strokeOpacity="0.35" strokeDasharray="3 3" />
        <circle cx={x(pick)} cy={y(points[pick] ?? 0)} r="4.5" fill={INCOME} stroke="#fff" strokeWidth="2" />
        <text x={pad.l} y={H - 5} fontSize="10" fill={INK} fillOpacity="0.7" fontFamily="Inter, sans-serif">
          {labels[0]}
        </text>
        <text x={W - pad.r} y={H - 5} fontSize="10" fill={INK} fillOpacity="0.7" textAnchor="end" fontFamily="Inter, sans-serif">
          {labels[labels.length - 1]}
        </text>
        {points.map((_, i) => (
          <rect
            key={i}
            x={x(i) - (W - pad.l - pad.r) / Math.max(1, points.length - 1) / 2}
            y="0"
            width={(W - pad.l - pad.r) / Math.max(1, points.length - 1)}
            height={H}
            fill="transparent"
            onPointerEnter={() => setAt(i)}
            onPointerDown={() => setAt(i)}
          />
        ))}
      </svg>
    </figure>
  );
}

/** Ingresos y gastos de los últimos periodos, más la previsión del que está en curso. */
function FlowChart({ history, forecast, labels }: { history: LedgerPoint[]; forecast: { ingresos: number; gastos: number }; labels: string[] }) {
  const rows = [...history.map((p) => ({ ingresos: p.ingresos, gastos: p.gastos, previsto: false })), { ...forecast, previsto: true }];
  const [at, setAt] = useState(rows.length - 1);
  const pick = Math.min(at, rows.length - 1);
  const W = 320;
  const H = 130;
  const base = H - 20;
  const max = Math.max(...rows.flatMap((r) => [r.ingresos, r.gastos]), 1) * 1.08;
  const slot = (W - 8) / rows.length;
  const bar = Math.min(14, (slot - 8) / 2);
  const h = (v: number) => (v / max) * (base - 8);
  const top = (xx: number, v: number, color: string, soft: boolean) => {
    const hh = Math.max(1, h(v));
    const r = Math.min(4, bar / 2, hh);
    return (
      <path
        d={`M${xx},${base} V${base - hh + r} Q${xx},${base - hh} ${xx + r},${base - hh} H${xx + bar - r} Q${xx + bar},${base - hh} ${xx + bar},${base - hh + r} V${base} Z`}
        fill={color}
        fillOpacity={soft ? 0.45 : 1}
      />
    );
  };
  const row = rows[pick];
  return (
    <figure>
      <p role="status" className="font-cifra text-sm tabular-nums text-tinta">
        <span className="text-tinta/70">{labels[pick]}: </span>
        {t.ingresos} <span className="font-semibold">{money(row?.ingresos ?? 0)}</span> · {t.gastos}{' '}
        <span className="font-semibold">{money(row?.gastos ?? 0)}</span>
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 block h-auto w-full" role="img" aria-label={b.flujos}>
        <line x1="4" x2={W - 4} y1={base} y2={base} stroke={INK} strokeOpacity="0.3" />
        {rows.map((r, i) => {
          const x0 = 4 + i * slot + (slot - bar * 2 - 2) / 2;
          return (
            <g key={i}>
              {i === pick && <rect x={4 + i * slot} y="2" width={slot} height={base - 2} fill={INK} fillOpacity="0.05" rx="3" />}
              {top(x0, r.ingresos, INCOME, r.previsto)}
              {top(x0 + bar + 2, r.gastos, SPEND, r.previsto)}
              {(i === 0 || i === rows.length - 1) && (
                <text x={4 + i * slot + slot / 2} y={H - 5} fontSize="10" textAnchor="middle" fill={INK} fillOpacity="0.7" fontFamily="Inter, sans-serif">
                  {labels[i]}
                </text>
              )}
              <rect x={4 + i * slot} y="0" width={slot} height={H} fill="transparent" onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)} />
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-cifra text-xs text-tinta/80">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: INCOME }} />
          {t.ingresos}
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: SPEND }} />
          {t.gastos}
        </span>
        <span className="text-tinta/60">{b.prevision}: tono claro</span>
      </figcaption>
    </figure>
  );
}

/** Desglose de una columna del libro en barras ordenadas de mayor a menor. */
function Breakdown({ lines, color }: { lines: LedgerLine[]; color: string }) {
  const sorted = [...lines].filter((l) => l.importe > 0).sort((a, c) => c.importe - a.importe);
  const max = Math.max(...sorted.map((l) => l.importe), 0.1);
  return (
    <ul className="space-y-2">
      {sorted.map((line) => (
        <li key={line.clave} className="font-cifra text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate">{t.lineasLibro[line.clave]}</span>
            <span className="shrink-0 tabular-nums text-tinta/80">{money(line.importe)}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-[#0E2A47]/8">
            <div className="h-2 rounded-full" style={{ width: `${Math.max(2, (line.importe / max) * 100)}%`, background: color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

type TabId = keyof typeof b.pestanas;
const TABS = Object.keys(b.pestanas) as TabId[];

/** La hacienda de la Santa Sede, vista como la banca en línea del IOR. */
export function EconomyModule({ state }: { state: GameState }) {
  const store = useGameStore();
  const { setBudget, choosePortfolio, sellEstate, buyEstate } = store;
  const kept = useDeskNav((s) => s.banco);
  const setTab = useDeskNav((s) => s.elegirBanco);
  const tab: TabId = TABS.find((id) => id === kept) ?? 'resumen';
  const [deal, setDeal] = useState<{ property: PropertyDef; buying: boolean } | null>(null);
  const [busy, run] = useBusy();

  const rules = content.economy;
  const eco = economyOf(state, content);
  const forecast = ledgerFor(state, content);
  const health = describeLevel(state.world.metrics.finanzasObolo);
  const quarter = state.world.act === 'ACT_3_PONTIFICATE';
  const unit = quarter ? 'trimestre' : 'semana';
  const scale = periodScale(state, content);
  const now = reserves(state, content);
  const owned = rules.inmuebles.filter((p) => eco.inmuebles.includes(p.id));
  const market = rules.inmuebles.filter((p) => eco.mercado.includes(p.id));
  const total = (lines: LedgerLine[]) => lines.reduce((sum, l) => sum + l.importe, 0);
  const history = eco.historial.slice(-8);
  const firstPeriod = state.world.turn - history.length;
  const periodLabels = history.map((_, i) => fill(b.periodo[unit], { n: firstPeriod + i }));
  const runway = forecast.saldo < 0 ? Math.floor(now / -forecast.saldo) : null;

  const estate = (property: PropertyDef, buying: boolean) => {
    const block = propertyBlock(state, property, buying, content);
    const price = buying ? property.valor : salePrice(property, content);
    return (
      <li key={property.id} className="py-3 text-sm">
        <p className="font-titulo font-bold leading-snug">{property.nombre}</p>
        <p className="text-xs text-tinta/70">
          {property.lugar} · {fill(t.tasacion, { valor: money(property.valor) })} ·{' '}
          {property.renta >= 0
            ? fill(t.renta, { renta: money(property.renta) })
            : fill(t.coste, { renta: money(-property.renta) })}
        </p>
        <p className="mt-1 leading-relaxed">{property.descripcion}</p>
        <div className="mt-2">
          <Button variant="tinta" disabled={block !== null || busy} onClick={() => setDeal({ property, buying })}>
            {fill(buying ? t.comprar : t.vender, { precio: money(price) })}
          </Button>
          {block && <p className="mt-1 text-xs text-tinta/70">{t.bloqueos[block]}</p>}
        </div>
      </li>
    );
  };


  const reformGate = reformBlock(state, content);
  const pensionGate = pensionBlock(state, content);
  const borrowGate = creditBlock(state, false, content);
  const repayGate = creditBlock(state, true, content);
  const perPeriod = b.porPeriodo[unit];

  return (
    <div className="space-y-3 font-lectura">
      <header className="rounded-lg px-4 py-4 text-white shadow-sm" style={{ background: `linear-gradient(135deg, ${INK}, #163C63)` }}>
        <div className="flex items-center gap-3">
          <BankMark className="h-11 w-11 shrink-0 text-white" />
          <div className="min-w-0 leading-tight">
            <p className="font-cifra text-lg font-semibold tracking-wide">{b.marca}</p>
            <p className="font-cifra text-xs text-white/75">{b.submarca}</p>
          </div>
        </div>
        <p className="mt-4 font-cifra text-xs text-white/75">{b.cuenta}</p>
        <p className="font-cifra text-3xl font-semibold tabular-nums">{money(now)}</p>
        <p className="mt-1 font-cifra text-sm">
          <span className={forecast.saldo < 0 ? 'text-[#FFC9B8]' : 'text-[#BFE8C8]'}>
            {signed(forecast.saldo)} {perPeriod}
          </span>
          <span className="text-white/70"> · {health.etiqueta}</span>
        </p>
      </header>

      <div role="tablist" aria-label={b.submarca} className="grid grid-cols-5 gap-1 rounded-lg bg-white p-1 shadow-sm">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-[44px] rounded-md px-0.5 font-cifra text-[0.7rem] font-semibold min-[430px]:text-xs ${tab === id ? 'bg-[#0E2A47] text-white' : 'text-[#0E2A47] hover:bg-[#0E2A47]/5'}`}
          >
            {b.pestanas[id]}
          </button>
        ))}
      </div>

      {tab === 'resumen' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Stat etiqueta={b.saldoPrevisto[unit]} valor={signed(forecast.saldo)} tono={forecast.saldo < 0 ? 'mal' : 'bien'} />
            <Stat
              etiqueta={b.aguante.titulo}
              valor={runway === null ? b.aguante.crece : fill(b.aguante.periodos[unit], { n: runway })}
              nota={b.aguante.nota}
              {...(runway !== null && runway < 8 ? { tono: 'mal' as const } : {})}
            />
            <Stat etiqueta={t.ingresos} valor={money(total(forecast.ingresos))} nota={perPeriod} />
            <Stat etiqueta={t.gastos} valor={money(total(forecast.gastos))} nota={perPeriod} />
            {eco.deuda > 0 && <Stat etiqueta={b.deuda} valor={money(eco.deuda)} tono="mal" />}
          </div>
          {state.world.metrics.finanzasObolo <= 0 && (
            <p role="status" className="rounded-lg border border-purpura bg-white p-3 text-sm font-semibold text-purpura">
              {t.quiebra}
            </p>
          )}
          {eco.ultimo?.escandalo && (
            <p role="status" className="rounded-lg border border-purpura bg-white p-3 text-sm font-semibold text-purpura">
              {t.escandalo}
            </p>
          )}
          {history.length >= 2 ? (
            <>
              <Card titulo={b.evolucion}>
                <ReservesChart points={[...history.map((p) => p.reservas), now]} labels={[...periodLabels, b.hoy]} />
              </Card>
              <Card titulo={b.flujos}>
                <FlowChart
                  history={history}
                  forecast={{ ingresos: total(forecast.ingresos), gastos: total(forecast.gastos) }}
                  labels={[...periodLabels, b.prevision]}
                />
              </Card>
            </>
          ) : (
            <Card>
              <p className="text-sm italic text-tinta/75">{b.sinHistorial}</p>
            </Card>
          )}
          <Card titulo={b.desglose.ingresos}>
            <Breakdown lines={forecast.ingresos} color={INCOME} />
          </Card>
          <Card titulo={b.desglose.gastos}>
            <Breakdown lines={forecast.gastos} color={SPEND} />
          </Card>
          <Card>
            <details>
              <summary className="min-h-[44px] cursor-pointer py-2 font-cifra text-sm font-semibold text-[#0E2A47]">{b.verTabla}</summary>
              <LedgerTable ledger={forecast} />
              {eco.ultimo && (
                <>
                  <h4 className="mt-4 border-t border-tinta/15 pt-3 font-cifra text-sm font-semibold text-[#0E2A47]">{b.ultimas}</h4>
                  <LedgerTable ledger={eco.ultimo} />
                </>
              )}
            </details>
          </Card>
        </>
      )}

      {tab === 'presupuesto' && (
        <Card titulo={t.presupuesto}>
        <p className="text-sm leading-relaxed text-tinta/80">{t.presupuestoNota}</p>
        <ul className="mt-2 divide-y divide-tinta/10">
          {BUDGET_LINES.map((line) => {
            const level = eco.presupuesto[line];
            return (
              <li key={line} className="py-3 text-sm">
                <p className="font-titulo font-bold">{t.lineas[line].nombre}</p>
                <div role="group" aria-label={t.lineas[line].nombre} className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {BUDGET_LEVELS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={level === option}
                      disabled={busy}
                      onClick={() => level !== option && run(() => setBudget(line, option))}
                      className={`min-h-[44px] rounded-sm border px-1 py-1 text-center leading-tight ${level === option ? 'border-purpura bg-purpura/10 font-semibold' : 'border-tinta/25 hover:bg-tinta/5'}`}
                    >
                      {t.niveles[option]}
                      <span className="block font-cifra text-xs font-normal text-tinta/70">
                        {money(content.economy.lineas[line][option].coste)}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 leading-relaxed">{t.lineas[line][level]}</p>
              </li>
            );
          })}
        </ul>
        </Card>
      )}

      {tab === 'inversiones' && (
        <Card titulo={t.carteraNombre}>
        <div className="flex items-center gap-3">
          <BankMark className="h-14 w-14 shrink-0 text-tinta" />
          <p lang="it" className="font-titulo text-sm font-bold leading-snug">
            {t.carteraNombre}
          </p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-tinta/80">{t.carteraNota}</p>
        <fieldset className="mt-3" disabled={busy || eco.carteraCambiada}>
          <legend className="font-titulo text-xs font-bold text-tinta/70">{t.carteraPolitica}</legend>
          <div className="space-y-2">
            {PORTFOLIOS.map((option) => (
              <ChoiceCard
                key={option}
                name="cartera"
                value={option}
                checked={eco.cartera === option}
                onSelect={() => eco.cartera !== option && run(() => choosePortfolio(option))}
                title={t.carteras[option].nombre}
              >
                {t.carteras[option].nota}
              </ChoiceCard>
            ))}
          </div>
        </fieldset>
        {eco.carteraCambiada && (
          <p role="status" className="mt-2 text-sm font-semibold text-[#8a5a12]">
            {t.carteraCambiada}
          </p>
        )}
        </Card>
      )}

      {tab === 'patrimonio' && (
        <Card titulo={t.patrimonio}>
        <p className="text-sm leading-relaxed text-tinta/80">{t.patrimonioNota}</p>
        {owned.length === 0 ? (
          <p className="mt-2 text-sm italic">{t.sinInmuebles}</p>
        ) : (
          <ul className="mt-1 divide-y divide-tinta/10">{owned.map((p) => estate(p, false))}</ul>
        )}
        <h4 className="mt-3 border-t border-tinta/20 pt-3 font-titulo text-sm font-bold">{t.enVenta}</h4>
        <p className="text-sm text-tinta/75">{t.enVentaNota}</p>
        {market.length === 0 ? (
          <p className="mt-2 text-sm italic">{t.sinMercado}</p>
        ) : (
          <ul className="mt-1 divide-y divide-tinta/10">{market.map((p) => estate(p, true))}</ul>
        )}
        </Card>
      )}

      {tab === 'saneamiento' && (
        <>
          <Card titulo={b.saneamiento.titulo}>
            <p className="text-sm leading-relaxed text-tinta/80">{b.saneamiento.nota}</p>
            {reformGate && (
              <p role="status" className="mt-2 text-sm font-semibold text-[#8a5a12]">
                {b.saneamiento.bloqueos[reformGate]}
              </p>
            )}
            <ul className="mt-2 divide-y divide-tinta/10">
              {REFORMS.map((reform) => {
                const active = eco.reformas.includes(reform);
                const text = b.saneamiento.medidas[reform];
                // Lo que la medida mejora el saldo de cada periodo.
                const gain = rules.reformas[reform].ajustes.reduce(
                  (sum, a) => sum + (forecast.ingresos.some((l) => l.clave === a.clave) ? a.semanal : -a.semanal) * scale,
                  0,
                );
                return (
                  <li key={reform} className="py-3 text-sm">
                    <p className="flex items-baseline justify-between gap-3">
                      <span className="font-cifra font-semibold text-[#0E2A47]">{text.nombre}</span>
                      <span className={`shrink-0 font-cifra text-xs tabular-nums ${gain < 0 ? 'text-purpura' : 'text-[#2f5a3a]'}`}>
                        {signed(Math.round(gain * 10) / 10)} {perPeriod}
                      </span>
                    </p>
                    <p className="mt-1 leading-relaxed">{text.nota}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <Button variant="tinta" disabled={reformGate !== null || busy} onClick={() => run(() => store.switchReform(reform))}>
                        {active ? b.saneamiento.retirar : b.saneamiento.activar}
                      </Button>
                      {active && <span className="rounded-full bg-[#2f5a3a] px-2 py-0.5 font-cifra text-xs font-semibold text-white">{b.saneamiento.activa}</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card titulo={b.saneamiento.credito.titulo}>
            <p className="text-sm leading-relaxed text-tinta/80">
              {fill(b.saneamiento.credito.nota, { tramo: money(rules.credito.tramo), maximo: money(rules.credito.maximo) })}
            </p>
            <p className="mt-2 font-cifra text-sm">
              {b.deuda}: <span className="font-semibold tabular-nums">{eco.deuda > 0 ? money(eco.deuda) : b.sinDeuda}</span>
              {eco.deuda > 0 && (
                <span className="text-tinta/70">
                  {' · '}
                  {fill(b.saneamiento.credito.interes, {
                    importe: money(Math.round(eco.deuda * rules.credito.interesSemanal * scale * 10) / 10),
                    periodo: perPeriod,
                  })}
                </span>
              )}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button variant="tinta" disabled={borrowGate !== null || busy} onClick={() => run(store.takeCredit)}>
                {fill(b.saneamiento.credito.pedir, { tramo: money(rules.credito.tramo) })}
              </Button>
              <Button variant="tinta" disabled={repayGate !== null || busy} onClick={() => run(store.repayCredit)}>
                {fill(b.saneamiento.credito.devolver, { tramo: money(Math.min(eco.deuda || rules.credito.tramo, rules.credito.tramo)) })}
              </Button>
            </div>
            {(borrowGate === 'YA_FINANCIADO' || borrowGate === 'TOPE') && <p className="mt-1 text-xs text-tinta/70">{b.saneamiento.credito.bloqueos[borrowGate]}</p>}
            {repayGate === 'SIN_FONDOS' && <p className="mt-1 text-xs text-tinta/70">{b.saneamiento.credito.bloqueos.SIN_FONDOS}</p>}
          </Card>

          <Card titulo={b.saneamiento.pensiones.titulo}>
            <p className="text-sm leading-relaxed text-tinta/80">
              {fill(b.saneamiento.pensiones.nota, {
                coste: money(rules.saneamientoPensiones.coste),
                ahorro: money(Math.round(rules.saneamientoPensiones.ahorroSemanal * scale * 10) / 10),
                periodo: perPeriod,
              })}
            </p>
            <div className="mt-2">
              <Button variant="tinta" disabled={pensionGate !== null || busy} onClick={() => run(store.healPensions)}>
                {fill(b.saneamiento.pensiones.hacer, { coste: money(rules.saneamientoPensiones.coste) })}
              </Button>
              {pensionGate && <p className="mt-1 text-xs text-tinta/70">{b.saneamiento.pensiones.bloqueos[pensionGate]}</p>}
            </div>
          </Card>
        </>
      )}

      <Dialog
        open={deal !== null}
        onClose={() => setDeal(null)}
        title={deal ? fill(deal.buying ? t.confirmarCompra : t.confirmarVenta, { nombre: deal.property.nombre }) : ''}
        actions={
          <>
            <Button variant="tinta" disabled={busy} onClick={() => setDeal(null)}>
              {t.cancelar}
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                deal &&
                run(async () => {
                  await (deal.buying ? buyEstate(deal.property.id) : sellEstate(deal.property.id));
                  setDeal(null);
                })
              }
            >
              {deal?.buying ? t.confirmarCompra.replace(' {nombre}', '') : t.confirmarVenta.replace(' {nombre}', '')}
            </Button>
          </>
        }
      >
        {deal && (
          <p className="text-sm leading-relaxed">
            {fill(deal.buying ? t.confirmarCompraTexto : t.confirmarVentaTexto, {
              precio: money(deal.buying ? deal.property.valor : salePrice(deal.property, content)),
            })}
          </p>
        )}
      </Dialog>
    </div>
  );
}
