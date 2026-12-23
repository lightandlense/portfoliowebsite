// Paintsong: flick the ball. Whatever it hits on the white wall gets painted and plays a note.
import { T, facade, maker, M, bake, wallArt, disc, path, clamp, seeded } from '../kit.js';
import { SCALE } from '../sound.js';

const R = .27, X = 6, Y0 = .35, Y1 = 11.2, NEED = 6;
// Paintsong's own order of paint: magenta, orange, yellow, green, cyan, blue, violet.
const HUES = ['#f0209a', '#ff4a1c', '#ff9a00', '#f5e400', '#4fdc22', '#00cfd6', '#2a6cff', '#8a2be8'];
const mix = t => { t = ((t % HUES.length) + HUES.length) % HUES.length; const i = Math.floor(t), a = new T.Color(HUES[i]), b = new T.Color(HUES[(i + 1) % HUES.length]); return `#${a.lerp(b, t - i).getHexString(T.SRGBColorSpace)}`; };
// The hidden parts of the wall. Boxes have a turn (a), rounds have a radius.
const PARTS = [
  { x: -3.7, y: 8.7, w: 1.7, h: 2.3 }, { x: 0, y: 9.3, r: .95 }, { x: 3.8, y: 8.6, w: 1.7, h: 2.3 }, { x: -1.9, y: 6.3, w: 3.1, h: .3, a: .2 }, { x: 2.3, y: 6.1, w: 2.5, h: .3, a: -.35 },
  { x: -4.6, y: 4.2, r: .62 }, { x: .3, y: 4.2, w: .4, h: 2.5 }, { x: 4.6, y: 3.6, w: 1.5, h: 1 }, { x: -2.3, y: 1.8, w: 1.9, h: .32 }, { x: 2.5, y: 1.7, r: .5 },
];

