import type { GameContent } from '../types/content';
import { CURIA_POSTS, REGION_IDS, type CuriaPost, type GameState, type RegionId } from '../types';
import { govOf, meetingBlock } from './governance';
import { dispatchesLeft, infoOf, isInformed } from './info';

/** Un mensaje en el correo del Papa. Se deduce del estado: no se guarda. */
export type MailItem =
  | { id: string; tipo: 'DISCOLO'; urgente: true; pendiente: true; cardinalId: string }
  | { id: string; tipo: 'FRATERNIDAD'; urgente: boolean; pendiente: boolean }
  | { id: string; tipo: 'ASUNTO'; urgente: true; pendiente: true; plantilla: string }
  | { id: string; tipo: 'PREFECTO'; urgente: boolean; pendiente: true; puesto: CuriaPost; enSala: boolean }
  | { id: string; tipo: 'DESPACHO'; urgente: false; pendiente: boolean; region: RegionId; cifrado: boolean }
  | { id: string; tipo: 'DIARIO'; urgente: false; pendiente: false };

/**
 * Bandeja de entrada: reúne en una sola lista lo que espera respuesta del Papa.
 * Lo urgente va primero; lo ya leído, al final.
 */
export function inboxOf(state: GameState, content: GameContent): MailItem[] {
  const gov = govOf(state);
  const mail: MailItem[] = [];

  if (gov.discolo) {
    mail.push({ id: 'discolo', tipo: 'DISCOLO', urgente: true, pendiente: true, cardinalId: gov.discolo.cardinalId });
  }
  const matter = state.pontificate?.asunto?.plantilla;
  if (matter) mail.push({ id: 'asunto', tipo: 'ASUNTO', urgente: true, pendiente: true, plantilla: matter });

  if (gov.fraternidad && !gov.fraternidad.desenlace) {
    const waiting = !gov.fraternidad.actuado;
    mail.push({
      id: 'fraternidad',
      tipo: 'FRATERNIDAD',
      urgente: waiting && gov.fraternidad.rebeldia >= content.governance.fraternidad.umbralUrgente,
      pendiente: waiting,
    });
  }

  for (const puesto of CURIA_POSTS) {
    const enSala = gov.reunion?.puesto === puesto;
    if (enSala || meetingBlock(state, puesto) === null) {
      mail.push({ id: `prefecto:${puesto}`, tipo: 'PREFECTO', urgente: enSala, pendiente: true, puesto, enSala });
    }
  }

  const left = dispatchesLeft(state, content);
  for (const region of REGION_IDS) {
    const cifrado = !isInformed(state, region);
    mail.push({
      id: `despacho:${region}`,
      tipo: 'DESPACHO',
      urgente: false,
      pendiente: cifrado && left > 0,
      region,
      cifrado,
    });
  }

  if (infoOf(state).edicion) mail.push({ id: 'diario', tipo: 'DIARIO', urgente: false, pendiente: false });

  const rank = (m: MailItem): number => (m.urgente ? 0 : m.pendiente ? 1 : 2);
  return mail.map((m, i) => ({ m, i })).sort((a, b) => rank(a.m) - rank(b.m) || a.i - b.i).map(({ m }) => m);
}

/** Mensajes que aún esperan respuesta. */
export function pendingMail(state: GameState, content: GameContent): number {
  return inboxOf(state, content).filter((m) => m.pendiente).length;
}
