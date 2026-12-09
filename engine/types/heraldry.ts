/** Vocabulario heráldico: lo comparten las fichas de los cardenales y el escudo del Papa. */

export const TINCTURES = ['azur', 'gules', 'sinople', 'sable', 'purpura', 'oro', 'plata'] as const;
export type Tincture = (typeof TINCTURES)[number];

export const PARTITIONS = ['pleno', 'partido', 'cortado', 'jefe', 'bordura'] as const;
export type Partition = (typeof PARTITIONS)[number];

export const CHARGES = [
  'cruz',
  'estrella',
  'libro',
  'ancla',
  'ondas',
  'torre',
  'sol',
  'barca',
  'cedro',
  'monte',
  'espiga',
  'balanza',
  'corazon',
  'llama',
  'pez',
] as const;
export type Charge = (typeof CHARGES)[number];

export const ARMS_CROSSES = ['doble', 'simple'] as const;

export interface ArmsSpec {
  particion: Partition;
  /** Esmalte del campo y, si hay partición, el segundo. */
  esmaltes: [Tincture, Tincture];
  mueble: Charge;
  /** Esmalte del mueble. */
  metal: Tincture;
  /** Cruz tras el escudo: doble travesaño para arzobispos y patriarcas. */
  cruz: (typeof ARMS_CROSSES)[number];
}

/** Lo que corona el escudo del Papa. */
export const PAPAL_CRESTS = ['TIARA', 'MITRA'] as const;
export type PapalCrest = (typeof PAPAL_CRESTS)[number];

/** Escudo pontificio: el blasón del elegido, con las llaves y su timbre. */
export interface PapalArms extends ArmsSpec {
  timbre: PapalCrest;
}

/** Un escudo se lee si el mueble no se confunde con el campo sobre el que va. */
export function isLegibleArms(arms: ArmsSpec): boolean {
  const [campo, segundo] = arms.esmaltes;
  if (arms.metal === campo) return false;
  const splits = arms.particion === 'partido' || arms.particion === 'cortado';
  return !(splits && arms.metal === segundo);
}
