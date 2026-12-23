// The projected artwork: a 2D canvas laid over the facade, in metres.
import { VIEW } from '../kit.js';
const S = 78, W = Math.round(13.2 * S), H = Math.round(16.2 * S);
export const COLS = [-3.6, 0, 3.6];
export const WINDOWS = [5.6, 10.3].flatMap(y => COLS.map(x => ({ x, y, w: 1.9, h: 1.95 }))); // plus a half-round top
export const SHOPS = [{ x: -3.4, y: .9, w: 3.5, h: 2.9 }, { x: 0, y: 0, w: 1.7, h: 3.8 }, { x: 3.4, y: .9, w: 3.5, h: 2.9 }];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const inOut = t => t < .5 ? 4 * t ** 3 : 1 - ((-2 * t + 2) ** 3) / 2;
const back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const INK = '#15120f';

export function arch(c, w) { // window outline, starting bottom left
  const r = w.w / 2; c.moveTo(w.x - r, w.y); c.lineTo(w.x - r, w.y + w.h);
  c.arc(w.x, w.y + w.h, r, Math.PI, 0, true); c.lineTo(w.x + r, w.y); c.closePath();
}
const rect = (c, w) => { c.moveTo(w.x - w.w / 2, w.y); c.lineTo(w.x - w.w / 2, w.y + w.h); c.lineTo(w.x + w.w / 2, w.y + w.h); c.lineTo(w.x + w.w / 2, w.y); c.closePath(); };

