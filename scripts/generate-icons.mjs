// Genera los iconos PNG de la PWA a partir de public/favicon.svg.
// Uso: npm run icons
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url));
const out = (name) => new URL(`../public/icons/${name}`, import.meta.url).pathname;

await sharp(svg, { density: 300 }).resize(192, 192).png().toFile(out('icon-192.png'));
await sharp(svg, { density: 300 }).resize(512, 512).png().toFile(out('icon-512.png'));
await sharp(svg, { density: 300 }).resize(180, 180).png().toFile(out('apple-touch-icon.png'));

// Maskable: el motivo ocupa la zona segura central (~70 %) sobre fondo pleno.
const inner = await sharp(svg, { density: 300 }).resize(360, 360).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#120E0A' } })
  .composite([{ input: inner, gravity: 'centre' }])
  .png()
  .toFile(out('icon-maskable-512.png'));

console.log('Iconos generados en public/icons/');
