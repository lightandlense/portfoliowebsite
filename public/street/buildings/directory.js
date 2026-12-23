// The last building: every lit window is a project. Not a game.
import { T, facade, maker, M, artState, VIEW, clamp } from '../kit.js';
import { DIRECTORY } from '../data.js';
import { SCALE } from '../sound.js';
const S = 84, ROWS = Math.ceil(DIRECTORY.length / 2), RH = 1.27, Y0 = 3.85, CW = 5.35, PH = .98, CX = [-2.88, 2.88];
export const cell = i => ({ x: CX[i < ROWS ? 0 : 1], y: Y0 + (ROWS - 1 - (i % ROWS)) * RH, w: CW, h: PH }); // y is the bottom of the pane

export function create({ sound, still, sweep, openEntry, openList }) {
  const group = new T.Group(), canvas = document.createElement('canvas'), c = canvas.getContext('2d'); canvas.width = 13.2 * S; canvas.height = 16.2 * S;
  const art = artState(canvas), { box, plate } = maker(group), stone = facade('#b9b3a6', { art }), dark = facade('#6c6a66'), pane = facade('#30363a', { art, roughness: .4 }), trim = facade('#4a4f55');
  art.u.uR.value = 99;
  const holes = Array.from({ length: ROWS * 2 }, (_, i) => { const w = cell(i); return new T.Path([[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([a, b]) => new T.Vector2(w.x + a * w.w / 2, w.y + b * w.h))); });
  holes.push(new T.Path([[-1.5, .001], [1.5, .001], [1.5, 2.7], [-1.5, 2.7]].map(p => new T.Vector2(...p))));
  plate([[-6.1, 0], [6.1, 0], [6.1, 14.3], [-6.1, 14.3]], .5, stone, 0, 0, -.5, holes);
  box(12, 14.2, .1, pane, 0, 0, -.42); box(12.2, 14.3, 8, dark, 0, 0, -4.6);
  for (let r = 0; r <= ROWS; r++) box(12.2, .1, .22, trim, 0, Y0 - .23 + r * RH, .08);
  for (const x of [-5.95, 0, 5.95]) box(x ? .3 : .22, 10.4, .34, trim, x, 3.6, .12);
  box(4.4, .22, 1.7, trim, 0, 2.95, .8); for (const x of [-1.5, 0, 1.5]) box(.08, 2.7, .1, M.iron, x, 0, -.3); // canopy and door
  box(12.6, .3, .8, trim, 0, 14.2, .1); box(.1, 3, .1, M.iron, 4.6, 14.5, -2); box(3, 1.2, 2, dark, -3.4, 14.5, -3);
  const lit = DIRECTORY.map(() => still ? 1 : 0); let hover = -1, dirty = true, t = still ? 9 : -1, rung = 0;
  const at = p => p ? DIRECTORY.findIndex((_, i) => { const w = cell(i); return Math.abs(p.x - w.x) < w.w / 2 + .1 && p.y > w.y - .15 && p.y < w.y + w.h + .15; }) : -1;
  function draw() {
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, canvas.width, canvas.height); c.textBaseline = 'middle';
    c.fillStyle = '#ffd9954d'; c.fillRect((-1.5 - VIEW.x0) * S, (VIEW.y1 - 2.7) * S, 3 * S, 2.7 * S);
    DIRECTORY.forEach((d, i) => {
      const w = cell(i), k = lit[i], x = (w.x - w.w / 2 - VIEW.x0) * S, y = (VIEW.y1 - w.y - w.h) * S, W = w.w * S, H = w.h * S, on = i === hover; if (k <= 0) return;
      c.globalAlpha = k; const g = c.createLinearGradient(0, y, 0, y + H); const warm = d.page ? ['#cfe0dc', '#93b3b0'] : ['#ffe0a3', '#e2a657']; g.addColorStop(0, on ? '#fffaf0' : warm[0]); g.addColorStop(1, on ? '#ffe7ba' : warm[1]); c.fillStyle = g; c.fillRect(x, y, W, H);
      c.fillStyle = '#1a1512'; c.font = `700 ${.5 * S}px Archivo, Arial, sans-serif`; const fit = Math.min(1, (W - .5 * S) / c.measureText(d.title).width); c.save(); c.translate(x + .25 * S, y + H * .53); c.scale(fit, 1); c.fillText(d.title, 0, 0); c.restore(); c.globalAlpha = 1;
    });
    art.tex.needsUpdate = true; dirty = false;
  }
  document.fonts?.load('700 40px Archivo').then(() => { dirty = true; }, () => {});
  return {
    group, half: 6.3, height: 14.6, show: 1.25,
    enter() { if (t < 0) t = 0; }, leave() { hover = -1; dirty = true; },
    pointer(type, p) { const i = type === 'out' ? -1 : at(p); if (i !== hover) { hover = i; dirty = true; if (i >= 0) sound.note(SCALE[i % 10], { gain: .1, len: .4 }); } if (type === 'tap' && i >= 0) setTimeout(openEntry, 80, DIRECTORY[i]); return i >= 0; },
    demo() { sweep([[-3, 12], [3, 9], [0, 7]], 6); }, finish() { openList(); },
    update(dt, beam, current) {
      art.u.uX.value = group.position.x;
      if (t >= 0 && t < 3) { t += dt; lit.forEach((v, i) => { const k = clamp((t - .15 - (i % ROWS) * .12 - (i >= ROWS ? .25 : 0)) / .18); if (k !== v) { lit[i] = k; dirty = true; } }); while (rung < ROWS && t > .15 + rung * .12) sound.note(SCALE[9 - rung++], { gain: .12, len: .5 }); }
      if (dirty && (current || t < 0)) draw();
    },
    state: () => ({ lit: lit.filter(v => v === 1).length, hover, done: lit.every(v => v === 1) }),
  };
}