/* ---- butterflies: right-hand wings only, mirrored at draw time ---- */
const FORE = c => { c.beginPath(); c.moveTo(3, -12); c.bezierCurveTo(18, -58, 58, -84, 88, -78); c.bezierCurveTo(100, -66, 90, -28, 72, -8); c.bezierCurveTo(50, 2, 22, 2, 3, 2); c.closePath(); };
const HIND = c => { c.beginPath(); c.moveTo(3, 0); c.bezierCurveTo(26, -4, 58, -4, 68, 12); c.bezierCurveTo(76, 40, 54, 68, 34, 66); c.bezierCurveTo(16, 60, 6, 34, 3, 12); c.closePath(); };
const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); };
const eye = (c, x, y, r, a, b) => { dot(c, x, y, r, INK); dot(c, x, y, r * .82, a); dot(c, x, y, r * .5, INK); dot(c, x - r * .12, y - r * .14, r * .22, b); };
const KINDS = {
  admiral: { f: '#1c1d33', h: '#1c1d33', body: '#2b2a33', art(c, p) {
    if (p) { c.lineWidth = 13; c.strokeStyle = '#ee6a2c'; c.beginPath(); c.moveTo(30, -58); c.quadraticCurveTo(44, -34, 70, -14); c.stroke(); [[72, -66, 6], [84, -58, 4.5], [82, -46, 4], [66, -56, 4]].forEach(d => dot(c, ...d, '#f4f0e6')); }
    else { c.lineWidth = 17; c.strokeStyle = '#ee6a2c'; c.beginPath(); c.moveTo(72, 18); c.bezierCurveTo(74, 44, 52, 66, 32, 65); c.stroke(); [[62, 32], [55, 46], [43, 56]].forEach(d => dot(c, ...d, 3, INK)); } } },
  buckeye: { f: '#9a5a3c', h: '#8a4c3a', body: '#6b3a26', art(c, p) {
    c.strokeStyle = '#f08a35'; c.lineWidth = 9; c.beginPath(); p ? (c.moveTo(90, -70), c.quadraticCurveTo(88, -30, 70, -8)) : (c.moveTo(68, 10), c.bezierCurveTo(74, 40, 54, 66, 34, 64)); c.stroke();
    p ? (eye(c, 68, -42, 13, '#f3c77a', '#cfe0ea'), c.lineWidth = 4, c.strokeStyle = '#f4e4cc', c.beginPath(), c.moveTo(48, -62), c.lineTo(56, -48), c.stroke()) : (eye(c, 46, 20, 12, '#f3c77a', '#cfe0ea'), eye(c, 38, 46, 7, '#f3c77a', '#cfe0ea')); } },
  sulphur: { f: '#f7da7a', h: '#f4d06a', body: '#c9643a', art(c, p) {
    c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); p ? (c.moveTo(66, -82), c.bezierCurveTo(108, -80, 92, -28, 72, -8)) : (c.moveTo(69, 12), c.bezierCurveTo(76, 40, 54, 68, 38, 66)); c.stroke();
    p ? eye(c, 50, -40, 6, '#fff6d8', '#fff') : (dot(c, 40, 26, 4, '#e8743b'), dot(c, 48, 30, 3, '#e8743b')); } },
  apollo: { f: '#f3efe9', h: '#ebe6e2', body: '#77726c', art(c, p) {
    (p ? [[34, -40, 5], [46, -52, 6], [44, -28, 5], [60, -40, 5], [62, -64, 5], [76, -52, 4], [72, -30, 5], [24, -22, 4], [58, -16, 4]] : [[20, 14, 4], [58, 14, 3], [52, 54, 3], [30, 56, 3]]).forEach(d => dot(c, ...d, INK));
    if (!p) { eye(c, 42, 22, 8, '#e2482d', '#fff'); eye(c, 34, 42, 8, '#e2482d', '#fff'); } } },
  white: { f: '#fbf7ef', h: '#f2ecdf', body: '#8b857a', art(c, p) {
    if (p) { c.fillStyle = INK; c.beginPath(); c.moveTo(66, -84); c.lineTo(110, -84); c.lineTo(94, -46); c.closePath(); c.fill(); dot(c, 54, -34, 5, INK); } else dot(c, 44, 24, 4, INK); } },
};
function wingSprite(k) {
  const o = document.createElement('canvas'), s = 1.7; o.width = 104 * s; o.height = 164 * s;
  const c = o.getContext('2d'); c.scale(s, s); c.translate(2, 90); c.lineJoin = c.lineCap = 'round';
  for (const p of [0, 1]) {
    const path = p ? FORE : HIND; c.save(); path(c); c.fillStyle = p ? k.f : k.h; c.fill(); c.clip(); k.art(c, p);
    c.strokeStyle = INK + '99'; c.lineWidth = 1.4; // veins
    for (const [x, y] of p ? [[62, -78], [88, -56], [80, -22]] : [[66, 20], [54, 54], [28, 62]]) { c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(x * .5, y * .35, x, y); c.stroke(); }
    c.restore(); path(c); c.strokeStyle = INK; c.lineWidth = 3.2; c.stroke();
  }
  return o;
}
const HOMES = [ // kind, x, y, size in metres, resting angle; mirrored left/right
  ['admiral', 1.8, 12.35, 1.75, .25], ['buckeye', 5.35, 11.4, 1.7, .5], ['sulphur', 1.8, 10.2, 1.45, 2.5], ['admiral', 5.35, 8.9, 1.55, -.5],
  ['apollo', 1.8, 7.75, 1.7, .3], ['sulphur', 5.35, 6.3, 1.55, 2.3], ['white', 1.85, 5.75, 1.3, 2.7], ['white', 3.6, 13.75, 1.1, .1],
  ['apollo', 3.4, 2.5, 2.3, .35], ['buckeye', 1.32, 4.1, .95, .4],
].flatMap(([k, x, y, s, a]) => [{ k, x, y, s, a }, { k, x: -x, y, s, a: -a }]).concat([{ k: 'apollo', x: 0, y: 9.62, s: 1.5, a: 0 }, { k: 'buckeye', x: 0, y: 13.85, s: 1.25, a: 0 }, { k: 'sulphur', x: 0, y: 2.7, s: 1.45, a: 0 }]);

