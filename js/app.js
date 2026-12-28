/* 9's — interactions */

// ⚠️ Datos de contacto: edítalos aquí
const CONTACT = {
  whatsapp: '34662925875',   // número que recibe los mensajes (código de país + número, sin + ni espacios)
  email: '',                 // opcional: si lo pones, aparece en el pie de página
  legal: [                   // opcional: enlaces legales del pie, p. ej. { label: 'Aviso legal', href: 'aviso-legal/' }
  ],
};

// Servicios del formulario: el valor del <select> → cómo se nombra en el mensaje de WhatsApp
// (planes y precios: guía interna de 9's, v1.1)
const SERVICES = {
  informativa: 'la web informativa (140 € + IVA)',
  whatsapp: 'la web con WhatsApp (180 € + IVA)',
  profesional: 'la web profesional (220 € + IVA y 24 €/mes de mantenimiento)',
  personalizada: 'la web personalizada (260 € + IVA y 24 €/mes de mantenimiento)',
  medida: 'una web o un sistema a medida (desde 350 € + IVA y 38 €/mes de mantenimiento)',
  otro: 'un encargo suelto (reservas, TPV, cobros, gestión de clientes o catálogo)',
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

/* ---------- scroll: nav, barra de progreso, WhatsApp flotante, palabra gigante y pasos ---------- */
const navEl = $('.nav'), bar = $('#progressBar'), waBtn = $('#waBtn'), giant = $('#giantWord'), steps = $('#steps');
let ticking = false;
function onScroll() {
  ticking = false;
  navEl.classList.toggle('scrolled', scrollY > 24);
  waBtn.classList.toggle('show', scrollY > 500);
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
  if (reduceMotion) return;
  // «Precios» gigante: se desliza en horizontal al pasar por la sección
  const pr = giant.parentElement.getBoundingClientRect();
  if (pr.bottom > 0 && pr.top < innerHeight) {
    const k = (innerHeight - pr.top) / (innerHeight + pr.height); // 0 → 1
    giant.style.transform = `translateX(${(0.5 - k) * 18}%)`;
  }
  // línea de progreso de «Cómo trabajamos»
  const sr = steps.getBoundingClientRect();
  steps.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * .85 - sr.top) / (sr.height + innerHeight * .3))).toFixed(3));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
if (reduceMotion) steps.style.setProperty('--p', 1);

/* ---------- reveal on scroll ---------- */
// Si está la introducción del mapache (js/intro.js), la portada se anima cuando termina.
function startReveals() {
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .05, rootMargin: '0px 0px -40px 0px' });
    $$('.rv').forEach(el => io.observe(el));
  } else $$('.rv').forEach(el => el.classList.add('in'));
}
if (document.documentElement.classList.contains('intro')) {
  document.addEventListener('intro:done', startReveals, { once: true });
  // por si la intro no llegara a cargarse: se quita sola y la web queda usable igualmente
  setTimeout(() => { if (document.documentElement.classList.contains('intro')) { document.documentElement.classList.remove('intro'); document.getElementById('intro')?.remove(); startReveals(); } }, 9500);
} else startReveals();
// si alguien llega con el teclado a algo aún oculto, se muestra
document.addEventListener('focusin', e => { const r = e.target.closest?.('.rv'); if (r) r.classList.add('in'); });

/* ---------- cursor shine on glass cards ---------- */
if (matchMedia('(hover:hover)').matches) {
  addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.plan, .tile, .idea, .step, .work');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
}

/* ---------- terminal (bento), bocadillo y giro de cabeza de Debug ---------- */
const typedLines = [
  '<span class="c">// 9’s · webs y sistemas a medida</span>',
  '<span class="k">import</span> { <span class="f">Debug</span> } <span class="k">from</span> <span class="s">"./mapache"</span>;',
  '',
  '<span class="k">const</span> web = <span class="k">await</span> <span class="f">Debug</span>.<span class="f">construir</span>({',
  '  negocio: <span class="s">"el tuyo"</span>,',
  '  plan: <span class="s">"con WhatsApp"</span>,',
  '  citas: <span class="s">"whatsapp"</span>,',
  '  movil: <span class="k">true</span>,',
  '  plantillas: <span class="k">false</span>,',
  '  cafe: <span class="k">Infinity</span>,',
  '});',
  '',
  '<span class="k">await</span> web.<span class="f">revisarContigo</span>();',
  '<span class="k">await</span> web.<span class="f">publicar</span>(<span class="s">"tudominio.es"</span>);',
  '',
  '<span class="c">$ npm run deploy</span>',
  '<span class="ok">✓</span> diseño aprobado',
  '<span class="ok">✓</span> rápida en móvil',
  '<span class="ok">✓</span> publicada · 200 OK',
];
(function typeCode() {
  const out = $('#typed'), full = typedLines.join('\n');
  if (reduceMotion || !('IntersectionObserver' in window)) { out.innerHTML = full; return; } // texto fijo, propio (no viene del usuario)
  let i = 0;
  const tick = () => {
    if (i >= full.length) return;
    if (full[i] === '<') i = full.indexOf('>', i);
    i++;
    const part = full.slice(0, i);
    const opens = (part.match(/<span/g) || []).length, closes = (part.match(/<\/span>/g) || []).length;
    out.innerHTML = part + '</span>'.repeat(Math.max(0, opens - closes));
    setTimeout(tick, full[i - 1] === '\n' ? 140 : 16 + Math.random() * 22);
  };
  // empieza a escribir cuando el terminal entra en pantalla
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); setTimeout(tick, 300); } }, { threshold: .4 });
  io.observe(out);
})();

/* ---------- precios: el número cuenta hasta su valor al aparecer ---------- */
if (!reduceMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, t0 = performance.now(), dur = 1100;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('.num[data-count]').forEach(n => io.observe(n));
}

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

/* ---------- nav: marca la sección en pantalla ---------- */
if ('IntersectionObserver' in window) {
  const links = new Map($$('.nav__links a[href^="#"]').map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => entries.forEach(en => {
    const a = links.get(en.target.id); if (!a) return;
    if (en.isIntersecting) { links.forEach(l => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const sec = document.getElementById(id); if (sec) spy.observe(sec); });
}
