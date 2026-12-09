import { content, curiaPostLabels, deskTexts } from '@data/index';
import { candidateName } from '@engine/rules/conclave';
import type { CuriaPost, GameState, ReportEntry } from '@engine/types';
import { fill } from './format';

/** Redacta una línea del parte semanal o trimestral. */
export function reportLine(entry: ReportEntry, state: GameState): string {
  let ref = entry.ref ?? '';
  switch (entry.clave) {
    case 'DOSIER_VENCIDO':
      ref = content.dossiers.find((d) => d.id === entry.ref)?.titulo ?? ref;
      break;
    case 'ASUNTO_VENCIDO':
      ref = content.matters.find((m) => m.id === entry.ref)?.titulo ?? ref;
      break;
    case 'AUDIENCIA_DESATENDIDA':
      ref = content.audiences.find((a) => a.id === entry.ref)?.visitante ?? ref;
      break;
    case 'CRISIS_ETAPA':
      ref = content.crisis.etapas.find((e) => String(e.semana) === entry.ref)?.titulo.toLowerCase() ?? ref;
      break;
    case 'CRISIS_DESENLACE':
      ref = content.crisis.desenlaces.find((o) => o.id === entry.ref)?.titulo.toLowerCase() ?? ref;
      break;
    case 'DEUDA_RECLAMA':
      ref = candidateName(ref, state);
      break;
    default:
      if (entry.ref && entry.ref in curiaPostLabels) ref = curiaPostLabels[entry.ref as CuriaPost];
  }
  return fill(deskTexts.informe[entry.clave], { ref });
}