export class Mural {
  constructor(still) {
    this.still = still; this.canvas = document.createElement('canvas'); this.canvas.width = W; this.canvas.height = H;
    this.c = this.canvas.getContext('2d');
    this.art = Object.fromEntries(Object.entries(KINDS).map(([n, k]) => [n, wingSprite(k)]));
    this.reset();
  }
  reset() {
    this.t = -1;
    this.flies = HOMES.map((h, i) => {
      const near = [...WINDOWS, SHOPS[1]].map(w => ({ x: w.x, y: w.y + 1.2 })).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
      return { ...h, px: near.x, py: near.y, vx: 0, vy: 0, ang: h.a, out: 0, seed: i * 1.7, born: 3.1 + near.y * .11 + (i % 5) * .16 };
    });
  }
  start() { this.reset(); this.t = this.still ? 20 : 0; if (this.still) this.flies.forEach(f => { f.px = f.x; f.py = f.y; f.out = 1; }); }
  scatter(x, y) { // a tap sends nearby butterflies flying off, then they come home
    let n = 0; for (const f of this.flies) { const dx = f.px - x, dy = f.py - y, d = Math.hypot(dx, dy); if (f.out < 1 || d > 4.2 || this.still) continue; n++; const a = d > .1 ? Math.atan2(dy, dx) : f.seed; f.flee = { t: .75 + (4.2 - d) * .12, x: Math.max(-5.9, Math.min(5.9, f.px + Math.cos(a) * 5)), y: Math.max(1, Math.min(14, f.py + Math.sin(a) * 5)) }; f.vx = Math.cos(a) * 7; f.vy = Math.sin(a) * 7; } return n; }
  update(dt, beam) {
    if (this.t < 0) return; if (!this.still) this.t += dt;
    let chasing = 0;
    for (const f of this.flies) {
      if (this.t < f.born || this.still) continue;
      f.out = Math.min(1, f.out + dt * 1.8);
      let tx = f.x, ty = f.y;
      const d = Math.hypot(beam.x - f.px, beam.y - f.py);
      if (f.flee && (f.flee.t -= dt) <= 0) f.flee = null;
      f.chase = !f.flee && this.t > 7 && beam.moving > .05 && d < 3 && chasing < 9; // they follow a moving light, then go home
      if (f.chase) { chasing++; const a = this.t * 1.3 + f.seed * 2; tx = beam.x + Math.cos(a) * 1.25; ty = beam.y + Math.sin(a * 1.2) * 1.05; }
      if (f.flee) { tx = f.flee.x; ty = f.flee.y; }
      const dx = tx - f.px, dy = ty - f.py, l = Math.hypot(dx, dy) || 1, sp = Math.min(4.2, l * 2.3), air = clamp(l * 1.4);
      const wob = Math.sin(this.t * 6 + f.seed) * 1.5 * air;
      f.vx += ((dx / l) * sp - dy / l * wob - f.vx) * Math.min(1, dt * 4); f.vy += ((dy / l) * sp + dx / l * wob - f.vy) * Math.min(1, dt * 4);
      f.px += f.vx * dt; f.py += f.vy * dt; f.air = air;
      const want = air > .35 ? Math.atan2(f.vx, f.vy) : f.a; let da = want - f.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); f.ang += da * Math.min(1, dt * 5);
    }
  }
  draw(now) {
    const c = this.c, t = this.t, on = t >= 0;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.setTransform(S, 0, 0, -S, -VIEW.x0 * S, VIEW.y1 * S); c.lineCap = c.lineJoin = 'round';
    if (on) {
      const g = clamp((t - 1.6) / 2.2); c.globalAlpha = g; c.fillStyle = '#26402f'; c.fillRect(-6.6, 0, 13.2, 16.2); c.globalAlpha = 1;
      this.leaves(c, t); this.windows(c, t);
    }
    this.lines(c, on ? t : -1);
    if (!on) this.sleepers(c, now);
    for (const f of this.flies) if (f.out > 0) this.fly(c, f, now);
  }
  lines(c, t) {
    const all = [...SHOPS.map(w => [rect, w]), ...WINDOWS.map(w => [arch, w])];
    const fade = t < 0 ? .3 : 1 - .45 * clamp((t - 4) / 2);
    c.strokeStyle = `rgba(255,236,196,${fade})`; c.lineWidth = t < 0 ? .045 : .1;
    for (const [fn, w] of all) {
      const k = t < 0 ? 1 : inOut(clamp((t - w.y * .1) / 1.25)); if (!k) continue; const len = 2 * (w.w + w.h) + 2;
      c.beginPath(); fn(c, w); c.setLineDash([len * k, len]); c.stroke();
    }
    c.setLineDash([]);
    for (const [y, d] of [[4.75, .5], [9.62, 1], [14.5, 1.45]]) { const k = t < 0 ? 1 : inOut(clamp((t - d) / 1.1)); if (y === 9.62 || !k) continue; c.beginPath(); c.moveTo(-6 * k, y); c.lineTo(6 * k, y); c.stroke(); }
  }
  windows(c, t) {
    const COL = ['#ee6a2c', '#f7da7a', '#7fa35a'];
    WINDOWS.forEach((w, i) => {
      const o = clamp((t - 1.9 - w.y * .09 - Math.abs(w.x) * .06) / .6), k = t < 1.9 + w.y * .09 - .5 ? 0 : 1; if (!k) return;
      const appear = clamp((t - (1.4 + w.y * .09)) / .35), swing = o ? back(o) : 0, col = COL[(i + (i > 2)) % 3];
      c.save(); c.beginPath(); arch(c, w); c.clip(); c.globalAlpha = appear; c.fillStyle = '#10261f'; c.fillRect(w.x - 1, w.y, 2, 3);
      // a sun of petals inside each window
      for (let p = 0; p < 9; p++) { const a = p / 8 * Math.PI, g = back(clamp((t - 2.7 - w.y * .09 - p * .05) / .7)); if (t < 2.7 + w.y * .09 + p * .05) continue; c.save(); c.translate(w.x, w.y + .12); c.rotate(a - Math.PI / 2); c.scale(g, g); leaf(c, 0, .55, .15, 1.95 - .55 * Math.abs(p - 4) / 4, col); c.restore(); }
      c.beginPath(); c.arc(w.x, w.y, .5 * clamp((t - 2.6 - w.y * .09) / .4), 0, 7); c.fillStyle = '#fbf0d0'; c.fill();
      for (const s of [-1, 1]) { const ww = .95 * (1 - swing * .9); c.fillStyle = col; c.fillRect(s < 0 ? w.x - .95 : w.x + .95 - ww, w.y, ww, 3); c.fillStyle = INK + '66'; for (let y = 0; y < 9; y++) c.fillRect((s < 0 ? w.x - .95 : w.x + .95 - ww) + ww * .14, w.y + .15 + y * .32, ww * .72, .07); }
      c.restore();
    });
  }
  leaves(c, t) {
    const L = [[.95, 9.95, .9], [.95, 9.25, 2.2], [2.65, 9.75, -.7], [4.55, 9.75, .7], [4.6, 5.1, 1.2], [2.6, 5.1, -1.2], [5.7, 10.1, .2], [5.6, 7.55, -.3], [5.7, 12.9, .4], [2.6, 13.5, -.9], [4.7, 13.6, .9], [1.8, 11.25, 0], [1.8, 8.95, 0], [1.8, 6.65, 0], [1.2, 13.4, 1], [5.7, 5.2, -.2], [5.55, 1.6, .2], [5.55, 3.4, -.2], [1.25, 1.6, .2]];
    L.forEach(([x, y, a], i) => { const k = clamp((t - 2.2 - y * .1 - (i % 4) * .08) / .8); if (!k) return; const g = back(k);
      for (const s of [-1, 1]) { c.save(); c.translate(x * s, y); c.rotate(-a * s + Math.sin(t * .9 + i) * .05); c.scale(g, g); leaf(c, 0, -.4, .15, .8, i % 3 ? '#8fae86' : '#c3cfa8'); c.restore(); c.beginPath(); c.arc(s * (x + .28), y - .42, .055 * g, 0, 7); c.fillStyle = '#d9dcc0'; c.fill(); } });
  }
  sleepers(c, now) { // chrysalises hanging where the show will start
    for (const w of WINDOWS) for (const s of [-.45, .45]) { c.save(); c.translate(w.x + s, w.y + w.h + .72); c.rotate(this.still ? 0 : Math.sin(now * 1.6 + w.x + s * 3) * .09);
      leaf(c, 0, -.95, .19, .95, s > 0 ? '#c9774f' : '#a9c46c'); c.strokeStyle = INK; c.lineWidth = .025; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, -.3 - i * .13, .15, 3.5, 5.9); c.stroke(); } c.restore(); }
  }
  fly(c, f, now) {
    const air = f.air || 0, k = f.s / 190 * back(f.out);
    const flap = this.still ? 1 : air > .2 ? .55 + .45 * Math.sin(now * 17 + f.seed) : .86 + .14 * Math.sin(now * 1.7 + f.y * .5);
    c.save(); c.translate(f.px, f.py); c.rotate(-f.ang); c.scale(k, -k);
    const a = this.art[f.k];
    for (const s of [1, -1]) { c.save(); c.scale(s * flap, 1); c.drawImage(a, -2, -90, 104, 164); c.restore(); }
    c.fillStyle = KINDS[f.k].body; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, 4, 5.5, 27, 0, 0, 7); c.fill(); c.stroke();
    for (const y of [2, 10, 18]) { c.beginPath(); c.moveTo(-4, y); c.lineTo(4, y); c.stroke(); }
    for (const s of [1, -1]) { c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(6 * s, -42, 17 * s, -52); c.stroke(); dot(c, 17 * s, -52, 2.4, INK); }
    c.restore();
  }
}
function leaf(c, x, y, r, len, fill) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r * 2, y + len / 2, x, y + len); c.quadraticCurveTo(x - r * 2, y + len / 2, x, y); c.fillStyle = fill; c.fill(); }
