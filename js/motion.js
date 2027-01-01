/* 9's — animaciones de la web (referencias de Pinterest):
   1. Palabra que cambia dentro del recuadro de la portada, con un cursor «9’s» como si la editáramos en directo.
   2. Títulos de sección que suben línea a línea desde detrás de una máscara.
   3. Muro infinito e inclinado con las capturas reales de los trabajos.
   Con «reducir movimiento» no se anima nada: todo queda quieto y legible. */
(function () {
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const afterIntro = fn => (html.classList.contains('intro') ? document.addEventListener('intro:done', fn, { once: true }) : fn());

  /* ───────── 1 · Palabra que cambia en la portada ───────── */
  const WORDS = ['a medida', 'con reservas', 'con WhatsApp', 'con tienda online', 'con pagos', 'con tu panel'];
  const boxed = $('.hero__title .boxed');
  if (boxed) {
    // El título sigue diciendo «a medida» para buscadores y lectores de pantalla; lo que cambia es solo visual.
    boxed.textContent = '';
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = WORDS[0];
    const stage = document.createElement('span'); stage.className = 'boxed__stage'; stage.setAttribute('aria-hidden', 'true');
    const word = w => { const s = document.createElement('span'); s.className = 'boxed__w'; s.textContent = w; return s; };
    let cur = word(WORDS[0]); stage.appendChild(cur);
    const cursor = document.createElement('span'); cursor.className = 'cursor9'; cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<svg viewBox="0 0 16 20" width="16" height="20"><path d="M1 1 L1 16 L5 12.4 L8 19 L10.6 17.8 L7.7 11.4 L13 11.4 Z"/></svg><b></b>';
    boxed.append(sr, stage, cursor);

    if (!reduce) {
      let i = 0, timer = 0, visible = true;
      // El ancho del recuadro acompaña a la palabra: se mide con una copia invisible.
      const measure = w => { const m = word(w); m.classList.add('boxed__measure'); stage.appendChild(m); const x = m.getBoundingClientRect().width; m.remove(); return x; };
      const fit = w => stage.style.setProperty('width', measure(w) + 'px');
      const next = () => {
        i = (i + 1) % WORDS.length;
        const nw = word(WORDS[i]); nw.classList.add('boxed__w--in');
        stage.appendChild(nw);
        fit(WORDS[i]);
        cur.classList.add('boxed__w--out');
        const old = cur; cur = nw;
        requestAnimationFrame(() => requestAnimationFrame(() => nw.classList.remove('boxed__w--in')));
        setTimeout(() => old.remove(), 700);
        boxed.classList.remove('boxed--tap'); void boxed.offsetWidth; boxed.classList.add('boxed--tap');
      };
      const loop = () => { clearTimeout(timer); timer = setTimeout(() => { if (visible && !document.hidden) next(); loop(); }, 2600); };
      afterIntro(() => setTimeout(() => { fit(WORDS[0]); boxed.classList.add('boxed--live'); loop(); }, 1400));
      if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(boxed);
      addEventListener('resize', () => fit(WORDS[i]), { passive: true });
    }
  }

  /* ───────── 2 · Títulos que suben línea a línea ───────── */
  // Cada tramo entre <br> pasa a ser una línea con máscara; el .rv del encabezado dispara la subida (clase .in).
  $$('.sec__head h2').forEach(h2 => {
    const lines = [[]];
    [...h2.childNodes].forEach(n => (n.nodeName === 'BR' ? lines.push([]) : lines[lines.length - 1].push(n)));
    h2.textContent = '';
    lines.forEach((nodes, k) => {
      const ln = document.createElement('span'); ln.className = 'ln';
      const inner = document.createElement('span'); inner.className = 'ln__i';
      inner.style.setProperty('--li', k);
      nodes.forEach(n => inner.appendChild(n));
      ln.appendChild(inner); h2.appendChild(ln);
    });
    h2.classList.add('lines');
  });

  /* ───────── 3 · Muro infinito con las capturas de los trabajos ───────── */
  const works = $('.works');
  if (works) {
    const shots = $$('.work img', works).map(img => ({ src: img.getAttribute('src'), wide: +img.getAttribute('width') > +img.getAttribute('height') }));
    if (shots.length) {
      const wall = document.createElement('div'); wall.className = 'wall'; wall.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('div'); inner.className = 'wall__in';
      const row = (list, rev) => {
        const r = document.createElement('div'); r.className = 'wall__row' + (rev ? ' wall__row--rev' : '');
        const track = document.createElement('div'); track.className = 'wall__track';
        // dos copias seguidas: al llegar a la mitad, el bucle vuelve al principio sin que se note
        for (let c = 0; c < 2; c++) list.forEach(s => {
          const card = document.createElement('span'); card.className = 'wall__card' + (s.wide ? ' wall__card--wide' : '');
          const im = document.createElement('img'); im.src = s.src; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
          card.appendChild(im); track.appendChild(card);
        });
        r.appendChild(track); return r;
      };
      const a = shots.concat(shots), b = shots.slice().reverse().concat(shots.slice().reverse());
      // la segunda fila empieza desplazada para que no coincidan las mismas webs una encima de otra
      b.push(b.shift(), b.shift());
      inner.append(row(a, false), row(b, true));
      wall.appendChild(inner);
      works.parentNode.insertBefore(wall, works);
      if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => wall.classList.toggle('wall--on', en.isIntersecting), { rootMargin: '100px' }).observe(wall);
      else wall.classList.add('wall--on');
    }
  }

  /* ───────── 4 · Debug animado: parpadea y mira ───────── */
  // La cola, la oreja y la respiración van por CSS; aquí los ojos: siguen el ratón (o miran alrededor en el móvil) y parpadean a ratos.
  const deb = $('#heroRaccoon.deb');
  if (deb && !reduce) {
    const set = (x, y) => { deb.style.setProperty('--px', x.toFixed(3)); deb.style.setProperty('--py', y.toFixed(3)); };
    const blink = () => { deb.classList.add('deb--blink'); setTimeout(() => deb.classList.remove('deb--blink'), 130); };
    const blinkLoop = () => setTimeout(() => {
      if (!document.hidden) { blink(); if (Math.random() < .25) setTimeout(blink, 260); }   // a veces, doble parpadeo
      blinkLoop();
    }, 2200 + Math.random() * 3800);
    afterIntro(blinkLoop);

    if (matchMedia('(pointer: fine)').matches) {
      let raf = 0, ex = 0, ey = 0;
      addEventListener('pointermove', e => {
        ex = e.clientX; ey = e.clientY;
        if (!raf) raf = requestAnimationFrame(() => {
          raf = 0;
          const r = deb.getBoundingClientRect(), cx = r.left + r.width * .62, cy = r.top + r.height * .3;
          const dx = (ex - cx) / (innerWidth * .4), dy = (ey - cy) / (innerHeight * .5);
          set(Math.max(-1, Math.min(1, dx)), Math.max(0, Math.min(1, dy)));
        });
      }, { passive: true });
      document.addEventListener('pointerleave', () => set(0, 0));
    } else {
      // en el móvil mira a un lado y a otro, y de vez en cuando hacia abajo (al botón)
      const looks = [[0, 0], [-1, .2], [1, .1], [0, 1], [.6, 0], [-.5, .6]];
      const wander = () => setTimeout(() => { if (!document.hidden) { const l = looks[Math.floor(Math.random() * looks.length)]; set(l[0], l[1]); } wander(); }, 1800 + Math.random() * 2600);
      afterIntro(wander);
    }
    // al pulsar sobre Debug, parpadea y mueve la oreja
    deb.addEventListener('pointerdown', () => { blink(); const o = $('.deb__oreja', deb); o.style.setProperty('animation', 'none'); void o.offsetWidth; o.style.setProperty('animation', 'deb-ear 1.6s ease-in-out -1.35s'); setTimeout(() => o.style.removeProperty('animation'), 320); });
  }
})();
