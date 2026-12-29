// onigiri.ai landing page: the lantern hero, the three goes you can play and the small touches. No libraries.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;

  /* ---------- Top bar ---------- */
  const top = document.querySelector('.top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Hero: Thistle carries the lantern through the fog ----------
     Performance: Thistle, the light beam and the glow move by transform only (each on its own layer, so no repaint and no
     style recalculation). The fog is one soft picture stamped a few times on a half size canvas, with a hole cut where the
     lantern is, and the sparks are one glow drawn once and stamped (no shadow blur). */
  const hero = document.querySelector('.hero');
  const scene = hero.querySelector('.scene');
  const beam = scene.querySelector('.beam');
  const beamImg = beam.querySelector('img');
  const glow = scene.querySelector('.glow');
  const thistle = hero.querySelector('.thistle');
  const thistleImg = thistle.querySelector('img');
  const canvas = scene.querySelector('canvas');
  const hint = hero.querySelector('.hero-hint');
  const ctx = canvas.getContext('2d');
  // Where the lantern hangs inside the sprite, as a share of its box.
  const LANTERN = { x: 0.823, y: 0.604 };
  const MAX_SPARKS = 60;
  let W = 0, H = 0, R = 300, S = 150;
  const target = { x: 0, y: 0 }, pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 };
  let lastMove = -1e9, visible = true, running = false;
  const t0 = performance.now();
  const HALF = 0.5; // the fog is soft, so half the pixels are plenty
  const fog = new Image();
  fog.src = 'images/game/fog.webp';
  fog.onload = () => wake();
  // Each bank of fog: where it is, how wide it is (both as shares of the hero), how fast it goes and how thick it is.
  const banks = [[-0.2, 0.1, 0.62, 0.011, 0.55], [0.18, 0.5, 0.75, 0.007, 0.5], [0.5, 0.02, 0.6, 0.014, 0.4], [0.62, 0.55, 0.8, 0.009, 0.6], [0.95, 0.28, 0.66, 0.012, 0.55], [-0.5, 0.62, 0.7, 0.013, 0.6]]
    .map(([x, y, w, v, a]) => ({ x, y, w, v, a }));
  let clock = 0;
  const sparks = [];
  if (coarse) hero.classList.add('touch');

  // The spark: drawn once, stamped many times.
  const spark = document.createElement('canvas');
  spark.width = spark.height = 32;
  {
    const g = spark.getContext('2d');
    const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grd.addColorStop(0, 'rgba(255, 246, 220, 1)');
    grd.addColorStop(0.25, 'rgba(255, 210, 140, 0.9)');
    grd.addColorStop(0.6, 'rgba(255, 150, 60, 0.25)');
    grd.addColorStop(1, 'rgba(255, 140, 50, 0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 32, 32);
  }

  const size = () => {
    const r = hero.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    canvas.width = Math.round(W * HALF); canvas.height = Math.round(H * HALF);
    R = W < 800 ? 220 : 320;
    S = thistle.offsetWidth || 210;
    beam.style.width = beam.style.height = `${R * 2}px`;
    glow.style.width = glow.style.height = `${R * 2.2}px`;
    // The lit copy is the whole scene's size, slid against the beam so the two always line up.
    beamImg.style.width = `${W}px`;
    beamImg.style.height = `${H}px`;
    // Stamp the spark once, invisibly, so its texture is ready before the first click.
    ctx.globalAlpha = 0; ctx.drawImage(spark, 0, 0); ctx.globalAlpha = 1;
    if (!pos.x) { pos.x = target.x = W * (W < 800 ? 0.68 : W < 1100 ? 0.7 : 0.66); pos.y = target.y = H * (W < 800 ? 0.79 : 0.72); }
  };

  const lantern = () => ({ x: pos.x + S * (LANTERN.x - 0.5), y: pos.y + S * (LANTERN.y - 0.5) });

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    target.x = e.clientX - r.left; target.y = e.clientY - r.top;
    lastMove = performance.now();
    if (hint && !hint.classList.contains('gone')) setTimeout(() => hint.classList.add('gone'), 1600);
    wake();
  });

  // Thistle is the pointer here, so a click anywhere in the hero (but on a link or a button) makes Thistle hop and the
  // lantern spark.
  const hop = () => {
    if (!reduce) {
      thistleImg.animate([
        { transform: 'none' },
        { transform: 'translateY(-26px) scale(1.08, 0.94)', offset: 0.3 },
        { transform: 'translateY(0) scale(0.96, 1.05)', offset: 0.6 },
        { transform: 'none' },
      ], { duration: 650, easing: 'cubic-bezier(0.2, 0.7, 0, 1)' });
    }
    const l = lantern();
    const n = Math.min(18, MAX_SPARKS - sparks.length);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4;
      sparks.push({ x: l.x, y: l.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2.5, life: 1, r: 10 + Math.random() * 12 });
    }
    wake();
  };
  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    if (e.pointerType !== 'mouse') {
      const r = hero.getBoundingClientRect();
      target.x = e.clientX - r.left; target.y = e.clientY - r.top; lastMove = performance.now();
    }
    e.preventDefault(); // no text selection, no drag
    hop();
  });
  thistle.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hop(); } });

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); }).observe(hero);
  document.addEventListener('visibilitychange', wake);

  const place = (now) => {
    // Idle or touch: Thistle walks slowly around the harbour alone.
    if (now - lastMove > (coarse ? 2500 : 5000)) {
      const k = (now - t0) / 1000;
      const cx = W < 800 ? 0.62 : 0.74, cy = W < 800 ? 0.79 : 0.72;
      target.x = W * (cx - Math.cos(k * 0.31) * (W < 800 ? 0.18 : 0.08));
      target.y = H * (cy + Math.sin(k * 0.53) * 0.03);
    }
    vel.x = vel.x * 0.72 + (target.x - pos.x) * 0.06;
    vel.y = vel.y * 0.72 + (target.y - pos.y) * 0.06;
    pos.x += vel.x; pos.y += vel.y;
    const tilt = Math.max(-9, Math.min(9, vel.x * 0.5));
    thistle.style.transform = `translate3d(${(pos.x - S / 2).toFixed(1)}px, ${(pos.y - S / 2).toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
    const l = lantern();
    const bx = l.x - R, by = l.y - R;
    beam.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
    beamImg.style.transform = `translate3d(${(-bx).toFixed(1)}px, ${(-by).toFixed(1)}px, 0)`;
    glow.style.transform = `translate3d(${(l.x - R * 1.1).toFixed(1)}px, ${(l.y - R * 1.1).toFixed(1)}px, 0)`;
    glow.style.opacity = (0.9 + Math.sin(now / 90) * 0.06 + Math.sin(now / 37) * 0.04).toFixed(3);
    return l;
  };

  const draw = (l, now) => {
    const w = canvas.width, h = canvas.height;
    const dt = Math.min(0.05, clock ? (now - clock) / 1000 : 0);
    clock = now;
    ctx.clearRect(0, 0, w, h);
    if (fog.complete && fog.naturalWidth) {
      for (const b of banks) {
        if (!reduce) { b.x += b.v * dt; if (b.x > 1.05) b.x = -b.w - 0.05; }
        const bw = Math.max(b.w * w, 260), bh = bw * fog.naturalHeight / fog.naturalWidth;
        ctx.globalAlpha = b.a;
        ctx.drawImage(fog, b.x * w, b.y * h, bw, bh);
      }
      ctx.globalAlpha = 1;
      // The light keeps the fog away
      const x = l.x * HALF, y = l.y * HALF, r = R * HALF * 1.05;
      const hole = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
      hole.addColorStop(0, 'rgba(0, 0, 0, 1)');
      hole.addColorStop(0.55, 'rgba(0, 0, 0, 0.75)');
      hole.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = hole;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (sparks.length) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.07; p.vx *= 0.97; p.vy *= 0.985; p.life -= 0.022;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        const s = p.r * (0.4 + p.life * 0.6) * HALF;
        ctx.globalAlpha = p.life;
        ctx.drawImage(spark, p.x * HALF - s / 2, p.y * HALF - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  const frame = (now) => {
    if (!visible || document.hidden) { running = false; return; }
    draw(place(now), now);
    requestAnimationFrame(frame);
  };
  // One loop at most, and none while the hero is off screen or the tab is hidden.
  function wake() {
    if (reduce) { const now = performance.now(); draw(place(now), now); return; }
    if (running || !visible || document.hidden) return;
    running = true;
    requestAnimationFrame(frame);
  }

  addEventListener('resize', () => { size(); wake(); });
  size();
  wake();

  /* ---------- Three goes at one idea: each is a page of its own, loaded when its turn comes ---------- */
  const stage = document.querySelector('.stage');
  const screen = stage.querySelector('.screen');
  const sliders = stage.querySelector('.sliders');
  const caption = document.querySelector('.caption');
  const rounds = [...document.querySelectorAll('.round')];
  // The finished game needs a screen of its own on a phone.
  const small = () => coarse && innerWidth < 960;
  let frameEl = null, inView = false, wanted = false;
  const post = (m) => frameEl && frameEl.contentWindow.postMessage(m, '*');
  const focusIt = () => { if (frameEl) { frameEl.focus(); post({ type: 'focus' }); } };

  const load = (round, pressed) => {
    const painted = round === rounds[2];
    stage.classList.toggle('painted', painted);
    stage.setAttribute('aria-labelledby', round.id);
    rounds.forEach((r) => { r.setAttribute('aria-selected', String(r === round)); r.tabIndex = r === round ? 0 : -1; });
    // On a small screen the words of the go on show stand under the three buttons.
    caption.replaceChildren(...[...round.querySelectorAll('.said, .cost')].map((x) => x.cloneNode(true)));
    sliders.replaceChildren();
    frameEl = null;
    if (painted && small()) {
      const a = Object.assign(document.createElement('a'), { className: 'open', href: round.dataset.src });
      a.innerHTML = '<img src="images/game/play-1.webp" alt=""><span class="btn btn-warm">Play the game</span>';
      screen.replaceChildren(a);
      return;
    }
    // Whoever asks for less motion presses first: nothing plays by itself.
    if (reduce && !pressed) {
      const d = Object.assign(document.createElement('div'), { className: 'open' });
      d.innerHTML = `<img src="${painted ? 'images/game/play-1.webp' : 'images/game/first-go.webp'}" alt=""><button class="btn btn-warm" type="button">Play</button>`;
      d.querySelector('button').addEventListener('click', () => load(round, true));
      screen.replaceChildren(d);
      return;
    }
    const f = Object.assign(document.createElement('iframe'), { src: round.dataset.src, title: round.dataset.title, allow: 'autoplay; fullscreen; gamepad' });
    f.addEventListener('load', () => { f.classList.add('on'); if (pressed) focusIt(); });
    frameEl = f;
    screen.replaceChildren(f);
  };
  rounds.forEach((r, i) => {
    r.addEventListener('click', () => { wanted = true; load(r, true); });
    r.addEventListener('keydown', (e) => {
      const to = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!to) return;
      e.preventDefault();
      const next = rounds[(i + to + rounds.length) % rounds.length];
      load(next, false); next.focus();
    });
  });
  // The first go starts by itself as it comes into view, quietly, played by its own demo until somebody takes over.
  new IntersectionObserver(([en]) => {
    inView = en.isIntersecting;
    if (inView && !wanted) { wanted = true; load(rounds[0], false); return; }
    post({ type: inView ? 'resume' : 'pause' });
    if (!inView && frameEl) {
      try {
        const d = frameEl.contentDocument;
        if (d.querySelector('#night-view:not([hidden])') && d.querySelector('#menus[hidden]')) d.querySelector('#pause').click();
      } catch { /* the page may not look inside: the game pauses by itself when it is left */ }
    }
  }, { threshold: 0.15 }).observe(screen);
  addEventListener('message', (e) => {
    if (!frameEl || e.source !== frameEl.contentWindow || !e.data) return;
    if (e.data.type === 'started') { post({ type: 'mute', on: false }); return; }
    if (e.data.type !== 'ready') return;
    post({ type: 'mute', on: true });
    const { about, values } = e.data;
    sliders.replaceChildren(...Object.entries(about.sliders || {}).map(([key, o]) => {
      const row = document.createElement('label');
      const out = document.createElement('output');
      const input = Object.assign(document.createElement('input'), { type: 'range', min: o.min, max: o.max, step: o.step || 0.01, value: values[key] });
      const show = () => { out.textContent = `${+(+input.value).toFixed(2)}${o.unit ? ` ${o.unit}` : ''}`; };
      input.addEventListener('input', () => { show(); post({ type: 'set', key, value: +input.value }); });
      input.addEventListener('change', focusIt);
      show();
      row.append(o.label, out, input);
      return row;
    }));
  });

  /* ---------- Boxes to paint ---------- */
  document.querySelectorAll('.wipe').forEach((wipe) => {
    const pane = wipe.querySelector('.pane');
    const input = wipe.querySelector('input');
    let touched = false;
    const show = (v) => { wipe.style.setProperty('--at', `${v}%`); input.value = v; };
    const follow = (e) => { const r = pane.getBoundingClientRect(); show(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))); };
    pane.addEventListener('pointerdown', (e) => { touched = true; pane.setPointerCapture(e.pointerId); pane.classList.add('held'); follow(e); });
    pane.addEventListener('pointermove', (e) => { if (pane.classList.contains('held')) follow(e); });
    for (const t of ['pointerup', 'pointercancel']) pane.addEventListener(t, () => pane.classList.remove('held'));
    input.addEventListener('input', () => { touched = true; show(+input.value); });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // the first time it is seen the paint goes over the boxes once by itself
    show(92);
    const seen = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      seen.disconnect();
      const from = performance.now() + 500;
      const step = (now) => {
        if (touched) return;
        const t = Math.max(0, Math.min(1, (now - from) / 2200));
        show(92 - 47 * (1 - (1 - t) ** 3));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.45 });
    seen.observe(pane);
  });

  /* ---------- Scroll reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* ---------- Download: point at the visitor's own system ---------- */
  const ua = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent;
  const os = /mac/i.test(ua) ? 'macos' : /win/i.test(ua) ? 'windows' : /linux|x11/i.test(ua) && !/android/i.test(navigator.userAgent) ? 'linux' : '';
  const mine = os && document.querySelector(`.get .btn[data-os="${os}"]`);
  if (mine) mine.classList.add('yours');
})();
