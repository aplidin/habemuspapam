import type { InfoRules } from '@engine/types';

/** Reglas de L'Osservatore Romano y de los despachos de las nunciaturas. */
export const info: InfoRules = {
  despachosPorNivel: { AUSTERO: 1, ORDINARIO: 3, GENEROSO: 5 },
  bonoInformado: 0.25,
  umbralTitular: 3,
  umbralRegional: 2,
  umbralPersecucion: 40,
  umbralFiltraciones: 60,
  umbralCuria: 35,
  umbralConsejo: 45,
};
