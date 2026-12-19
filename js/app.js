/* 9's — interactions */

// ⚠️ Datos de contacto: edítalos aquí
const CONTACT = {
  whatsapp: '34662925875',   // número que recibe los mensajes (código de país + número, sin + ni espacios)
  email: '',                 // opcional: si lo pones, aparece en el pie de página
  legal: [                   // opcional: enlaces legales del pie, p. ej. { label: 'Aviso legal', href: 'aviso-legal/' }
  ],
};

// Servicios del formulario: el valor del <select> → cómo se nombra en el mensaje de WhatsApp
const SERVICES = {
  informativa: 'una web informativa',
  whatsapp: 'una web con citas por WhatsApp',
  reservas: 'una web con reservas online',
  tienda: 'una tienda online o un sistema a medida',
  nose: '',                  // «Aún no lo sé»
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- WhatsApp helper ---------- */
const WA_OK = /^\d{8,15}$/.test(CONTACT.whatsapp); // solo dígitos: evita que se cuele nada raro en la URL
const waUrl = text => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
const WA_HELLO = 'Hola, os escribo desde la web de 9’s. Me gustaría hacer una consulta sobre una web para mi negocio.';
function openWhatsApp(text) {
  if (!WA_OK) { alert('Falta configurar el número de WhatsApp en js/app.js'); return; }
  const w = window.open(waUrl(text), '_blank', 'noopener');
  if (!w) location.href = waUrl(text); // ventana bloqueada → misma pestaña
}

/* ---------- nav ---------- */
const burger = $('#burger'), links = $('#navLinks');
function setMenu(open, { focusBurger = false } = {}) {
  links.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  if (open) links.querySelector('a').focus();
  else if (focusBurger) burger.focus();
}
burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', e => { if (links.classList.contains('open') && !e.target.closest('.nav')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) setMenu(false, { focusBurger: true }); });
links.addEventListener('focusout', e => { if (links.classList.contains('open') && !e.relatedTarget?.closest?.('.nav')) setMenu(false); });

/* ---------- footer ---------- */
$('#year').textContent = new Date().getFullYear();
const footLinks = $('#footLinks');
if (/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(CONTACT.email)) {
  // DOM APIs en vez de innerHTML: el correo nunca se interpreta como HTML
  const a = document.createElement('a');
  a.href = 'mailto:' + CONTACT.email; a.textContent = CONTACT.email;
  footLinks.append(a);
}
CONTACT.legal.forEach(({ label, href }) => {
  if (!label || !/^(https:\/\/|[a-z0-9])[^\s"'<>]*$/i.test(href || '')) return;
  const a = document.createElement('a');
  a.href = href; a.textContent = label;
  footLinks.append(a);
});

/* ---------- scroll: nav, progress bar, floating WhatsApp ---------- */
const navEl = $('.nav'), bar = $('#progressBar'), waBtn = $('#waBtn');
function onScroll() {
  navEl.classList.toggle('scrolled', scrollY > 24);
  waBtn.classList.toggle('show', scrollY > 500);
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- reveal on scroll ---------- */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .05, rootMargin: '0px 0px -40px 0px' });
  $$('.rv').forEach(el => io.observe(el));
} else $$('.rv').forEach(el => el.classList.add('in'));
// si alguien llega con el teclado a algo aún oculto, se muestra
document.addEventListener('focusin', e => { const r = e.target.closest?.('.rv'); if (r) r.classList.add('in'); });

/* ---------- cursor shine on glass cards ---------- */
if (matchMedia('(hover:hover)').matches) {
  addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.card, .idea, .commit, .work');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
}

/* ---------- hero: typed code, bubble, head tilt ---------- */
const typedLines = [
  '<span class="c">// 9’s · webs y sistemas a medida</span>',
  '<span class="k">const</span> equipo = <span class="s">"9’s"</span>;',
  '<span class="k">const</span> mapache = <span class="k">new</span> <span class="f">Debug</span>();',
  '',
  '<span class="k">await</span> equipo.<span class="f">construir</span>({',
  '  negocio: <span class="s">"el tuyo"</span>,',
  '  citas: <span class="s">"whatsapp"</span>,',
  '  panel: <span class="k">true</span>,',
  '  cafe: <span class="k">Infinity</span>',
  '});',
];
(function typeHero() {
  const out = $('#typed'), full = typedLines.join('\n');
  if (reduceMotion) { out.innerHTML = full; return; } // texto fijo, propio (no viene del usuario)
  let i = 0;
  const tick = () => {
    if (i >= full.length) return;
    if (full[i] === '<') i = full.indexOf('>', i);
    i++;
    const part = full.slice(0, i);
    const opens = (part.match(/<span/g) || []).length, closes = (part.match(/<\/span>/g) || []).length;
    out.innerHTML = part + '</span>'.repeat(Math.max(0, opens - closes));
    setTimeout(tick, full[i - 1] === '\n' ? 180 : 26 + Math.random() * 30);
  };
  setTimeout(tick, 700);
})();

if (!reduceMotion) {
  const sayings = ['// compilando café…', '// git push --force (jamás)', '// npm install paciencia', '// 0 errores, 0 warnings', '// funciona en nuestra máquina ✓', '// pidiendo más café…'];
  let sIdx = 0;
  setInterval(() => { sIdx = (sIdx + 1) % sayings.length; $('#bubble').textContent = sayings[sIdx]; }, 3400);
}

if (!reduceMotion && matchMedia('(pointer:fine)').matches) {
  const hr = $('#heroRaccoon'), stage = $('#pedestal');
  addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width * .5)) / (innerWidth / 2)));
    const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * .45)) / (innerHeight / 2)));
    hr.style.transform = `rotate(${nx * 4}deg) translate(${nx * 6}px, ${ny * 3}px)`;
  }, { passive: true });
}

