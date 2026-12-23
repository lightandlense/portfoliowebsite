// Gizmo Factory: turn cardboard blocks so the projected ball reaches the loading door.
import { T, facade, maker, M, bake, picture, wallArt, say, disc, ease, lerp, clamp, path } from '../kit.js';
import { SCALE } from '../sound.js';
import { R, DOOR, CHUTE, SPRING, BUMPER, BELT, START, SOLVED, drop, step } from './gizmo-level.js';

const W = 1.9, H = .62, KNOB = 1.42, COLORS = { route: '#c8372d', bounce: '#efc21f' };
const marker = (color, bits) => picture(380, 124, (c, w, h) => { // cardboard with a printed 4x4 marker, like the real blocks
  c.fillStyle = '#c69a68'; c.fillRect(0, 0, w, h); c.fillStyle = '#b0854f'; for (let x = 0; x < w; x += 9) c.fillRect(x, 0, 2, h); c.fillStyle = color; c.fillRect(9, 9, w - 18, h - 18); c.fillStyle = '#ffffff1c'; c.fillRect(9, 9, w - 18, 22);
  c.fillStyle = '#f4f0e6'; c.fillRect(w / 2 - 48, 14, 96, 96); c.fillStyle = '#14161a'; c.fillRect(w / 2 - 40, 22, 80, 80); c.fillStyle = '#f4f0e6'; bits.forEach((b, i) => { if (b === '1') c.fillRect(w / 2 - 27 + (i % 4) * 13.5, 35 + (i >> 2) * 13.5, 13.7, 13.7); }); });
const sheet = new Image(); sheet.src = 'img/gizmo-sprites.png'; const NAMES = ['pipe', 'red', 'blue', 'yellow', 'beach', 'spring', 'spring1', 'spring2', 'spring3', 'bump', 'bumpOn', 'belt1', 'belt2', 'belt3', 'belt4', 'belt5'];
const sprite = (c, name, x, y, size, angle = 0) => { if (!sheet.complete || !sheet.naturalWidth) return; const i = NAMES.indexOf(name); c.save(); c.translate(x, y); c.rotate(angle); c.scale(1, -1); c.drawImage(sheet, (i % 4) * 192, (i >> 2) * 192, 192, 192, -size / 2, -size / 2, size, size); c.restore(); };

