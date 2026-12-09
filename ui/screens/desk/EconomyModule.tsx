import { useState } from 'react';
import { content, economyTexts as t } from '@data/index';
import { describeLevel } from '@engine/narrative/descriptors';
import {
  economyOf,
  ledgerFor,
  propertyBlock,
  reserves,
  salePrice,
} from '@engine/rules/economy';
import {
  BUDGET_LEVELS,
  BUDGET_LINES,
  PORTFOLIOS,
  type GameState,
  type Ledger,
  type PropertyDef,
} from '@engine/types';
import { useGameStore } from '@store/gameStore';
import { Button } from '@ui/components/Button';
import { ChoiceCard } from '@ui/components/ChoiceCard';
import { Dialog } from '@ui/components/Dialog';
import { Dossier, TONE_CLASS } from '@ui/components/Dossier';
import { HolySeeEmblem } from '@ui/art/HolySeeEmblem';
import { fill } from '@ui/format';
import { useBusy } from '@ui/hooks/useBusy';

const number = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const money = (millions: number): string => fill(t.millones, { n: number.format(millions) });
const signed = (millions: number): string => `${millions > 0 ? '+' : millions < 0 ? '−' : ''}${money(Math.abs(millions))}`;

/** Marca propia del juego para el IOR: el torreón redondo donde tiene su sede. No es el logotipo real. */
function TowerMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="32" cy="32" r="26.5" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <path
        fill="currentColor"
        d="M19 46V26h-2v-8h4v3h4v-3h5v3h4v-3h5v3h4v-3h4v8h-2v20h3v3H16v-3ZM29 46v-7a3 3 0 0 1 6 0v7ZM23 29h3v5h-3ZM38 29h3v5h-3Z"
        fillRule="evenodd"
      />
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

/** Hacienda: cuentas del periodo, presupuesto, cartera e inmuebles. */
export function EconomyModule({ state }: { state: GameState }) {
  const setBudget = useGameStore((s) => s.setBudget);
  const choosePortfolio = useGameStore((s) => s.choosePortfolio);
  const sellEstate = useGameStore((s) => s.sellEstate);
  const buyEstate = useGameStore((s) => s.buyEstate);
  const [deal, setDeal] = useState<{ property: PropertyDef; buying: boolean } | null>(null);
  const [busy, run] = useBusy();

  const eco = economyOf(state, content);
  const forecast = ledgerFor(state, content);
  const health = describeLevel(state.world.metrics.finanzasObolo);
  const period = state.world.act === 'ACT_3_PONTIFICATE' ? t.periodo.trimestre : t.periodo.semana;
  const owned = content.economy.inmuebles.filter((p) => eco.inmuebles.includes(p.id));
  const market = content.economy.inmuebles.filter((p) => eco.mercado.includes(p.id));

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

  return (
    <div className="space-y-4">
      <Dossier title={t.titulo}>
        <HolySeeEmblem className="float-right -mt-1 ml-3 h-14 w-14 text-purpura/70" />
        <p className="text-sm leading-relaxed text-tinta/80">{t.nota}</p>
        <p className="mt-3 text-sm">
          {t.reservas}: <span className="font-cifra font-semibold">{money(reserves(state, content))}</span> ·{' '}
          <span className={TONE_CLASS[health.tono]}>{health.etiqueta}</span>
        </p>
        <h4 className="mt-4 font-titulo text-sm font-bold">{fill(t.prevision, { periodo: period })}</h4>
        <LedgerTable ledger={forecast} />
        <p className="mt-2 text-sm italic text-tinta/75">{forecast.saldo < 0 ? t.deficit : t.superavit}</p>
        {state.world.metrics.finanzasObolo <= 0 && (
          <p role="status" className="mt-2 text-sm font-semibold text-purpura">
            {t.quiebra}
          </p>
        )}
        {eco.ultimo && (
          <details className="mt-3 border-t border-tinta/15 pt-3">
            <summary className="min-h-[44px] cursor-pointer py-2 font-titulo text-sm font-bold">{t.ultimo}</summary>
            <LedgerTable ledger={eco.ultimo} />
          </details>
        )}
        {eco.ultimo?.escandalo && (
          <p role="status" className="mt-3 text-sm font-semibold text-purpura">
            {t.escandalo}
          </p>
        )}
      </Dossier>

      <Dossier title={t.presupuesto} index={1}>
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
      </Dossier>

      <Dossier title={t.cartera} index={2}>
        <div className="flex items-center gap-3">
          <TowerMark className="h-14 w-14 shrink-0 text-tinta" />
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
      </Dossier>

      <Dossier title={t.patrimonio} index={3}>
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
      </Dossier>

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
