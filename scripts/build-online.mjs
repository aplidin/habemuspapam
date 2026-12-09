// Prepara dist-online/ para publicarlo como página alojada:
// quita lo que el visor no admite (Service Worker, manifest) y lo que sobra.
// Uso: npm run build:online
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';

const dir = new URL('../dist-online/', import.meta.url);

for (const name of await readdir(dir)) {
  if (/^(sw|workbox-.*|registerSW)\.js$/.test(name) || name === 'manifest.webmanifest') {
    await rm(new URL(name, dir));
  }
}
for (const name of await readdir(new URL('assets/', dir))) {
  // Los navegadores actuales solo piden .woff2.
  if (name.endsWith('.woff')) await rm(new URL(`assets/${name}`, dir));
}
for (const name of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) {
  await rm(new URL(`icons/${name}`, dir), { force: true });
}

const indexUrl = new URL('index.html', dir);
const html = (await readFile(indexUrl, 'utf8'))
  .replace(/\s*<link rel="manifest"[^>]*>/, '')
  .replace(/ crossorigin/g, '');
await writeFile(indexUrl, html);
console.log('dist-online/ listo para publicar');