export function create({ sound, still, sweep }) {
  const group = new T.Group(), wall = wallArt(), { art, c } = wall, fixed = new T.Group(); group.add(fixed);
  const k = maker(fixed), brick = facade('#a87a62', { brick: true, art }), plain = facade('#a06a52', { brick: true }), steel = facade('#8d9094', { art }), panes = [0, 1, 2, 3, 4, 5].map(() => new T.MeshBasicMaterial({ color: '#1a222a' })), dockIn = new T.MeshBasicMaterial({ color: '#54371c' });
  k.box(13, 9, 8, brick, 0, 0, -4); [-4.33, 0, 4.33].forEach((x, i) => { k.plate([[-2.16, 0], [2.16, 0], [2.16, 2.6]], 8, plain, x, 9, -8); k.box(4.4, .16, 8.3, M.iron, x, 8.98, -4); const g = k.plate([[-.7, .35], [1.7, .35], [1.7, 1.9]], .06, panes[3 + i], x, 9.1, .01); g.userData.live = true; });
  [-4.4, 0, 4.4].forEach((x, i) => { const g = k.box(2.8, 1.9, .06, panes[i], x, 5.96, .01); g.userData.live = true; for (let j = 0; j < 6; j++) k.box(.06, 1.9, .1, M.iron, x - 1.4 + j * .56, 5.96, .05); for (const y of [.63, 1.26]) k.box(2.8, .05, .1, M.iron, x, 5.96 + y, .05); k.box(3.1, .2, .5, steel, x, 5.76, .2); k.box(3.1, .24, .22, M.stone, x, 7.86, .08); });
  k.box(1.5, 15, 1.5, plain, -5.2, 0, -3); k.box(1.8, .5, 1.8, M.stone, -5.2, 14.6, -3); for (const y of [11.6, 13]) k.box(1.62, .14, 1.62, M.iron, -5.2, y, -3);
  k.box(3.4, 1.4, 1.1, facade('#77746e', { art }), DOCK.x, 0, .45); for (let i = 0; i < 7; i++) k.box(.24, .22, .04, i % 2 ? M.iron : new T.MeshStandardMaterial({ color: '#d9b23c' }), DOCK.x - 1.5 + i * .5, 1.12, 1.02); k.box(3.3, .2, .3, steel, DOOR.x, 4.2, .1); for (const s of [-1.55, 1.55]) k.box(.2, 2.9, .3, steel, DOOR.x + s, 1.4, .1);
  const inside = k.box(2.9, 2.8, .05, dockIn, DOOR.x, 1.4, .015); inside.userData.live = true;
  k.add(new T.CylinderGeometry(.16, .16, 5.2, 12), steel, 6.2, 11 - 2.3, .3); k.add(new T.CylinderGeometry(.16, .16, 1.4, 12), steel, -6.25, 8.2, .25);
  bake(fixed);
  /* roll-up door: slats slide up behind the housing and wind onto the roll inside it */
  const TOP = 4.17, slats = []; { const g = maker(group), m = facade('#6a757d'), bar = facade('#4d565d'); for (let i = 0; i < 10; i++) { const o = g.box(2.9, .27, .08, i ? m : bar, DOOR.x, 0, .08); o.userData.y = 1.545 + i * .29; slats.push(o); } g.box(3.3, .44, .5, steel, DOOR.x, TOP, .2); g.box(3.4, .07, .56, M.iron, DOOR.x, TOP + .42, .2); }
  const knobMat = new T.MeshStandardMaterial({ color: '#f4efe2', roughness: .5 }), face = { route: marker(COLORS.route, [...'1001011000101101']), bounce: marker(COLORS.bounce, [...'0110110101001010']) };
  const blocks = START.map(b => { const g = new T.Group(), side = new T.MeshStandardMaterial({ color: '#b98f5e', roughness: .95 }), front = new T.MeshStandardMaterial({ map: face[b.kind], roughness: .85, emissive: '#fff', emissiveMap: face[b.kind], emissiveIntensity: .35 }), m = new T.Mesh(new T.BoxGeometry(W, H, .42), [side, side, side, side, front, side]); m.position.z = .3; m.castShadow = true; g.add(m); const kn = maker(g); kn.box(.42, .06, .06, M.iron, W / 2 + .2, -.03, .3).castShadow = false; const ball = kn.add(new T.SphereGeometry(.17, 16, 12), knobMat, KNOB, 0, .34); ball.userData.live = true; group.add(g); return { ...b, g }; });

  let on = false, ball = null, wait = .6, won = 0, grab = null, demo = 0, time = 0, puffs = [], squash = 0, bump = 0, touched = false, acted = false, rolled = [];
  const reset = () => { START.forEach((s, i) => Object.assign(blocks[i], s)); won = 0; ball = null; wait = .5; demo = 0; rolled = []; };
  const near = p => { for (const b of blocks) if (Math.hypot(p.x - b.x - KNOB * Math.cos(b.a), p.y - b.y - KNOB * Math.sin(b.a)) < .55) return { b, turn: true }; for (const b of blocks) { const dx = p.x - b.x, dy = p.y - b.y, lx = dx * Math.cos(b.a) + dy * Math.sin(b.a), ly = -dx * Math.sin(b.a) + dy * Math.cos(b.a); if (Math.abs(lx) < W / 2 + .2 && Math.abs(ly) < H / 2 + .35) return { b, dx, dy }; } return null; };
  const TONE = { route: 2, bounce: 7, bumper: 5, spring: 4, ledge: 0, floor: 1 };
  const heard = e => { puffs.push({ ...e, t: 0 }); if (e.kind === 'spring') { squash = 1; sound.slide(170, 620, { len: .28, gain: .14 }); } else if (e.kind === 'route' || e.kind === 'bounce') { sound.hit({ freq: e.kind === 'bounce' ? 420 : 240, q: 2.5, gain: Math.min(.7, e.v * .1), len: .09 }); sound.note(SCALE[TONE[e.kind]], { gain: .16, len: .6 }); } else { if (e.kind === 'bumper') bump = 1; sound.note(SCALE[TONE[e.kind]] / 2, { gain: Math.min(.2, e.v * .04), len: .4 }); } };
  const win = () => { won = .001; for (let i = 0; i < 6; i++) { sound.note(SCALE[i + 2], { delay: .25 + i * .22, gain: .24 }); } for (let i = 0; i < 12; i++) sound.hit({ freq: 520 + (i % 3) * 90, q: 2, len: .06, gain: .22, delay: .15 + i * .11 }); };

  function draw() {
    wall.clear(); c.lineCap = c.lineJoin = 'round'; const run = still ? 0 : time;
    /* belt */ for (let i = 0; i < 4; i++) { const x = BELT.x0 + .95 + i * 1.87; c.save(); c.beginPath(); c.rect(x - .95, 0, 1.9, .5); c.clip(); sprite(c, `belt${5 - Math.floor(run * 7) % 5}`, x, .17, 3.5); c.restore(); }
    c.strokeStyle = '#ffcf7a'; c.lineWidth = .05; c.strokeRect(BELT.x0, .02, BELT.x1 - BELT.x0 - .02, .32); for (let i = 0; i < 12; i++) { const u = 1 - ((i / 12 + run * .06) % 1), x = BELT.x0 + .2 + u * 7; path(c, [[x + .1, .08], [x, .18], [x + .1, .28]]); c.stroke(); }
    sprite(c, ['spring', 'spring1', 'spring2', 'spring3'][Math.min(3, Math.ceil(squash * 3))], SPRING.x, .48, 1.95); sprite(c, bump > .1 ? 'bumpOn' : 'bump', BUMPER.x, BUMPER.y, (BUMPER.r * 2 + .06) * (1 + .12 * bump));
    sprite(c, 'pipe', CHUTE.x, 8.25, 1.35, Math.PI);
    if (!won) { /* goal marks around the door */ c.strokeStyle = '#f6d64a'; c.lineWidth = .07; c.setLineDash([.3, .2]); c.lineDashOffset = -run * .5; c.strokeRect(DOOR.x - 1.72, 1.5, 3.44, 3); c.setLineDash([]); say(c, 'BALL IN HERE', DOOR.x, 4.92, .34, '#f6d64a', { weight: 800 }); }
    /* turning guide on the yellow block until someone moves it */
    if (!touched && !won) { const b = blocks[1], a = b.a, s = .5 + .5 * Math.sin(run * 3); c.strokeStyle = `rgba(255,244,214,${.4 + .5 * s})`; c.lineWidth = .07; c.beginPath(); c.arc(b.x, b.y, KNOB, a - .15, a - .75, true); c.stroke(); const e = a - .75, X = b.x + KNOB * Math.cos(e), Y = b.y + KNOB * Math.sin(e); c.beginPath(); c.moveTo(X + .2 * Math.cos(e + 2.4 - .4), Y + .2 * Math.sin(e + 2.4 - .4) + .12); c.lineTo(X, Y); c.lineTo(X + .24 * Math.cos(e), Y + .24 * Math.sin(e) + .06); c.stroke(); }
    if (won) { // the line across the factory starts and carries balls to the door
      const g = ease(won / 1.6); c.strokeStyle = '#ffcf7a'; c.lineWidth = .1; c.beginPath(); c.moveTo(6.2, 5.3); c.lineTo(lerp(6.2, -6.2, g), 5.3); c.stroke(); for (const [x, y, r, d, n] of [[-5.1, 4.2, .72, 1, 12], [-3.95, 3.62, .46, -1.57, 8], [-4.9, 2.2, .9, -.8, 15]]) { const q = ease(won - .5); if (!q) continue; c.save(); c.translate(x, y); c.rotate(run * d); c.scale(q, q); c.strokeStyle = '#e8743b'; c.lineWidth = .1; c.beginPath(); for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, rr = (i % 4 < 2) ? r : r * .84; c.lineTo(rr * Math.cos(a), rr * Math.sin(a)); } c.closePath(); c.stroke(); c.beginPath(); c.arc(0, 0, r * .3, 0, 7); c.stroke(); for (let i = 0; i < 5; i++) { const a = i * 1.257; c.beginPath(); c.moveTo(r * .3 * Math.cos(a), r * .3 * Math.sin(a)); c.lineTo(r * .7 * Math.cos(a), r * .7 * Math.sin(a)); c.stroke(); } c.restore(); }
      if (won > 1.4) for (let i = 0; i < 6; i++) { const u = ((run * .11 + i / 6) % 1), x = 6.4 - u * 12.8; sprite(c, ['red', 'yellow', 'blue', 'beach'][i % 4], x, 5.62, .58, u * 40); }
    }
    puffs.forEach(p => { const u = p.t / .4; c.strokeStyle = `rgba(255,240,205,${1 - u})`; c.lineWidth = .06 * (1 - u) + .01; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + p.x; c.beginPath(); c.moveTo(p.x + (.34 + u * .3) * Math.cos(a), p.y + (.34 + u * .3) * Math.sin(a)); c.lineTo(p.x + (.42 + u * .55) * Math.cos(a), p.y + (.42 + u * .55) * Math.sin(a)); c.stroke(); } });
    if (ball && !ball.won) { rolled.forEach(([x, y], i) => disc(c, x, y, R * .55 * i / rolled.length, `rgba(255,120,90,${.28 * i / rolled.length})`)); sprite(c, 'red', ball.x, ball.y, R * 2.34, ball.spin); }
  }
  return {
    group, half: 6.6, height: 12, picture: art.tex, again: { label: 'Reset', run: () => { reset(); touched = acted = true; } }, get show() { return on ? .6 : 0; },
    enter() { on = true; }, leave() { on = false; grab = null; },
    pointer(type, p) {
      if (type === 'move') { if (grab) { const b = grab.b; if (grab.turn) b.a = Math.atan2(p.y - b.y, p.x - b.x); else { b.x = clamp(p.x - grab.dx, -5.2, 5); b.y = clamp(p.y - grab.dy, .9, 5); } return true; } return !!near(p); }
      if (type === 'down') { if (demo) reset(); grab = near(p); if (grab) { touched = acted = true; if (won > 3) { won = 0; ball = null; wait = .3; } } }
      if (type === 'up' || type === 'out') { if (grab) sound.hit({ freq: 300, q: 2, gain: .3, len: .07 }); grab = null; }
      if (type === 'tap') { const n = near(p); if (n) n.b.a -= Math.PI / 12; }
    },
    demo() { if (touched || won) return; demo = .001; sweep([[-3, 5], [2, 2.2], [1.4, 1.9], [4.5, 3]], 6); },
    finish() { SOLVED.forEach((s, i) => Object.assign(blocks[i], s)); touched = true; demo = 0; ball = null; if (!won) win(); if (still) won = 9; },
    update(dt, beam, current) {
      time += dt; if (current && !on) on = true; const live = current && on;
      if (demo) { demo += dt; blocks[1].a = lerp(START[1].a, SOLVED[1].a, ease((demo - 1.6) / 1.4)); if (demo > 13) reset(); }
      if (live && (!still || acted)) {
        if (ball) { step(ball, blocks, dt); ball.events.forEach(heard); rolled.push([ball.x, ball.y]); if (rolled.length > 16) rolled.shift(); if (ball.won) { if (!won) win(); ball = null; wait = 2.4; rolled = []; } else if (ball.age > 10 || ball.rest > .8) { ball = null; wait = .5; rolled = []; } }
        else if ((wait -= dt) < 0) { ball = drop(); sound.slide(300, 190, { len: .16, gain: .08 }); }
      }
      if (won) won += dt; squash = Math.max(0, squash - dt * 5); bump = Math.max(0, bump - dt * 4); puffs.forEach(p => { p.t += dt; }); puffs = puffs.filter(p => p.t < .4);
      for (const b of blocks) { b.g.position.set(b.x, b.y, grab && grab.b === b ? .22 : 0); b.g.rotation.z = b.a; }
      const open = ease((won - .1) / 1.5); slats.forEach(o => { o.position.y = o.userData.y + open * 2.72; o.visible = o.position.y < TOP + .24; }); dockIn.color.set('#54371c').lerp(new T.Color('#ffc873'), Math.max(open, on ? .35 : 0));
      [0, 1, 2, 5, 4, 3].forEach((p, i) => panes[p].color.set('#1a222a').lerp(new T.Color(['#ffb95c', '#ffd98a', '#f58a4a'][i % 3]), won ? ease((won - .5 - i * .24) * 4) * (.88 + .12 * Math.sin(time * 2 + i)) : 0));
      if (wall.tick(dt, group, live, !still || acted || !sheet.complete)) draw();
    },
    state: () => ({ done: won > 0 && !demo, won: +won.toFixed(1), ball: ball && [+ball.x.toFixed(1), +ball.y.toFixed(1)], blocks: blocks.map(b => [b.x, b.y, +b.a.toFixed(2)]) }),
  };
}
const DOCK = { x: 4.7 };