/* ---------- WhatsApp: botón flotante, enlace directo y pie ---------- */
if (WA_OK) {
  [waBtn, $('#waDirect'), $('#footWa')].forEach(a => { a.href = waUrl(WA_HELLO); a.hidden = false; });
} else $('.contact__direct').hidden = true;

// el formulario ya envía por WhatsApp: mientras está en pantalla, el botón flotante se aparta para no tapar campos
if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => waBtn.classList.toggle('wa--away', en.isIntersecting), { threshold: .15 }).observe($('#leadForm'));

/* ---------- formulario → WhatsApp ---------- */
const form = $('#leadForm'), bizEl = $('#fBiz'), svcEl = $('#fService'), goalEl = $('#fGoal'), budgetEl = $('#fBudget'), prev = $('#waPreview'), st = $('#formStatus');

// Limpia el texto: sin espacios sobrantes, sin líneas vacías repetidas y sin punto final (lo añadimos nosotros)
const clean = s => s.replace(/\r/g, '').split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
const oneLine = s => clean(s).replace(/\s*\n\s*/g, ' ');
const sentence = s => /[.!?…]$/.test(s) ? s : s + '.';
const lowerFirst = s => /^\p{Lu}\p{Ll}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s; // «Que…» → «que…», pero «TPV…» se queda

function buildMessage() {
  const biz = oneLine(bizEl.value).replace(/[.]+$/, '');
  const svc = svcEl.value;
  let goal = clean(goalEl.value).replace(/^me gustar[ií]a\s+/i, '');
  const budget = oneLine(budgetEl.value).replace(/[.]+$/, '');

  const parts = [biz ? `Hola, soy de ${biz}.` : 'Hola.'];
  if (svc === 'nose') parts.push('Aún no sé qué servicio necesito.');
  else if (SERVICES[svc]) parts.push(`Me interesa ${SERVICES[svc]}.`);
  if (goal) parts.push(sentence(`Me gustaría ${lowerFirst(goal)}`));
  if (budget) parts.push(`Tengo un presupuesto orientativo de ${budget}.`);
  parts.push('¿Podéis orientarme sobre cómo sería para mi negocio?');
  return parts.join(' ');
}
const render = () => { prev.textContent = buildMessage(); };

[bizEl, svcEl, goalEl, budgetEl].forEach(el => el.addEventListener('input', () => { el.classList.remove('invalid'); el.removeAttribute('aria-invalid'); st.textContent = ''; st.classList.remove('err'); render(); }));
svcEl.addEventListener('change', render);
render();

// Botones de tarjetas: dejan el servicio elegido (y una idea de partida si el campo está vacío)
$$('.pick').forEach(b => b.addEventListener('click', () => {
  const { service, idea } = b.dataset;
  if (service && service in SERVICES) svcEl.value = service;
  if (idea && !goalEl.value.trim()) goalEl.value = idea;
  [svcEl, goalEl].forEach(el => { el.classList.remove('invalid'); el.removeAttribute('aria-invalid'); });
  st.textContent = ''; st.classList.remove('err');
  render();
  // el enlace hace el desplazamiento a #contacto; después llevamos el foco al formulario
  setTimeout(() => (service ? goalEl : bizEl).focus({ preventScroll: true }), reduceMotion ? 0 : 450);
}));

form.addEventListener('submit', e => {
  e.preventDefault();
  const missing = [];
  if (!svcEl.value) missing.push([svcEl, 'elige el servicio que te interesa (o «Aún no lo sé»)']);
  if (clean(goalEl.value).length < 5) missing.push([goalEl, 'cuéntanos en pocas palabras qué te gustaría conseguir']);
  if (missing.length) {
    missing.forEach(([el]) => { el.classList.add('invalid'); el.setAttribute('aria-invalid', 'true'); });
    missing[0][0].focus();
    st.classList.add('err');
    st.textContent = '// ' + missing.map(m => m[1]).join(' y ');
    return;
  }
  st.classList.remove('err');
  st.textContent = '// abriendo WhatsApp…';
  openWhatsApp(buildMessage());
});
