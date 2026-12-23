// Chromotion: color a painting and a dinosaur with crayons, then both move in your colors.
// The painting is Color the Collection; the dinosaur outline is from Draw A Dino.
import { T, facade, maker, M, bake, wallArt, disc, path, clamp, ease, lerp, seeded, picture } from '../kit.js';
import { SCALE } from '../sound.js';
import { DINO } from './dino-data.js';

const CRAYONS = ['#e5352b', '#ff8a1f', '#ffd21f', '#3fae49', '#18b7c9', '#2b55d4', '#c03fc4'], TRAY = i => -4.8 + i * 1.6;
const A = { x: -5.55, y: 2.55, w: 4.3, h: 5.1 }, B = { x: 1.25, y: 2.55, w: 4.3, h: 5.1 }; // painting window, creature window
const FEET = [B.x + B.w / 2, 3.5], SIZE = 3.9;
const at = (u, v) => [A.x + u * A.w, A.y + v * A.h];
const blob = (u, v, r, n = 24, wob = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, R = r * (1 + wob * Math.sin(a * 5)); return at(u + R * Math.cos(a), v + R * Math.sin(a) * A.w / A.h); });
// Back to front. Taps test them front to back.
const REGIONS = [
  { name: 'sky', pts: [at(0, .2), at(1, .2), at(1, 1), at(0, 1)] }, { name: 'swirl', pts: blob(.5, .67, .2, 40) }, { name: 'swirl2', pts: blob(.74, .5, .1, 32) }, { name: 'moon', pts: blob(.85, .87, .11) },
  { name: 'stars', many: [blob(.16, .9, .055), blob(.4, .92, .05), blob(.62, .88, .045), blob(.9, .66, .045), blob(.33, .5, .05)] },
  { name: 'hills', pts: [at(0, .1), at(1, .1), at(1, .42), at(.86, .45), at(.7, .36), at(.52, .39), at(.36, .31), at(.18, .34), at(0, .27)] },
  { name: 'village', pts: [at(0, 0), at(1, 0), at(1, .22), at(.86, .21), at(.86, .25), at(.78, .29), at(.7, .25), at(.7, .2), at(.6, .2), at(.6, .27), at(.565, .42), at(.53, .27), at(.53, .19), at(.42, .19), at(.42, .23), at(.35, .27), at(.28, .23), at(.28, .17), at(0, .18)] },
  { name: 'cypress', pts: [at(.04, 0), at(.06, .16), at(.035, .3), at(.09, .4), at(.08, .55), at(.13, .64), at(.15, .8), at(.185, .64), at(.18, .52), at(.225, .42), at(.21, .3), at(.26, .2), at(.25, 0)] },
];
const PARTS = { body: ['body'], head: ['head', 'jaw'], legs: ['backThigh', 'backShin', 'frontThigh', 'frontShin'], tail: ['tail'] }, partOf = n => Object.keys(PARTS).find(k => PARTS[k].includes(n));
// Where the dinosaur walks: out of its window, up the last column, along the ledge, up the roof.
const WALK = [[3.4, 3.5], [4.3, 3.2], [6.1, 3.2], [6.1, 9.6], [6.1, 10.95], [-5.4, 10.95], [-.2, 13.6]], SEG = WALK.slice(1).map((p, i) => Math.hypot(p[0] - WALK[i][0], p[1] - WALK[i][1])), LONG = SEG.reduce((a, b) => a + b);
const SWIRLS = [[-3.4, 5.97, 1, 1.5], [-2.45, 5.2, -1, .9], [-1.9, 7, 1, .7], [3.2, 6.6, -1, 1.6], [0, 10.4, 1, 1.3], [-4.6, 9.7, -1, 1], [4.6, 9.9, 1, 1], [0, 12.6, -1, .9], [0, 3.6, 1, 1.1], [5.2, 3.4, 1, .9], [-5.4, 3, -1, .9]];
const flow = (x, y) => { let u = .8, v = .28 * Math.sin(x * .9 + y * .5); for (const [a, b, s, r] of SWIRLS) { const dx = x - a, dy = y - b, d = Math.hypot(dx, dy) + .01, f = 2.6 * Math.exp(-((d / r) ** 2)) + .25 * r / (d + r); u += -dy / d * f * s; v += dx / d * f * s; } const m = Math.hypot(u, v) || 1; return [u / m, v / m]; };

