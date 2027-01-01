// Pone ?v=<huella> a los CSS, JS e imágenes de Debug que enlaza index.html, para que el navegador
// descargue la versión nueva en cuanto cambian (GitHub Pages guarda los archivos 10 minutos en caché).
// Uso: npm run versiones   ·   npm run check avisa si alguno se ha quedado sin actualizar.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RE = /((?:href|src)=")((?:css|js)\/[\w.-]+\.(?:css|js)|img\/debug\/[\w.-]+)(?:\?v=[0-9a-f]+)?(")/g;
export const hash = f => createHash('sha256').update(readFileSync(path.join(root, f))).digest('hex').slice(0, 8);
export const versioned = html => html.replace(RE, (_, a, f, b) => `${a}${f}?v=${hash(f)}${b}`);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const p = path.join(root, 'index.html');
  const before = readFileSync(p, 'utf8'), after = versioned(before);
  if (after !== before) { writeFileSync(p, after); console.log('index.html: versiones actualizadas'); }
  else console.log('index.html: las versiones ya estaban al día');
}
