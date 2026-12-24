// A sketch of "Thistle and the Fog", as Onigiri Studio made it. Only the lines around it were added so it runs on this page.
globalThis.__page = {"id":"lantern","mode":"play","screen":{"w":18,"h":10},"seed":7,"values":{"wake":1.5,"glow":3.5,"wick":0.75,"fogSpeed":0.65},"view":"three-quarter","palette":{"back":"#d9e6f4","ground":"#a2adb3","ink":"#232a30","paper":"#f7fbff","player":"#a88f4e","friend":"#4b9779","danger":"#b35759","goal":"#c0bb76","accent":"#4f7eae","muted":"#9299a1"}};
globalThis.__make = function (Math, kit, emit, screen, $g, window, self, globalThis, document, location, parent, top, opener, frames, history, navigator, postMessage, open, fetch, XMLHttpRequest, WebSocket, EventSource, Worker, SharedWorker, RTCPeerConnection, localStorage, sessionStorage, indexedDB, caches, alert, prompt, confirm) {
"use strict"; return (() => {
// Play: Light five lamps before the fog reaches them and duck round houses to lose the cats.
// Place: Five lamps zigzag across 16 blocks, with four houses leaving gaps above and below.
 const sketch = {
  title: 'A Quiet Lantern', view: 'top-down', play: 'keys', key: 'shutter',
  tryThis: 'Light the first lamp, then use the house corners to break sight of the cats.',
  controls: [['Arrows', 'Walk'], ['Space', 'Open or shut the lantern', 'a']],
  sliders: {
    wake: { label: 'Time before a cat wakes', min: 0.5, max: 3.5, value: 1.5, step: 0.1, unit: 's' },
    glow: { label: 'Lantern reach', min: 2, max: 6.5, value: 3.5, step: 0.25, unit: 'blocks' },
    wick: { label: 'Time to light a lamp', min: 0.25, max: 1.75, value: 0.75, step: 0.05, unit: 's' },
    fogSpeed: { label: 'Fog speed', min: 0.35, max: 1.4, value: 0.65, step: 0.05, unit: '' },
  },
  ways: { Drowsy: { wake: 3, glow: 2.5, wick: 0.45 }, Twitchy: { wake: 0.65, glow: 5.5, wick: 1.05 } },
  rules: [
    ['P-05', 'Carry a lantern through the dark lanes and light the street lamps one by one before the fog rolling in from the left swallows them.'],
    ['P-07', 'If you leave the lantern lit near a town cat for {wake} seconds, it wakes up and runs at the light.'],
    ['P-08', 'Shut the lantern to sneak past the town cats.'],
    'You can hide from the cats round a house corner even with the lantern lit.',
  ],
};
 function create() {
  const lamps = [[-6, -2], [-3, 2], [0, -2], [3, 2], [6, -2]].map(([x, y]) => ({ x, y }));
  const houses = lamps.slice(0, -1).map(({ x, y }) => ({ x: x + 1.5, y: y * 1.05, w: 0.85, h: 4.8 }));
  const cats = lamps.map(({ x, y }, i) => ({
    x, y: y * 0.35, r: 0.42, angle: 0, stir: 0, awake: false, id: 'cat' + i,
  }));
  return { lamps, houses, cats, fog: -10, hero: { x: -8, y: -3, r: 0.4, angle: 0 }, open: true, next: 0, lit: 0 };
}
 function step(s, input, set) {
  const h = s.hero, lamp = s.lamps[s.next];
  kit.walk(s, h, input, s.houses, { speed: 5.5 });
  s.fog += set.fogSpeed * kit.DT;
  if (s.fog >= lamp.x) {
    lamp.swallowed = true;
    emit(s, 'lose', lamp);
    s.over = { won: false, words: 'The fog swallowed an unlit lamp' };
    return;
  }
  h.x = kit.clamp(h.x, -8.3, 8.3);
  h.y = kit.clamp(h.y, -4, 3.7);
  if (input.a.pressed) {
    s.open = !s.open;
    emit(s, s.open ? 'press' : 'shutter', h);
  }
  for (const c of s.cats) {
    const sees = s.open && (c.awake || kit.dist(h, c) < set.glow) && !kit.ray(c, h, s.houses);
    c.stir = kit.clamp(c.stir + kit.DT * (sees ? 1 : -3), 0, set.wake);
    if (!sees && c.awake) { c.awake = false; emit(s, 'shutter', c); }
    if (!sees || c.stir < set.wake) continue;
    if (!c.awake) { c.awake = true; emit(s, 'alert', c); }
    c.angle = kit.angle(c, h);
    kit.chase(c, h, s.houses, { speed: 7.5 });
    if (kit.dist(c, h) < 0.65) {
      s.open = false;
      c.awake = false;
      c.stir = 0;
      emit(s, 'hurt', { x: h.x, y: h.y, id: 'hero', words: 'Lantern shut' });
    }
  }
  if (!s.open || kit.dist(h, lamp) > 1) return;
  s.lit += kit.DT;
  if (s.lit < set.wick) return;
  emit(s, 'collect', lamp);
  s.lit = 0;
  if (++s.next === s.lamps.length) {
    emit(s, 'win', lamp);
    s.over = { won: true, words: 'All lamps aglow' };
  }
}
 function draw(s, pen, set) {
  const h = s.hero;
  pen.ball(h.x, h.y, set.glow, s.open ? 'accent' : 'muted', { alpha: s.open ? 0.17 : 0.08 });
  pen.walls(s.houses);
  s.lamps.forEach((p, i) => {
    if (p.swallowed) return;
    if (i < s.next) pen.ball(p.x, p.y, 1.3, 'goal', { alpha: 0.23 });
    if (i === s.next) pen.ball(p.x, p.y, 1, 'accent', { alpha: 0.3 });
    pen.box(p.x, p.y - 0.25, 0.12, 0.55, 'ink');
    pen.box(p.x, p.y + 0.12, 0.44, 0.42, i < s.next ? 'goal' : 'muted', { round: 0.1 });
    if (i === s.next) pen.bar(p.x, p.y - 0.68, 1.25, 0.13, s.lit / set.wick, 'goal');
  });
  for (const c of s.cats) {
    pen.figure(c, c.awake ? 'danger' : 'friend', { angle: c.angle, id: c.id, mood: c.awake ? 'happy' : c.stir ? 'calm' : 'asleep' });
    if (c.stir) pen.bar(c.x, c.y + 0.63, 0.95, 0.13, c.stir / set.wake, 'danger');
  }
  pen.figure(h, 'player', { angle: h.angle, id: 'hero' });
  pen.box(h.x + 0.35, h.y - 0.15, 0.25, 0.29, s.open ? 'goal' : 'ink', { round: 0.06 });
  const fogWidth = s.fog + 12;
  pen.box(s.fog - fogWidth / 2, 0, fogWidth, 10, 'muted', { alpha: 0.42 });
  pen.line({ x: s.fog, y: -5 }, { x: s.fog, y: 5 }, 'muted', 0.14);
  pen.text(`${s.next} of 5 lamps   ${s.open ? 'Lantern open' : 'Lantern shut'}`, 0, 4.4, { align: 'center' });
}
 function demo(s, set) {
  const p = s.lamps[s.next], h = s.hero;
  if (!p) return {};
  const near = kit.dist(h, p) < 0.8;
  const house = s.houses[s.next - 1];
  const round = house && h.x < house.x - 0.9 && Math.abs(p.y - h.y) > 0.15;
  const move = near ? { x: 0, y: 0 } : kit.unit(round ? 0 : p.x - h.x, p.y - h.y);
  const safe = !s.cats.some(c => !kit.ray(c, h, s.houses) &&
    (c.awake || kit.dist(h, c) < set.glow) && c.stir > set.wake * (s.open ? 0.8 : 0.15));
  return { move, a: s.open !== (near && safe) };
}
 const feel = { shutter(e, fx) { fx.sound('click'); fx.ring(e.x, e.y, 'muted', 0.65); } };

return { sketch, create, step, draw, demo: typeof demo === 'undefined' ? null : demo, feel: typeof feel === 'undefined' ? null : feel };
})();
};