export function create({ sound, still, sweep }) {
  const group = new T.Group(), wall = wallArt(), { art, c } = wall, fixed = new T.Group(), test = document.createElement('canvas').getContext('2d'), rnd = seeded(19); group.add(fixed); art.u.uGain.value = .8;
  const k = maker(fixed), s = facade('#d2c8b4', { art }), dark = facade('#b8ae9c', { art }), roof = facade('#77786f');
  k.box(13, 10, .8, s, 0, .9, -1); k.box(13, 10, 7.6, facade('#a99f8d'), 0, .9, -5.2); for (let i = 0; i < 3; i++) k.box(13.6 - i * .3, .3, 1.9 - i * .45, dark, 0, i * .3, .5);
  for (const w of [A, B]) { k.box(w.w, w.h, .08, new T.MeshStandardMaterial({ color: '#25282c' }), w.x + w.w / 2, w.y, -.6); const f = k.box(w.w, w.h, .06, facade('#e8e2d4', { art }), w.x + w.w / 2, w.y, -.56); f.castShadow = false; for (const sx of [0, w.w]) k.box(.2, w.h + .3, .34, dark, w.x + sx, w.y - .1, -.5); k.box(w.w + .5, .26, .5, dark, w.x + w.w / 2, w.y + w.h, -.45); k.box(w.w + .5, .22, .6, dark, w.x + w.w / 2, w.y - .22, -.4); }
  for (const x of [-6.1, -.72, .72, 6.1]) { k.add(new T.CylinderGeometry(.33, .4, 7.4, 22), s, x, 5.15, .12); for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; k.box(.035, 7, .035, dark, x + .37 * Math.sin(a), 1.7, .12 + .37 * Math.cos(a)); } k.box(1, .3, 1, dark, x, 1.15, .12); k.box(.9, .18, .9, s, x, 1.42, .12); k.box(1, .32, 1, dark, x, 8.85, .12); k.box(.86, .16, .86, s, x, 8.7, .12); }
  k.box(1.05, 3.9, .1, M.wood, 0, .9, -.56); k.box(.05, 3.9, .12, M.iron, 0, .9, -.52); k.box(1.35, .24, .6, dark, 0, 4.8, -.4); k.box(13.4, .7, 1.7, s, 0, 9.17, -.1); k.box(13.7, .22, 2, dark, 0, 9.87, -.1); k.box(13.4, .7, 1.7, s, 0, 10.05, -.1); k.box(14, .24, 2.1, dark, 0, 10.72, -.1);
  k.plate([[-6.5, 0], [6.5, 0], [0, 2.85]], 1.2, s, 0, 10.96, -.8); for (const m of [-1, 1]) { const b = k.box(7.35, .28, 2, dark, 0, 0, 0); b.position.set(m * 3.4, 12.5, -.2); b.rotation.z = -m * .413; } k.plate([[-6.3, 0], [6.3, 0], [0, 2.7]], 6, roof, 0, 10.96, -7);
  for (let i = 0; i < 27; i++) k.box(.26, .26, .3, dark, -6.5 + i * .5, 9.62, .72);
  const plaque = new T.Mesh(new T.PlaneGeometry(6.4, .5), new T.MeshStandardMaterial({ transparent: true, roughness: .9, map: picture(1024, 80, (g, w, h) => { g.fillStyle = '#3d3529'; g.font = '760 62px Archivo, Arial, sans-serif'; g.letterSpacing = '16px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MUSEUM OF COLOR', w / 2 + 8, h / 2 + 3); }) })); plaque.position.set(0, 10.4, .76); group.add(plaque);
  /* crayon tray: real crayons on the sill */
  k.box(11.6, .16, .8, M.wood, 0, 1.05, 1.15); k.box(11.6, .3, .1, M.wood, 0, 1.05, 1.52); bake(fixed);
  const crayons = CRAYONS.map((col, i) => { const g = new T.Group(), m = maker(g), wax = new T.MeshStandardMaterial({ color: col, roughness: .55, emissive: col, emissiveIntensity: .38 }), band = new T.MeshStandardMaterial({ color: '#16181c', roughness: .8 }); m.add(new T.CylinderGeometry(.24, .24, 1.05, 18), wax, 0, .52, 0); m.add(new T.ConeGeometry(.2, .42, 18), wax, 0, 1.26, 0); m.add(new T.CylinderGeometry(.245, .245, .07, 18), band, 0, .2, 0); m.add(new T.CylinderGeometry(.245, .245, .07, 18), band, 0, .9, 0); g.position.set(TRAY(i), 1.2, 1.2); g.traverse(o => { o.castShadow = false; }); group.add(g); return g; });

  let on = false, pick = 2, color = {}, prog = {}, alive = 0, walk = -1, time = 0, dirty = 0, auto = 0, step = 0, roar = 0;
  const trace = (g, pts) => { g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); }, shapes = r => r.many || [r.pts];
  const inPoly = (pts, p) => { trace(test, pts); return test.isPointInPath(p.x, p.y); };
  const dinoAt = p => { const x = (p.x - FEET[0]) / SIZE, y = (p.y - FEET[1]) / SIZE; const hit = [...DINO].reverse().find(d => inPoly(d.poly, { x, y })); if (hit) return partOf(hit.name); if (Math.abs(p.x - FEET[0]) > B.w / 2 || p.y < B.y || p.y > B.y + B.h) return null; let best = null, near = .14; for (const d of DINO) for (const [a, b] of d.poly) { const q = Math.hypot(a - x, b - y); if (q < near) { near = q; best = partOf(d.name); } } return best; }; // a near miss still counts
  const spot = p => { if (p.y < 2.75 && p.y > .85) { const i = Math.round((p.x + 4.8) / 1.6); if (i >= 0 && i < 7) return { crayon: i }; } if (p.x > A.x && p.x < A.x + A.w && p.y > A.y && p.y < A.y + A.h) return { region: [...REGIONS].reverse().find(r => shapes(r).some(s => inPoly(s, p)))?.name || 'sky' }; if (walk < 0) { const d = dinoAt(p); if (d) return { region: d }; } return null; };
  const paint = (name, col) => { color[name] = col; prog[name] = still ? 1 : 0; sound.hit({ freq: 2600, q: .8, len: .34, gain: .1 }); sound.note(SCALE[clamp(CRAYONS.indexOf(col), 0, 6)], { gain: .16 }); };
  const count = l => l.filter(n => color[n]).length, SKY = REGIONS.map(r => r.name), BEAST = Object.keys(PARTS);
  const fresh = () => { dirty = 1; color = {}; prog = {}; alive = 0; walk = -1; auto = 0; roar = 0; };

  // Crayon: a wash with uneven back-and-forth strokes on top, growing across the shape.
  function scribble(g, pts, col, u, seed, scale = 1) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    g.save(); trace(g, pts); g.clip(); const r = seeded(seed), gap = .1 / scale, slant = (y1 - y0) * .5, n = Math.ceil((x1 - x0 + slant * 2) / gap); g.fillStyle = col; g.globalAlpha = .62 * u; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.globalAlpha = .9; g.strokeStyle = col; g.beginPath();
    for (let i = 0; i < n * u; i++) { const x = x0 - slant + i * gap; g.moveTo(x + r() * gap, y0 - r() * gap); g.lineTo(x + slant + r() * gap, y1 + r() * gap); } g.lineWidth = .06 / scale; g.stroke(); g.restore();
  }
  function dino(x, y, size, angle, flip, gait) {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(size * (flip ? -1 : 1), size); const bob = gait === null ? 0 : .012 * Math.abs(Math.sin(gait)); c.translate(0, bob); c.lineJoin = c.lineCap = 'round';
    const swing = { backThigh: .27, backShin: -.16, frontThigh: -.27, frontShin: .16, tail: .1, head: .05, jaw: 0 }, turn = (d) => { let a = 0; if (gait !== null) a = swing[d.name] ? swing[d.name] * Math.sin(gait + (d.name.endsWith('Shin') ? .8 : 0)) : 0; if (d.name === 'jaw') a = -.35 * roar; if (d.name === 'head') a += .22 * roar; c.translate(...d.pivot); c.rotate(a); c.translate(-d.pivot[0], -d.pivot[1]); };
    const one = (d, ghost) => { c.save(); const p = d.parent && DINO.find(q => q.name === d.parent); if (p) turn(p); turn(d); if (ghost) { c.translate(.05, .008); } const n = partOf(d.name), col = color[n]; trace(c, d.poly); c.fillStyle = ghost ? '#8d887c' : '#f6f1e4'; c.fill(); if (col) { if (ghost) { c.globalAlpha = .55; c.fillStyle = col; trace(c, d.poly); c.fill(); c.globalAlpha = 1; } else scribble(c, d.poly, col, prog[n], d.name.length * 7, SIZE); } c.strokeStyle = '#14161a'; c.lineWidth = .011; trace(c, d.poly); c.stroke(); c.restore(); };
    if (gait !== null) for (const n of ['backThigh', 'backShin', 'frontThigh', 'frontShin']) { const d = DINO.find(q => q.name === n); c.save(); c.scale(1, 1); const g0 = gait; gait += Math.PI; one(d, true); gait = g0; c.restore(); }
    for (const n of ['tail', 'backShin', 'backThigh', 'frontShin', 'frontThigh', 'body', 'jaw', 'head']) { const d = DINO.find(q => q.name === n); if (d) one(d); }
    { const h = DINO.find(d => d.name === 'head'); c.save(); turn(h); const e = [.348, .335]; disc(c, ...e, .017, '#14161a'); disc(c, ...e, .0125, '#fff'); disc(c, e[0] + .003, e[1], .008, '#14161a'); c.restore(); }
    c.restore();
  }
  /* the living painting: strokes ride one designed current of swirls */
  const strokes = Array.from({ length: 800 }, () => ({ x: -6.5 + rnd() * 13, y: .9 + rnd() * 13, t: rnd() * 3, L: .5 + rnd() * .5, k: rnd(), w: .07 + rnd() * .1 }));
  const tone = (x, y, r) => { const inA = x > A.x && x < A.x + A.w && y > A.y && y < A.y + A.h; if (inA) for (const g of [...REGIONS].reverse()) if (shapes(g).some(q => inPoly(q, { x, y }))) return color[g.name] || null; let best = 'sky', d0 = 1; SWIRLS.forEach(([a, b, , q], i) => { const d = Math.hypot(x - a, y - b) / q; if (d < d0) { d0 = d; best = ['swirl', 'swirl2', 'moon', 'swirl', 'moon', 'stars', 'swirl2'][i % 7]; } }); if (y < 3 && r < .6) best = 'village'; if (y > 10.9 && r < .4) best = 'stars'; return color[best] || color.sky || null; };
  function draw() {
    wall.clear(); const run = still ? 0 : time; c.lineCap = c.lineJoin = 'round';
    const reach = alive > 0 ? 1 + ease(alive / 7) * 15 : 0;
    /* pages */ c.fillStyle = '#f3eddd'; c.fillRect(A.x, A.y, A.w, A.h); if (walk < 0) c.fillRect(B.x, B.y, B.w, B.h); else { c.fillStyle = '#5d5342'; c.fillRect(B.x, B.y, B.w, B.h); }
    REGIONS.forEach((r, i) => { shapes(r).forEach((p, j) => { c.fillStyle = '#f3eddd'; trace(c, p); c.fill(); if (color[r.name]) scribble(c, p, color[r.name], prog[r.name], i * 9 + j + 3); }); });
    if (alive > 0) { for (const q of strokes) { const d = Math.hypot(q.x + 3.4, q.y - 5.6); if (d > reach) continue; const col = q.c; if (!col) continue; const life = Math.sin(Math.PI * clamp(q.t / 3)); c.globalAlpha = life * clamp((reach - d) * .8); c.strokeStyle = q.shade; c.lineWidth = q.w; c.beginPath(); let x = q.x, y = q.y; c.moveTo(x, y); for (let i = 0; i < 4; i++) { const [u, v] = flow(x, y); x += u * q.L * .25; y += v * q.L * .25; c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; }
    c.strokeStyle = '#14161a'; c.lineWidth = .05; REGIONS.forEach(r => shapes(r).forEach(p => { trace(c, p); c.stroke(); }));
    if (alive <= 0) { c.lineWidth = .028; c.strokeStyle = '#14161a90'; for (const [u, v, r, m] of [[.5, .67, .19, 1], [.74, .5, .09, -1]]) { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 13 * m, R = r * (1 - i / 66); c.lineTo(...at(u + R * Math.cos(a), v + R * Math.sin(a) * A.w / A.h)); } c.stroke(); } for (const [a, b] of [[.45, .28], [.8, .16], [.3, .2]]) { path(c, [at(a - .02, .12), at(a - .02, .16), at(a + .02, .16), at(a + .02, .12)], true); c.stroke(); } }
    c.lineWidth = .09; c.strokeRect(A.x + .04, A.y + .04, A.w - .08, A.h - .08);
    if (walk < 0) dino(FEET[0], FEET[1], SIZE, 0, false, null);
    else { let d = Math.min(LONG, walk), i = 0; while (i < SEG.length - 1 && d > SEG[i]) d -= SEG[i++]; const f = clamp(d / SEG[i]), a = WALK[i], b = WALK[i + 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nxt = i < SEG.length - 1 ? Math.atan2(WALK[i + 2][1] - b[1], WALK[i + 2][0] - b[0]) : ang, left = Math.cos(ang) < -.1, near = clamp((d - SEG[i] + .7) / .7), size = lerp(SIZE, 2.7, ease(walk / 2.5)); let A1 = ang; if (Math.cos(ang) < -.1) A1 = ang - Math.PI; if (i === 0) A1 = 0; if (i === 1 || i === 2) A1 = lerp(i === 1 ? 0 : ang, i === 1 ? Math.PI / 2 * near : ang, 1); if (i === 5 || i === 4) A1 = lerp(A1, nxt > 1.6 ? nxt - Math.PI : A1, near); const flip = left || i >= 4; if (i === 5) A1 = ang; const up = i === 2 || i === 3; dino(lerp(a[0], b[0], f), lerp(a[1], b[1], f), size, up ? Math.PI / 2 : A1, up ? false : (i === 5 ? false : flip), walk >= LONG || still ? null : walk * 3.4); }
    /* the chosen crayon gets a ring of its own colour on the wall behind it */ disc(c, TRAY(pick), 1.95, .62, `${CRAYONS[pick]}70`);
  }
  return {
    group, half: 7, height: 14, picture: art.tex, again: { label: 'New page', run: fresh }, get show() { return on ? 1.05 : 0; },
    enter() { on = true; }, leave() { on = false; },
    pointer(type, p) {
      if (type === 'move') return !!spot(p); if (type !== 'tap') return; dirty = 1; if (auto) fresh(); const q = spot(p); if (!q) return;
      if (q.crayon !== undefined) { pick = q.crayon; sound.note(SCALE[pick], { gain: .14, len: .4 }); } else paint(q.region, CRAYONS[pick]);
    },
    demo() { if (Object.keys(color).length) return; auto = .001; step = 0; sweep([[-5, 6], [-3, 5], [-4, 3.5], [3, 5], [4.5, 5], [2, 4.5], [5, 9], [0, 11]], 14); },
    finish() { auto = 0; const pal = { sky: 5, swirl: 4, swirl2: 6, moon: 2, stars: 1, hills: 3, village: 0, cypress: 3, body: 4, head: 1, legs: 6, tail: 2 }; for (const n in pal) if (!color[n]) paint(n, CRAYONS[pal[n]]); if (still) { for (const n in prog) prog[n] = 1; alive = 7; walk = LONG; } },
    update(dt, beam, current) {
      time += dt; const live = current && on;
      if (auto && live) { auto += dt; const order = [['sky', 5], ['swirl', 4], ['moon', 2], ['stars', 1], ['hills', 6], ['village', 0], ['cypress', 3], ['body', 3], ['head', 1], ['legs', 2], ['tail', 4]]; while (step < order.length && auto > 1 + step * .5) { pick = order[step][1]; paint(order[step][0], CRAYONS[pick]); step++; } if (auto > 34) fresh(); }
      for (const n in prog) prog[n] = Math.min(1, prog[n] + dt * 1.5);
      if (count(SKY) >= 5 && live) { if (!alive) { [0, 2, 4, 7].forEach((n, i) => sound.note(SCALE[n], { delay: .5 + i * .16, len: 2, gain: .2 })); } alive = still ? 7 : alive + dt; }
      if (count(BEAST) === 4 && live && (walk >= 0 || prog.tail === 1 && prog.head === 1 && prog.body === 1 && prog.legs === 1)) { if (walk < 0) walk = still ? LONG : 0; if (!still) { const w = walk; walk = Math.min(LONG, walk + dt * 1.55); if (Math.floor(w * 1.1) !== Math.floor(walk * 1.1)) sound.hit({ freq: 110, q: 1.4, len: .12, gain: .35 }); if (w < LONG && walk === LONG) { roar = 1.6; sound.slide(210, 90, { len: 1.1, gain: .22, type: 'sawtooth' }); } } }
      if (walk === LONG) roar = Math.max(0, roar - dt); if (alive > 0) for (const q of strokes) { q.t += dt * (still ? 0 : 1); const [u, v] = flow(q.x, q.y); if (!still) { q.x += u * dt * .8; q.y += v * dt * .8; } if (q.t > 3 || q.c === undefined) { if (q.c !== undefined) { q.t = 0; q.x = -6.5 + rnd() * 13; q.y = .9 + rnd() * 13; if (rnd() < .5) { q.x = A.x + rnd() * A.w; q.y = A.y + rnd() * A.h; } } q.c = tone(q.x, q.y, q.k); if (q.c) { const k2 = new T.Color(q.c), h = {}; k2.getHSL(h, T.SRGBColorSpace); q.shade = `hsl(${h.h * 360 + (q.k - .5) * 26} ${h.s * 100}% ${clamp(h.l * 100 + (rnd() - .4) * 34, 18, 82)}%)`; } } }
      crayons.forEach((g, i) => { g.position.y += ((i === pick ? 1.42 : 1.1) - g.position.y) * Math.min(1, dt * 9); });
      dirty = Math.max(0, dirty - dt); if (wall.tick(dt, group, live, dirty > 0 || auto > 0 || Object.values(prog).some(q => q < 1) || (!still && (alive > 0 || (walk >= 0 && walk < LONG) || roar > 0)))) draw();
    },
    state: () => ({ done: !auto && (alive > 0 || walk >= 0), sky: count(SKY), beast: count(BEAST), alive: +alive.toFixed(1), walk: +walk.toFixed(1), end: walk >= LONG }),
  };
}
