// Deja dist-offline/ con un único index.html jugable con doble clic:
// quita el Service Worker, el manifiesto y los iconos, que ahí no sirven.
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const dir = new URL('../dist-offline/', import.meta.url);
for (const name of readdirSync(dir)) {
  if (name !== 'index.html') rmSync(new URL(name, dir), { recursive: true, force: true });
}
const file = new URL('index.html', dir);
const html = readFileSync(file, 'utf8')
  .replace(/<link rel="manifest"[^>]*>\s*/g, '')
  .replace(/<link rel="icon"[^>]*>\s*/g, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>\s*/g, '')
  .replace(/<script[^>]*registerSW[^>]*><\/script>\s*/g, '');
writeFileSync(file, html);
console.log(`dist-offline/index.html listo (${Math.round(html.length / 1024)} KB)`);