export function create({ sound, still, sweep }) {
  const group = new T.Group(), wall = wallArt(), { art, c } = wall, paint = wall.layer(), fixed = new T.Group(), rnd = seeded(41); group.add(fixed); art.u.uGain.value = 1.25;
  const k = maker(fixed), white = facade('#a7a49d', { art }), side = facade('#cfcac0');
  k.box(12.8, 11.7, .6, white, 0, 0, -.3); k.box(12.7, 11.6, 7.6, side, 0, 0, -4.3); k.box(13.1, .3, 8.3, M.stone, 0, 11.7, -4.1); k.box(13, .35, .2, facade('#8f8a80'), 0, 0, .06);
  for (const p of PARTS) { if (p.r) { const m = k.add(new T.CylinderGeometry(p.r, p.r, .24, 36), white, p.x, p.y, .1); m.rotation.x = Math.PI / 2; } else { const m = k.box(p.w, p.h, .24, white, 0, 0, 0); m.position.set(p.x, p.y, .1); m.rotation.z = p.a || 0; } }
  for (const [x, z] of [[-3.4, -2.6], [2.8, -3.4]]) { k.box(1.2, 1, 1.2, side, x, 12, z); k.box(1.4, .12, 1.4, M.iron, x, 13, z); } k.box(.08, 3, .08, M.iron, 5, 12, -2.4); bake(fixed);

  let on = false, ball = { x: -.9, y: 2.9, vx: 0, vy: 0 }, pull = null, hue = 0, hits = [], got = new Set(), rings = [], replay = -1, played = 0, total = 0, tunes = 0, time = 0, quiet = 0, auto = 0, spill = 0;
  const outline = (g, p, grow = 0) => { g.save(); g.translate(p.x, p.y); g.rotate(p.a || 0); g.beginPath(); if (p.r) g.arc(0, 0, p.r + grow, 0, 7); else g.rect(-p.w / 2 - grow, -p.h / 2 - grow, p.w + grow * 2, p.h + grow * 2); g.restore(); };
  const blot = (x, y, size, color, n = 16) => { // a splash with a ragged edge and thrown drops
    paint.fillStyle = color; paint.beginPath(); const m = 26, o = rnd() * 7; for (let i = 0; i <= m; i++) { const a = i / m * Math.PI * 2, r = size * (.72 + .22 * Math.sin(a * 3 + o) + .16 * Math.sin(a * 7 + o * 2) + .1 * rnd()); paint.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } paint.fill();
    for (let i = 0; i < n; i++) { const a = rnd() * 7, d = size * (1 + rnd() * rnd() * 2.6), r = size * (.03 + .13 * rnd() * rnd()); disc(paint, x + d * Math.cos(a), y + d * Math.sin(a), r, color); }
  };
  const fill = (p, color) => { paint.save(); outline(paint, p, .05); paint.fillStyle = color; paint.fill(); paint.clip(); paint.globalAlpha = .4; for (let i = 0; i < 7; i++) disc(paint, p.x + (rnd() - .5) * 2.2, p.y + (rnd() - .5) * 2.2, .1 + rnd() * .4, mix(hue + rnd() * 1.4 - .4)); paint.restore(); };
  const strike = (x, y, i, v) => { const color = mix(hue), n = SCALE[clamp(Math.floor(y / 11.3 * SCALE.length), 0, SCALE.length - 1)]; hue += .42; blot(x, y, .26 + Math.min(.42, v * .032), color); if (i >= 0 && !got.has(i)) { got.add(i); fill(PARTS[i], color); blot(PARTS[i].x, PARTS[i].y, .7, color, 22); } rings.push({ x, y, color, t: 0 }); hits.push({ x, y, n, color }); total++; if (hits.length > 40) hits.shift(); sound.note(n, { gain: Math.min(.32, .1 + v * .02), len: 1.3 }); };
  function fly(dt) {
    const m = 5, h = dt / m; for (let s = 0; s < m; s++) {
      const px = ball.x, py = ball.y; ball.x += ball.vx * h; ball.y += ball.vy * h; const drag = Math.exp(-h * .5); ball.vx *= drag; ball.vy *= drag; const v = Math.hypot(ball.vx, ball.vy);
      if (v > .4) { spill += v * h; paint.strokeStyle = mix(hue); hue += v * h * .05; paint.lineWidth = .3 + .1 * Math.sin(spill * 2.3) + .05 * Math.sin(spill * 7); paint.lineCap = 'round'; paint.beginPath(); paint.moveTo(px, py); paint.lineTo(ball.x, ball.y); paint.stroke(); if (rnd() < v * h * 2.4) { const a = rnd() * 7, d = .2 + rnd() * .5; disc(paint, ball.x + d * Math.cos(a), ball.y + d * Math.sin(a), .02 + rnd() * .06, mix(hue)); } }
      if (Math.abs(ball.x) > X) { ball.x = Math.sign(ball.x) * X; ball.vx *= -.92; if (v > .8) strike(ball.x, ball.y, -1, v); } if (ball.y < Y0 || ball.y > Y1) { ball.y = clamp(ball.y, Y0, Y1); ball.vy *= -.92; if (v > .8) strike(ball.x, ball.y, -1, v); }
      PARTS.forEach((p, i) => { const a = p.a || 0, C = Math.cos(a), S = Math.sin(a), dx = ball.x - p.x, dy = ball.y - p.y; let nx, ny, d, lim = R; if (p.r) { d = Math.hypot(dx, dy) || 1e-3; nx = dx / d; ny = dy / d; lim = R + p.r; } else { const lx = dx * C + dy * S, ly = -dx * S + dy * C, ex = lx - clamp(lx, -p.w / 2, p.w / 2), ey = ly - clamp(ly, -p.h / 2, p.h / 2); d = Math.hypot(ex, ey); if (d < 1e-4) { const ox = p.w / 2 - Math.abs(lx), oy = p.h / 2 - Math.abs(ly); if (ox < oy) { nx = Math.sign(lx) * C; ny = Math.sign(lx) * S; d = -ox; } else { nx = -Math.sign(ly) * S; ny = Math.sign(ly) * C; d = -oy; } } else { nx = (ex * C - ey * S) / d; ny = (ex * S + ey * C) / d; } }
        if (d >= lim) return; ball.x += nx * (lim - d); ball.y += ny * (lim - d); const vn = ball.vx * nx + ball.vy * ny; if (vn < 0) { ball.vx -= 1.94 * vn * nx; ball.vy -= 1.94 * vn * ny; if (vn < -.5) strike(ball.x - nx * R, ball.y - ny * R, i, -vn); } });
    }
  }
  const clear = () => { wall.clear(paint); hits = []; total = played = 0; got = new Set(); replay = -1; ball = { x: -.9, y: 2.9, vx: 0, vy: 0 }; rings = []; auto = 0; };
  const shoot = (vx, vy) => { const v = Math.hypot(vx, vy), m = Math.min(17, v) / (v || 1); ball.vx = vx * m; ball.vy = vy * m; quiet = 0; replay = -1; sound.air({ gain: .16, len: .25, freq: 900 }); };
  function draw() {
    wall.clear(); wall.stamp(paint);
    rings.forEach(r => { const u = r.t / .7; c.strokeStyle = r.color; c.globalAlpha = 1 - u; c.lineWidth = .12 * (1 - u) + .02; c.beginPath(); c.arc(r.x, r.y, .3 + u * 1.3, 0, 7); c.stroke(); c.globalAlpha = 1; });
    if (pull) { const dx = pull.x - pull.at.x, dy = pull.y - pull.at.y, L = Math.min(3, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); if (L > .3) { for (let i = 1; i <= 9; i++) disc(c, ball.x + Math.cos(a) * i * L * .34, ball.y + Math.sin(a) * i * L * .34, .1 - i * .007, mix(hue)); c.strokeStyle = '#fff'; c.lineWidth = .05; path(c, [[ball.x, ball.y], [ball.x - Math.cos(a) * L * .5, ball.y - Math.sin(a) * L * .5]]); c.stroke(); } }
    const glow = 1 + (still ? 0 : .08 * Math.sin(time * 4)), idle = !hits.length && !pull; if (idle) { c.strokeStyle = mix(time * .6); c.lineWidth = .06; c.beginPath(); c.arc(ball.x, ball.y, .5 * glow + .1, 0, 7); c.stroke(); }
    disc(c, ball.x, ball.y, R * 1.22, '#101a3a'); disc(c, ball.x, ball.y, R * glow, '#fff');
  }
  return {
    group, half: 6.6, height: 12, picture: art.tex, again: { label: 'Clear wall', run: clear }, get show() { return on ? 1.22 : 0; },
    enter() { on = true; }, leave() { on = false; pull = null; },
    pointer(type, p) {
      if (type === 'down') { if (auto) clear(); pull = { x: p.x, y: p.y, at: { ...p } }; auto = 0; } if (type === 'move' && pull) { pull.at = { ...p }; return true; }
      if (type === 'up' && pull) { const dx = pull.x - p.x, dy = pull.y - p.y; pull = null; if (Math.hypot(dx, dy) > .35) shoot(dx * 5.4, dy * 5.4); } if (type === 'out') pull = null;
      if (type === 'tap') { const dx = p.x - ball.x, dy = p.y - ball.y, d = Math.hypot(dx, dy) || 1; shoot(dx / d * 11, dy / d * 11); } // a tap sends the ball there
      return false;
    },
    demo() { if (hits.length) return; auto = .001; sweep([[-4, 3], [1, 6], [3, 8.5], [-2, 9], [0, 5]], 9); },
    finish() { auto = 0; PARTS.forEach((p, i) => { hue += .7; blot(p.x, p.y, .85, mix(hue), 26); fill(p, mix(hue)); if (!got.has(i)) { got.add(i); hits.push({ x: p.x, y: p.y, n: SCALE[clamp(Math.floor(p.y / 11.3 * SCALE.length), 0, 9)], color: mix(hue) }); } }); total = Math.max(total, hits.length); played = total; if (!still) replay = 0; },
    update(dt, beam, current) {
      time += dt; const live = current && on; if (live) { fly(dt); if (auto) { const a = auto; auto += dt; if (a < 1 && auto >= 1) shoot(9, 14); if (a < 5 && auto >= 5) shoot(-15, -6); if (a > 9) auto = 0; } }
      const v = Math.hypot(ball.vx, ball.vy); quiet = v < 1.6 && !pull ? quiet + dt : 0; rings.forEach(r => { r.t += dt; }); rings = rings.filter(r => r.t < .7);
      if (got.size >= NEED && replay < 0 && quiet > .8 && hits.length && played !== total) { replay = 0; played = total; tunes++; } // enough paint: play the visitor's hits back as a tune
      if (replay >= 0 && live) { const a = Math.floor(replay / .2), list = hits.slice(-18); replay += dt; const b = Math.floor(replay / .2); if ((b > a || replay === dt) && list[b]) { const h = list[b]; sound.note(h.n, { gain: .26 }); rings.push({ ...h, t: 0 }); } if (b > list.length) replay = -1; }
      if (wall.tick(dt, group, live, v > .05 || rings.length > 0 || !!pull || replay >= 0 || (!hits.length && !still))) draw();
    },
    state: () => ({ done: got.size >= NEED && !auto, hits: hits.length, total, tunes, parts: got.size, ball: [+ball.x.toFixed(1), +ball.y.toFixed(1)] }),
  };
}
