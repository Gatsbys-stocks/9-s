// Actualiza las capturas de «Algunos de nuestros trabajos» (img/trabajos/) desde las webs publicadas.
//   node scripts/capturas.mjs          (necesita Playwright con Chromium)
// Lo ejecuta cada día .github/workflows/capturas.yml. Una captura solo se sustituye si la web ha cambiado de verdad
// (más de un 0,25 % de píxeles distintos), así que no hay commits por diferencias mínimas. Después pone ?v=<huella>
// en las imágenes de index.html para que los navegadores no sigan mostrando la versión anterior.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'img/trabajos');
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const MOVIL = { ...devices['iPhone 13'], deviceScaleFactor: 2 };
const TABLET = { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1.5 };
const UMBRAL = 0.0025;

// Para añadir un trabajo nuevo: una línea aquí y su tarjeta en index.html (img/trabajos/<archivo>).
const TRABAJOS = [
  { archivo: 'tattooreys-movil.jpg', url: 'https://tattooreys.eu/', disp: MOVIL, cookies: ['Rechazar'] },
  { archivo: 'nayam-movil.jpg', url: 'https://nayam.site/', disp: MOVIL, cookies: ['Entendido', 'Rechazar'] },
  { archivo: 'katmandu-movil.jpg', url: 'https://barkatmandu.com/', disp: MOVIL, cookies: ['Rechazar'] },
  {
    archivo: 'katmandu-tpv.jpg', url: 'https://pg.barkatmandu.com/', disp: TABLET,
    // una comanda de ejemplo para que se vea el TPV en uso
    preparar: async p => { for (const t of ['Screw Driver', 'Cuba Libre', 'Gin & Tonic']) await p.getByText(t, { exact: true }).first().click(); },
  },
  { archivo: 'melasalto-movil.jpg', url: 'https://melasalto.lol/', disp: MOVIL },
  { archivo: 'jpm-movil.jpg', url: 'https://jpm.church.daylli9s.site/', disp: MOVIL, cookies: ['Entendido'] },
];

// Fracción de píxeles distintos entre dos JPEG (se comparan en el propio navegador, sin dependencias).
async function diferencia(page, a, b) {
  return page.evaluate(async ([a, b]) => {
    const load = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return 1;
    const px = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
    const da = px(ia), db = px(ib);
    let n = 0;
    for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 60) n++;
    return n / (da.length / 4);
  }, [a, b]);
}
const dataUrl = buf => 'data:image/jpeg;base64,' + buf.toString('base64');

const browser = await chromium.launch();
const comparador = await browser.newPage();
const cambios = [];
for (const t of TRABAJOS) {
  const ctx = await browser.newContext({ ...t.disp, locale: 'es-ES', timezoneId: 'Europe/Madrid', reducedMotion: 'reduce', bypassCSP: true });
  await ctx.route(/onrender\.com/, r => r.abort()); // sin datos reales de reservas en las capturas
  const p = await ctx.newPage();
  try {
    // hora fija: los relojes de las webs (p. ej. el del TPV) no cuentan como cambio
    const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
    await p.clock.setFixedTime(hoy);
    const res = await p.goto(t.url, { waitUntil: 'networkidle', timeout: 60000 });
    if (!res || res.status() >= 400) throw new Error('respuesta ' + (res && res.status()));
    await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' });
    await p.waitForTimeout(1500);
    for (const nombre of t.cookies || []) {
      const b = p.getByRole('button', { name: nombre, exact: true }).first();
      if (await b.isVisible().catch(() => false)) { await b.click(); break; }
    }
    if (t.preparar) await t.preparar(p);
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(1500);
    const nueva = await p.screenshot({ type: 'jpeg', quality: 80 });
    const destino = path.join(dir, t.archivo);
    const diff = existsSync(destino) ? await diferencia(comparador, dataUrl(readFileSync(destino)), dataUrl(nueva)) : 1;
    if (diff > UMBRAL) { writeFileSync(destino, nueva); cambios.push(t.archivo); }
    console.log(`${diff > UMBRAL ? 'ACTUALIZADA' : 'igual      '}  ${t.archivo}  (${(diff * 100).toFixed(2)} % distinto)`);
  } catch (e) {
    console.log(`NO CAMBIA    ${t.archivo}: no se pudo capturar ${t.url} (${e.message.split('\n')[0]}). Se mantiene la captura anterior.`);
  }
  await ctx.close();
}
await browser.close();

// ?v=<huella> en index.html, para que cada captura nueva se descargue de nuevo
const indexPath = path.join(root, 'index.html');
let html = readFileSync(indexPath, 'utf8');
const antes = html;
for (const t of TRABAJOS) {
  const f = path.join(dir, t.archivo);
  if (!existsSync(f)) continue;
  const v = createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 8);
  const nombre = t.archivo.replace(/[.]/g, '\\.');
  html = html.replace(new RegExp(`img/trabajos/${nombre}(\\?v=[0-9a-f]+)?"`, 'g'), `img/trabajos/${t.archivo}?v=${v}"`);
}
if (html !== antes) writeFileSync(indexPath, html);
console.log(cambios.length ? `\n${cambios.length} captura(s) nueva(s): ${cambios.join(', ')}` : '\nNinguna web ha cambiado.');
