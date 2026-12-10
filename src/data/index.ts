import type { GameContent } from '@engine/types';
import { cardinals } from './cardinals';
import { accession } from './accession';
import { creation } from './creation';
import { desk } from './desk';
import { dossiers } from './dossiers';
import { economy } from './economy';
import { governance } from './governance';
import { household } from './household';
import { constitutions } from './constitutions';
import { phone } from './phone';
import { info } from './info';
import { assemblies, epilogue } from './legacy';
import { candidates, matters, pontificate, press } from './pontificate';
import { rules } from './rules';
import { speech } from './speech';
import { audiences, crisis, encyclical, regionActions } from './worldDesk';
import { chronicle } from './texts';
import { conclave, curia, initialMetrics, initialRegions } from './world';

/** Contenido con el que el motor funda cada partida nueva. */
export const content: GameContent = {
  conclave,
  initialMetrics,
  initialRegions,
  cardinals,
  curia,
  creation,
  speech,
  rules,
  accession,
  desk,
  dossiers,
  regionActions,
  audiences,
  encyclical,
  crisis,
  pontificate,
  matters,
  press,
  candidates,
  assemblies,
  epilogue,
  economy,
  info,
  governance,
  household,
  constitutions,
  phone,
  chronicle,
};

export { glossary } from './glossary';
export * from './labels';
export * from './heraldry';
export * from './texts';
export * from './phone';
