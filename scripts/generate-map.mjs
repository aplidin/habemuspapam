// Genera src/ui/art/worldPaths.ts a partir de Natural Earth (paquete world-atlas, escala 1:110m).
// Uso: node scripts/generate-map.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoCentroid, geoNaturalEarth1, geoPath } from 'd3-geo';
import { merge, mesh } from 'topojson-client';

const require = createRequire(import.meta.url);
const world = JSON.parse(readFileSync(require.resolve('world-atlas/countries-110m.json'), 'utf8'));
const countries = world.objects.countries.geometries.filter((g) => !['Antarctica', 'Fr. S. Antarctic Lands'].includes(g.properties.name));

const NORTH = ['United States of America', 'Canada', 'Greenland'];
const MENA = ['Morocco', 'Algeria', 'Tunisia', 'Libya', 'Egypt', 'W. Sahara', 'Israel', 'Palestine', 'Lebanon', 'Syria', 'Jordan', 'Iraq', 'Iran', 'Saudi Arabia', 'Yemen', 'Oman', 'United Arab Emirates', 'Qatar', 'Kuwait', 'Turkey'];
const OCEANIA = ['Australia', 'New Zealand', 'Papua New Guinea', 'Fiji', 'Solomon Is.', 'Vanuatu', 'New Caledonia'];
const EUROPE = ['Russia', 'Cyprus', 'N. Cyprus', 'Georgia', 'Armenia', 'Azerbaijan'];

function regionOf(geometry) {
  const name = geometry.properties.name;
  if (NORTH.includes(name)) return 'USCCB_NORTEAMERICA';
  if (MENA.includes(name)) return 'MENA_ORIENTE_MEDIO';
  if (OCEANIA.includes(name)) return 'OCEANIA';
  if (EUROPE.includes(name)) return 'CCEE_EUROPA';
  const [lon, lat] = geoCentroid({ type: 'Feature', geometry: merge(world, [geometry]) });
  if (lon < -30) return 'CELAM_LATAM';
  if (lon < 52 && lat < 34) return 'SECAM_AFRICA';
  if (lon < 45 && lat >= 34) return 'CCEE_EUROPA';
  return 'FABC_ASIA';
}

const groups = {};
const assignment = {};
for (const g of countries) {
  const region = regionOf(g);
  (groups[region] ??= []).push(g);
  (assignment[region] ??= []).push(g.properties.name);
}

const W = 360;
const H = 180;
const land = merge(world, countries);
const projection = geoNaturalEarth1().fitExtent([[4, 4], [W - 4, H - 4]], land);
const path = geoPath(projection);
const round = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10));

const regions = Object.fromEntries(
  Object.entries(groups).map(([id, list]) => [id, round(path(merge(world, list)))]),
);
const collection = { type: 'GeometryCollection', geometries: countries };
const borders = round(path(mesh(world, collection, (a, b) => a !== b)));
const outline = round(path({ type: 'Sphere' }));

const point = ([lon, lat]) => projection([lon, lat]).map((n) => Math.round(n * 10) / 10);
const anchors = {
  USCCB_NORTEAMERICA: point([-98, 42]),
  CELAM_LATAM: point([-58, -12]),
  CCEE_EUROPA: point([18, 51]),
  SECAM_AFRICA: point([22, 0]),
  MENA_ORIENTE_MEDIO: point([44, 27]),
  FABC_ASIA: point([102, 30]),
  OCEANIA: point([134, -25]),
};

writeFileSync(
  new URL('../src/ui/art/worldPaths.ts', import.meta.url),
  `// Generado por scripts/generate-map.mjs a partir de Natural Earth (world-atlas 110m). No editar a mano.
import type { RegionId } from '@engine/types';

export const MAP_SIZE = { width: ${W}, height: ${H} } as const;
export const MAP_OUTLINE = ${JSON.stringify(outline)};
export const MAP_BORDERS = ${JSON.stringify(borders)};
export const MAP_ROME: [number, number] = ${JSON.stringify(point([12.5, 41.9]))};
export const MAP_ANCHORS: Record<RegionId, [number, number]> = ${JSON.stringify(anchors)};
export const MAP_REGIONS: Record<RegionId, string> = ${JSON.stringify(regions)};
`,
);
for (const [region, names] of Object.entries(assignment)) console.log(region, names.length, names.join(', '));
