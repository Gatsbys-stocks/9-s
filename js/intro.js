/* Introducción de marca de 9’s: Debug, el mapache, entra caminando, escupe la «s» y se convierte en el logo.
   Es la misma animación del agente de 9’s, reescrita sin librerías (la CSP solo permite scripts propios).
   Sale cada vez que se abre o se recarga la portada (ver js/boot.js). Se salta con «Saltar», tocando la pantalla o con Esc.
   Si algo falla, la CSS la oculta sola a los pocos segundos: nunca bloquea la web. */
(function () {
  const html = document.documentElement;
  const root = document.getElementById('intro');
  if (!root) return;
  if (!html.classList.contains('intro')) { root.remove(); return; }

  const NS = 'http://www.w3.org/2000/svg';
  const svg = root.querySelector('svg');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let finished = false, raf = 0, startAt = 0, data = null;

  /* Termina: funde la capa, la quita y avisa a la página (las animaciones de la portada empiezan entonces). */
  function finish(fast) {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(raf);
    // Al terminar sola, el logo vuela hasta su sitio en el menú; si se salta, la capa solo se funde.
    let fly = false;
    if (!fast && !reduced) { root.classList.add('intro--fly'); fly = flyToNav(); if (!fly) root.classList.remove('intro--fly'); }
    if (!fly) root.classList.add('intro--out');
    if (fast) root.classList.add('intro--fast');
    // La portada empieza a entrar mientras tanto.
    html.classList.add('intro-leaving');
    html.classList.remove('intro');
    document.dispatchEvent(new Event('intro:done'));
    setTimeout(() => { root.remove(); html.classList.remove('intro-leaving'); }, fast ? 260 : fly ? 780 : 560);
  }

  /* Mueve y encoge el dibujo para que el logo grande quede exactamente encima del logo del menú. */
  function flyToNav() {
    const nav = document.getElementById('navLogo');
    if (!nav || !parts) return false;
    const T = nav.getBoundingClientRect();
    if (!T.width || T.bottom < 0) return false;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const e of [parts.nine, parts.apos, parts.s, parts.dot]) {
      const r = e.getBoundingClientRect();
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
    }
    const S = svg.getBoundingClientRect();
    if (!(x1 > x0)) return false;
    const k = T.width / (x1 - x0);
    const tx = T.left - S.left - (x0 - S.left) * k;
    const ty = T.top - S.top - (y0 - S.top) * k;
    svg.getBoundingClientRect(); // fija el punto de partida antes de la transición
    svg.style.setProperty('transform', `translate(${tx}px, ${ty}px) scale(${k})`);
    return true;
  }
  root.addEventListener('click', () => finish(true));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') finish(true); });

  /* ───────── Medidas (lienzo de 640 × 360, igual que en el agente) ───────── */
  const LOGO_SCALE = 2.4, LOGO_X = 320 - 128 * LOGO_SCALE, LOGO_Y = 180 - 128 * LOGO_SCALE, LOGO_SHIFT = 64;
  const LOOP = { x: 76, y: 112 };
  const GROUND = 272, ANCHOR_X = 255, MOUTH = { x: 58, y: -112 };
  const END = reduced ? 1.5 : 5.4;

  /* ───────── Curvas de aceleración ───────── */
  const E = {
    none: t => t,
    p1o: t => 1 - (1 - t) ** 2,
    p1i: t => t * t,
    p1io: t => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
    p2o: t => 1 - (1 - t) ** 3,
    p2io: t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
    back: s => t => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,
  };
  /* Valor de una pista: lista de tramos [inicio, duración, desde, hasta, curva]. Antes del primero vale `base`. */
  function track(t, base, segs) {
    let v = base;
    for (const [s, d, a, b, ease] of segs) {
      if (t < s) break;
      const k = d <= 0 ? 1 : Math.min(1, (t - s) / d);
      v = a + (b - a) * (ease || E.p2o)(k);
    }
    return v;
  }
  /* Ida y vuelta (yoyo): de `a` a `b` y de nuevo a `a`. */
  const yoyo = (s, d, a, b, ease) => [[s, d, a, b, ease], [s + d, d, b, a, ease]];

  /* ───────── Guion: qué dibujo del mapache se ve en cada momento ───────── */
  const POSES = [];
  const cycle = [2, 3, 4, 3];
  for (let k = 0; k < 13; k++) POSES.push([0.1 * k, cycle[k % 4]]);
  POSES.push([1.25, 5], [1.4, 6], [1.55, 7], [1.8, 8], [1.95, 9], [2.1, 10], [2.4, 11], [2.55, 12], [2.65, 13], [2.9, 14], [3.2, 15], [3.35, 16]);
  const poseAt = t => { let n = 2; for (const [s, p] of POSES) { if (t >= s) n = p; else break; } return n; };

  const T = {
    coonOpacity: [[0, .3, 0, 1, E.none], [3.6, .45, 1, 0, E.p1i]],
    coonX: [[0, 1.25, -375, -30, E.none], [1.25, .35, -30, 0, E.p2o], [2.55, .1, 0, -6, E.p2o], [2.65, .3, -6, 0, E.p2o]],
    coonSX: [...yoyo(2.15, .25, 1, 1.02, E.p2io), ...yoyo(3.15, .2, 1, 1.04, E.p2io)],
    coonSY: [...yoyo(2.15, .25, 1, .97, E.p2io), ...yoyo(3.15, .2, 1, .96, E.p2io)],
    alert: [[1.57, .08, 0, 1, E.p2o], [1.85, .2, 1, 0, E.p2o]],
    reveal: [[3.5, .65, 0, 150, E.p2io]],
    apos: [[3.95, .35, 0, 1, E.back(2.4)]],
    dot: [[4.15, .4, 0, 1, E.back(3)]],
    ringO: [[4.2, .7, .8, 0, E.p2o]],
    ringS: [[4.2, .7, 1, 3.2, E.p2o]],
    shift: [[4.35, .6, LOGO_SHIFT, 0, E.p2io]],
    sparks: [[4.4, .15, 0, 1, E.p2o], [4.7, .3, 1, 0, E.p2o]],
    tag: [[4.75, .5, 0, 1, E.p2o]],
  };

  function el(name, attrs, parent) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* ───────── Dibujo (se monta cuando llegan los trazados de js/intro-data.js) ───────── */
  let parts;
  function build() {
    const { frames, paths } = data;
    const defs = el('defs', {}, svg);
    const clip = el('clipPath', { id: 'intro-reveal', clipPathUnits: 'userSpaceOnUse' }, defs);
    const reveal = el('circle', { cx: LOOP.x, cy: LOOP.y, r: 0 }, clip);

    const shiftG = el('g', {}, svg);
    const logo = el('g', { transform: `translate(${LOGO_X} ${LOGO_Y}) scale(${LOGO_SCALE})` }, shiftG);
    const nine = el('path', { d: paths.nine, class: 'intro__ink', 'fill-rule': 'evenodd' }, el('g', { 'clip-path': 'url(#intro-reveal)' }, logo));
    const apos = el('path', { d: paths.apostrophe, class: 'intro__ink', 'fill-rule': 'evenodd' }, logo);
    const s = el('path', { d: paths.s, class: 'intro__ink', 'fill-rule': 'evenodd' }, logo);
    const dot = el('path', { d: paths.dot, class: 'intro__green' }, logo);
    const ring = el('circle', { cx: 206, cy: 103.5, r: 5.2, class: 'intro__ring' }, logo);
    const sparks = el('g', { class: 'intro__sparks' }, logo);
    ['M 213 80 L 217 70', 'M 221 86 L 230 80', 'M 32 96 L 24 90', 'M 30 112 L 20 112'].forEach(d => el('path', { d }, sparks));

    const tag = el('text', { x: 320, y: 338, 'text-anchor': 'middle', class: 'intro__tag' }, svg);
    tag.textContent = 'diseño web · sistemas a medida';

    const ground = el('g', { transform: `translate(${ANCHOR_X} ${GROUND})` }, svg);
    const coon = el('g', {}, ground);
    el('ellipse', { cx: 0, cy: 2, rx: 74, ry: 5, class: 'intro__shadow' }, coon);
    const fr = frames.map((d, i) => el('path', { d, class: 'intro__ink', 'fill-rule': 'evenodd', opacity: i === 1 ? 1 : 0 }, coon));
    const alert = el('g', { class: 'intro__alert', opacity: 0 }, coon);
    el('path', { d: 'M 72 -192 L 79 -210' }, alert);
    el('path', { d: 'M 88 -184 L 106 -194' }, alert);

    // La «s» sale volando desde la boca del mapache (en coordenadas del logo) hasta su sitio.
    const b = s.getBBox();
    const c = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    const mouth = { x: (ANCHOR_X + MOUTH.x - (LOGO_X + LOGO_SHIFT)) / LOGO_SCALE, y: (GROUND + MOUTH.y - LOGO_Y) / LOGO_SCALE };
    const dx = mouth.x - c.x, dy = mouth.y - c.y;
    T.sX = [[2.6, 0, dx, dx], [2.6, .32, dx, dx * .4, E.p1o], [2.92, .24, dx * .4, 0, E.p1i]];
    T.sY = [[2.6, 0, dy, dy], [2.6, .32, dy, dy * .4 - 30, E.p1o], [2.92, .24, dy * .4 - 30, 4, E.p1i], [3.16, .18, 4, 0, E.back(2.2)]];
    T.sK = [[2.6, 0, .08, .08], [2.6, .32, .08, .82, E.p1o], [2.92, .24, .82, 1.04, E.p1i], [3.16, .18, 1.04, 1, E.back(2.2)]];
    T.sR = [[2.6, 0, -40, -40], [2.6, .32, -40, 14, E.p1o], [2.92, .24, 14, -3, E.p1i], [3.16, .18, -3, 0, E.back(2.2)]];
    T.sO = [[2.6, 0, 0, 1]];

    parts = { reveal, shiftG, nine, apos, s, c, dot, ring, sparks, tag, coon, fr, alert, pose: 2 };
  }

  const scaleAround = (x, y, k) => `translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`;
  const APOS_C = { x: 0, y: 0 }, DOT_C = { x: 206, y: 103.5 };

  function draw(t) {
    const p = parts;
    if (reduced) {
      // Sin movimiento: el logo completo, quieto, y fundido.
      p.reveal.setAttribute('r', 160);
      p.coon.setAttribute('opacity', 0);
      p.ring.setAttribute('opacity', 0);
      p.sparks.setAttribute('opacity', 0);
      return;
    }
    const pose = poseAt(t);
    if (pose !== p.pose) { p.fr[p.pose - 1].setAttribute('opacity', 0); p.fr[pose - 1].setAttribute('opacity', 1); p.pose = pose; }
    p.coon.setAttribute('opacity', track(t, 0, T.coonOpacity));
    p.coon.setAttribute('transform', `translate(${track(t, -375, T.coonX)} 0) scale(${track(t, 1, T.coonSX)} ${track(t, 1, T.coonSY)})`);
    p.alert.setAttribute('opacity', track(t, 0, T.alert));
    p.reveal.setAttribute('r', track(t, 0, T.reveal));
    p.shiftG.setAttribute('transform', `translate(${track(t, LOGO_SHIFT, T.shift)} 0)`);

    const so = track(t, 0, T.sO);
    p.s.setAttribute('opacity', so);
    if (so) {
      const { c } = p;
      p.s.setAttribute('transform', `translate(${track(t, 0, T.sX)} ${track(t, 0, T.sY)}) translate(${c.x} ${c.y}) rotate(${track(t, 0, T.sR)}) scale(${track(t, 1, T.sK)}) translate(${-c.x} ${-c.y})`);
    }
    const a = track(t, 0, T.apos), d = track(t, 0, T.dot);
    p.apos.setAttribute('opacity', Math.min(1, a));
    p.apos.setAttribute('transform', scaleAround(APOS_C.x, APOS_C.y, Math.max(0, a)));
    p.dot.setAttribute('opacity', Math.min(1, d));
    p.dot.setAttribute('transform', scaleAround(DOT_C.x, DOT_C.y, Math.max(0, d)));
    p.ring.setAttribute('opacity', t < 4.2 ? 0 : track(t, 0, T.ringO));
    p.ring.setAttribute('transform', scaleAround(DOT_C.x, DOT_C.y, track(t, 1, T.ringS)));
    p.sparks.setAttribute('opacity', track(t, 0, T.sparks));
    p.tag.setAttribute('opacity', track(t, 0, T.tag));
  }

  function frame(now) {
    if (finished) return;
    if (!startAt) startAt = now;
    const t = (now - startAt) / 1000;
    draw(Math.min(t, END));
    if (t >= END) finish(false);
    else raf = requestAnimationFrame(frame);
  }

  function start() {
    if (finished) return;
    data = window.NINES_INTRO;
    if (!data) return finish(true);
    try {
      build();
      // El apóstrofo crece desde su propio centro.
      const ab = parts.apos.getBBox();
      APOS_C.x = ab.x + ab.width / 2; APOS_C.y = ab.y + ab.height / 2;
      draw(0);
      root.classList.add('intro--ready');
      raf = requestAnimationFrame(frame);
    } catch (e) {
      finish(true);
    }
  }

  // Los trazados (≈45 kB comprimidos) se precargan desde el <head>; si aun así tardan demasiado, se entra directamente a la web.
  const slow = setTimeout(() => finish(true), 6000);
  const s = document.createElement('script');
  const pre = document.querySelector('link[rel="preload"][href^="js/intro-data.js"]');
  s.src = pre ? pre.getAttribute('href') : 'js/intro-data.js';   // misma URL (con ?v=) que la precarga
  s.onload = () => { clearTimeout(slow); start(); };
  s.onerror = () => { clearTimeout(slow); finish(true); };
  document.head.appendChild(s);

  // Modo de revisión: ?intro=T congela la animación en el segundo T (solo para comprobarla, no se enlaza en ningún sitio).
  const hold = new URLSearchParams(location.search).get('intro');
  if (hold && !isNaN(+hold)) {
    s.onload = () => { clearTimeout(slow); data = window.NINES_INTRO; build(); const ab = parts.apos.getBBox(); APOS_C.x = ab.x + ab.width / 2; APOS_C.y = ab.y + ab.height / 2; draw(+hold); root.classList.add('intro--ready'); };
  }
})();
