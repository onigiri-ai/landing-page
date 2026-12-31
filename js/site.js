// onigiri.ai landing page: the lantern hero, the four goes you can play and the small touches. No libraries.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;

  /* ---------- Top bar ---------- */
  const top = document.querySelector('.top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Hero: the game itself, as a living picture ----------
     A still of the scene stands first, so there is something to see at once. The game loads behind it (play/?postcard) and melts in when
     its first picture stands. "Have a go" turns that same picture into the game. The two talk by messages: the game says ready, started
     and left, the page says play, postcard, pause and resume. */
  const hero = document.querySelector('.hero');
  const living = hero.querySelector('.living');
  const go = hero.querySelector('.go');
  const hint = hero.querySelector('.hero-hint');
  const root = document.documentElement;
  let game = null, ready = false, asked = false, seen = true;
  const tell = (type) => game && game.contentWindow.postMessage({ type }, location.origin);
  const open = () => {
    if (game) return;
    game = Object.assign(document.createElement('iframe'), { src: 'play/index.html?postcard', title: 'Thistle and the Fog', allow: 'autoplay; fullscreen; gamepad' });
    game.tabIndex = -1;
    living.append(game);
  };
  const play = () => {
    asked = false;
    go.classList.remove('waits');
    scrollTo({ top: 0, behavior: 'instant' });
    root.classList.add('playing');
    game.tabIndex = 0;
    tell('play');
    game.focus();
  };
  const leave = () => {
    root.classList.remove('playing');
    game.tabIndex = -1;
    // the button is hidden until the words have begun to come back, and a hidden one takes no focus
    if (document.activeElement === game) requestAnimationFrame(() => requestAnimationFrame(() => go.focus({ preventScroll: true })));
  };
  addEventListener('message', (e) => {
    if (!game || e.source !== game.contentWindow || e.origin !== location.origin || !e.data) return;
    if (e.data.type === 'ready' && !ready) {
      ready = true;
      living.classList.add('on');
      if (asked) play(); else if (!seen) tell('pause');
    }
    if (e.data.type === 'left') leave();
  });
  // Without a script, or when the game can't start here, the button is a plain link to the game's own page.
  go.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (ready) { play(); return; }
    if (asked) { location.href = go.href; return; }
    asked = true;
    go.classList.add('waits');
    open();
  });
  hero.addEventListener('pointermove', () => { if (ready && hint) hint.classList.add('gone'); }, { passive: true });
  new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (ready) tell(seen ? 'resume' : 'pause'); }, { threshold: 0.05 }).observe(hero);
  // Whoever asks for less motion, or for less data, keeps the still picture until the button is pressed.
  if (!reduce && !(navigator.connection && navigator.connection.saveData)) {
    const soon = () => (window.requestIdleCallback ? requestIdleCallback(open, { timeout: 1500 }) : setTimeout(open, 200));
    if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
  }

  /* ---------- Four goes at one idea: each is a page of its own, loaded when its turn comes ---------- */
  const stage = document.querySelector('.stage');
  const screen = stage.querySelector('.screen');
  const sliders = stage.querySelector('.sliders');
  const caption = document.querySelector('.caption');
  const rounds = [...document.querySelectorAll('.round')];
  // A painted game needs a screen of its own on a phone.
  const small = () => coarse && innerWidth < 960;
  let frameEl = null, inView = false, wanted = false;
  const post = (m) => frameEl && frameEl.contentWindow.postMessage(m, '*');
  const focusIt = () => { if (frameEl) { frameEl.focus(); post({ type: 'focus' }); } };

  const shut = (round) => {
    const d = Object.assign(document.createElement('div'), { className: 'open' });
    d.innerHTML = `<img src="${round.dataset.cover || 'images/game/first-go.webp'}" alt=""><button class="btn btn-warm" type="button">Play</button>`;
    d.querySelector('button').addEventListener('click', () => load(round, true));
    frameEl = null;
    screen.replaceChildren(d);
  };

  const load = (round, pressed) => {
    const cover = round.dataset.cover;
    const painted = !!cover;
    stage.classList.toggle('painted', painted);
    stage.setAttribute('aria-labelledby', round.id);
    rounds.forEach((r) => { r.setAttribute('aria-selected', String(r === round)); r.tabIndex = r === round ? 0 : -1; });
    // On a small screen the words of the go on show stand under the buttons.
    caption.replaceChildren(...[...round.querySelectorAll('.said')].map((x) => x.cloneNode(true)));
    sliders.replaceChildren();
    frameEl = null;
    if (painted && small()) {
      const a = Object.assign(document.createElement('a'), { className: 'open', href: round.dataset.src });
      a.innerHTML = `<img src="${cover}" alt=""><span class="btn btn-warm">Play</span>`;
      screen.replaceChildren(a);
      return;
    }
    // Whoever asks for less motion presses first: nothing plays by itself.
    if (reduce && !pressed) { shut(round); return; }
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
    // The painted night has no pause of its own: scrolled away it closes, and Play opens it again.
    const shown = rounds.find((r) => r.getAttribute('aria-selected') === 'true');
    if (!inView && frameEl && shown && 'closes' in shown.dataset) { shut(shown); return; }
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
