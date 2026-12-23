// Tonightly: tap what you feel like, posters go dark until one film is left, then it plays across the front.
import { T, facade, maker, M, bake, wallArt, say, clamp, ease, lerp, picture } from '../kit.js';
import { SCALE } from '../sound.js';
import { FILMS, narrow, signsFor } from './films.js';

const PW = 1.72, PH = 2.3, POS = [...[-4.5, -2.25, 0, 2.25, 4.5].map(x => [x, 6.85]), ...[-3, -1, 1, 3].map(x => [x * 1.06, 9.45])], ASK = 'WHAT SHOULD WE WATCH TONIGHT?', GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const SIGN = { x: [-3.95, 0, 3.95], y: 2.75, w: 3.7, h: .98 };

export function create({ sound, still, sweep }) {
  const group = new T.Group(), wall = wallArt(80), { art, c } = wall, fixed = new T.Group(); group.add(fixed); art.u.uGain.value = 1.2;
  const k = maker(fixed), pink = facade('#c08a76', { art }), side = facade('#8f6256'), wine = facade('#6a2f3a'), gold = new T.MeshStandardMaterial({ color: '#d1a24a', roughness: .35, metalness: .55 });
  k.box(12.8, 10.9, .6, pink, 0, 0, -.3); k.box(12.7, 10.8, 7.6, side, 0, 0, -4.4); k.box(9.2, 1.7, .6, pink, 0, 10.9, -.3); k.box(9.1, 1.6, 6, side, 0, 10.9, -3.6); k.box(5, 1.5, .6, pink, 0, 12.6, -.3); k.box(4.9, 1.4, 5, side, 0, 12.6, -3.1);
  for (const [w, y] of [[13.1, 10.9], [9.5, 12.6], [5.3, 14.1]]) { k.box(w, .2, 1, M.stone, 0, y - .02, -.2); } for (const s of [-1, 1]) for (const [x, y, h] of [[6.15, 5.3, 5.5], [4.35, 11.1, 1.4], [2.25, 12.8, 1.2]]) k.box(.22, h, .22, wine, s * x, y, .08); k.add(new T.TorusGeometry(.46, .09, 10, 32), gold, 0, 13.35, .08);
  /* marquee and doors */
  k.box(12, 1.45, 2.2, wine, 0, 3.72, 1.1); k.box(12.2, .12, 2.4, gold, 0, 5.14, 1.1); k.box(12.2, .12, 2.4, gold, 0, 3.64, 1.1); for (const x of [-4.5, -1.6, 1.6, 4.5]) { k.box(.3, 3.7, .3, pink, x, 0, .1); } for (const x of [-3.05, 3.05]) { k.box(2.5, 3.1, .06, M.glass, x, .4, .02); k.box(2.7, .35, .2, wine, x, 0, .08); } k.box(1.3, 2.2, .06, M.glass, -5.4, .8, .02); k.box(1.3, 2.2, .06, M.glass, 5.4, .8, .02); bake(fixed);
  const inner = new T.MeshBasicMaterial({ color: '#5d3a22' }), lobby = maker(group).box(3, 3.4, .04, inner, 0, 0, .01); lobby.castShadow = false;
  const leaves = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * 1.45, 0, .12); const m = maker(g); m.box(1.42, 3.3, .08, wine, -s * .72, .02, 0); m.box(1, 2.2, .05, M.glass, -s * .72, .8, .05); m.box(.06, .9, .12, gold, -s * 1.28, 1.1, .1); bake(g); group.add(g); return g; });
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(.075, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), 62), m4 = new T.Matrix4(); for (let i = 0; i < 62; i++) bulbs.setMatrixAt(i, m4.makeTranslation(-5.85 + (i % 31) * .39, i < 31 ? 5.0 : 3.86, 2.26)); bulbs.setColorAt(0, new T.Color('#fff')); group.add(bulbs);
  const spill = new T.Mesh(new T.PlaneGeometry(5, 5), new T.MeshBasicMaterial({ color: '#ffc27a', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: picture(128, 128, g => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, '#fff'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.beginPath(); g.moveTo(42, 0); g.lineTo(86, 0); g.lineTo(128, 128); g.lineTo(0, 128); g.fill(); }) })); spill.rotation.x = -Math.PI / 2; spill.position.set(0, .18, 2.8); group.add(spill);
  const panel = (w, h, pw, ph, x, y, z) => { const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph; const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, color: '#e6ded0' })); mesh.position.set(x, y, z); group.add(mesh); return { g: cv.getContext('2d'), t, mesh, w: pw, h: ph }; };
  const board = panel(11.5, .95, 1380, 114, 0, 4.42, 2.23), signs = SIGN.x.map(x => panel(SIGN.w, SIGN.h, 444, 118, x * .985, SIGN.y + .06, 2.05)); { const m = maker(group), hang = new T.Group(); group.add(hang); const h = maker(hang); for (const x of SIGN.x) for (const s of [-1.5, 1.5]) h.box(.04, .4, .04, M.iron, x + s, 3.3, 2); bake(hang); }

  let on = false, left = [...FILMS], asked = [], offer = [], dark = {}, film = null, play = 0, time = 0, auto = 0, line = '', from = '', goal = ASK, flip = 0, hover = -1, turn = 0, flash = [0, 0, 0], shown = -1;
  const drawSigns = () => signs.forEach((s, i) => { const { g, w, h } = s, a = offer[i]; s.mesh.visible = !!a; if (!a) return; g.fillStyle = hover === i ? '#fff3d2' : '#f1e2bd'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a2f3a'; g.lineWidth = 7; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#2a1418'; g.font = '760 49px Archivo, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a.text, w / 2, h / 2 + 3, w - 40); s.t.needsUpdate = true; });
  const drawBoard = () => { const { g, w, h } = board; g.fillStyle = '#f7edd2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9c99f'; g.lineWidth = 2; for (const y of [18, h - 14]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = '#1d1416'; g.font = '800 72px Archivo, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = line.length, step = Math.min(43, (w - 60) / n); [...line].forEach((ch, i) => g.fillText(ch, w / 2 + (i - (n - 1) / 2) * step, h / 2 + 6, step * 1.02)); board.t.needsUpdate = true; };
  const post = text => { from = line.padEnd(text.length).slice(0, Math.max(text.length, line.length)); goal = text; flip = still ? 99 : .001; if (still) { line = text; drawBoard(); } };
  const reset = (next = true) => { if (next) turn++; left = [...FILMS]; asked = []; film = null; play = 0; auto = 0; post(ASK); offer = signsFor(left, [], turn); drawSigns(); };
  const choose = a => { if (!a || film || later > 0) return; flash[Math.max(0, offer.indexOf(a))] = 1; asked.push(a); left = narrow(left, a); sound.hit({ freq: 900, q: 3, len: .05, gain: .4 }); post(a.text.toUpperCase()); offer = left.length > 1 ? signsFor(left, asked, turn) : []; setLater(); };
  let later = 0; const setLater = () => { later = still ? .001 : .55; if (still) { drawSigns(); later = 0; } if (left.length === 1 || !offer.length) { film = left[0]; play = 0; left = [film]; } };
  line = ASK; drawBoard(); offer = signsFor(left); drawSigns();
  const spot = p => p && p.y > SIGN.y - .75 && p.y < SIGN.y + .75 ? SIGN.x.findIndex((x, i) => offer[i] && Math.abs(p.x - x * 1.05) < 1.95) : -1;

  const shape = () => { c.beginPath(); c.rect(-6.4, 5.28, 12.8, 5.62); c.rect(-4.6, 10.9, 9.2, 1.7); c.rect(-2.5, 12.6, 5, 1.5); };
  function poster(f, i, a) { const [x, y] = POS[i]; c.save(); c.translate(x, y); c.globalAlpha = a; c.fillStyle = '#e9ddc0'; c.fillRect(-PW / 2 - .06, -PH / 2 - .06, PW + .12, PH + .12); c.beginPath(); c.rect(-PW / 2, -PH / 2, PW, PH); c.clip(); c.save(); c.translate(0, .16); c.scale(1.95, 1.95); f.scene(c, 2.2 + i * .7); c.restore(); c.fillStyle = '#17131a'; c.fillRect(-PW / 2, -PH / 2, PW, .47); const w = f.title.split(' '), cut = w.length > 2 ? Math.ceil(w.length / 2) : 9; say(c, w.slice(0, cut).join(' '), 0, -PH / 2 + (w.length > cut ? .32 : .235), .19, '#fff3d6', { max: PW - .14, weight: 800 }); if (w.length > cut) say(c, w.slice(cut).join(' '), 0, -PH / 2 + .13, .19, '#fff3d6', { max: PW - .14, weight: 800 }); c.restore(); }
  function draw() {
    wall.clear(); const run = still ? 1.4 : time, big = film ? ease((play - 1.7) / 1.2) : 0;
    if (big < 1) FILMS.forEach((f, i) => { const a = (1 - (dark[f.title] || 0)) * (1 - big); if (a > .01) { poster(f, i, a); if (film === f && play < 1.8) { c.strokeStyle = '#ffd98a'; c.lineWidth = .1; c.strokeRect(POS[i][0] - PW / 2 - .12, POS[i][1] - PH / 2 - .12, PW + .24, PH + .24); } } });
    if (big > 0) { const i = FILMS.indexOf(film), [x, y] = POS[i]; c.save(); if (big < 1) { c.beginPath(); c.rect(lerp(x - PW / 2, -6.4, big), lerp(y - PH / 2, 5.28, big), lerp(PW, 12.8, big), lerp(PH, 8.82, big)); c.clip(); } shape(); c.clip(); c.translate(0, 8.7); c.scale(8.2, 8.2); film.scene(c, run); c.restore(); if (play > 3.2 || still) { const w = 7.4; c.fillStyle = '#17131ae0'; c.fillRect(-w / 2, 5.28, w, .8); say(c, `${film.title}  ${film.mins} MIN`, 0, 5.68, .46, '#fff3d6', { max: w - .4, weight: 800 }); } }
  }
  return {
    group, half: 6.7, height: 14.4, picture: art.tex, again: { label: 'Ask again', run: () => { reset(); } }, get show() { return on ? 1.38 : 0; },
    enter() { on = true; }, leave() { on = false; hover = -1; },
    pointer(type, p) { const i = type === 'out' ? -1 : spot(p); if (type === 'move' && i !== hover) { hover = i; drawSigns(); } if (type === 'out' && hover >= 0) { hover = -1; drawSigns(); } if (type === 'tap') { const a = i >= 0 && offer[i]; if (auto) { const film0 = film; reset(false); later = 0; if (!film0 && a) choose(a); } else choose(a); } return i >= 0; },
    demo() { if (asked.length || film) return; auto = .001; sweep([[-4, 3], [-4, 3], [0, 3], [0, 8]], 7); },
    finish() { auto = 0; if (!film) { later = 0; while (!film) { choose(offer[0]); later = 0; } drawSigns(); } if (still) { post('NOW SHOWING'); play = 9; for (const f of FILMS) dark[f.title] = 1; } },
    update(dt, beam, current) {
      time += dt; const live = current && on;
      if (auto && live) { const a = auto; auto += dt; for (const at of [1.4, 3.4, 5.4, 7.4]) if (a < at && auto >= at && !film) choose(offer[0]); if (auto > 19) reset(false); }
      if (flip && flip < 90) { flip += dt; const n = Math.max(from.length, goal.length), done = flip * 26; line = Array.from({ length: n }, (_, i) => i < done - 7 ? goal[i] || ' ' : i < done ? GLYPHS[(i * 7 + Math.floor(flip * 30)) % 36] : from[i] || ' ').join(''); if (done - 7 > n) { line = goal; flip = 0; } drawBoard(); if (live && Math.floor(flip * 14) !== Math.floor((flip - dt) * 14)) sound.hit({ freq: 2200, q: 2, len: .025, gain: .12 }); }
      if (later) { later -= dt; if (later <= 0) { later = 0; drawSigns(); } } const step = Math.floor(time * 5); let gone = 0;
      for (const f of FILMS) { const want = left.includes(f) ? 0 : 1, d = dark[f.title] || 0; if (want && d === 0 && live) { if (gone++ === 0 && time > shown) { dark[f.title] = .01; shown = time + .16; sound.note(SCALE[2] / 2, { gain: .1, len: .25 }); } } else dark[f.title] = clamp(d + (want ? (d > 0 ? dt * 3 : 0) : -dt * 3)); }
      if (film && live) { const p = play; play += dt; if (p < 1.4 && play >= 1.4) { post('NOW SHOWING'); [0, 2, 4, 7].forEach((n, i) => sound.note(SCALE[n], { delay: i * .13, gain: .24, len: 1.8 })); } }
      const open = film ? ease((play - 1.2) / 1) : 0; leaves.forEach((l, i) => { l.rotation.y = (i ? 1 : -1) * open * 1.25; }); inner.color.set('#5d3a22').lerp(new T.Color('#ffd592'), open); spill.material.opacity = open * .55;
      if (on) { for (let i = 0; i < 62; i++) bulbs.setColorAt(i, BULB[still ? 1 : (i + step) % 3 ? 1 : 0]); bulbs.instanceColor.needsUpdate = true; } signs.forEach((s, i) => { flash[i] = Math.max(0, flash[i] - dt * 3); s.mesh.scale.setScalar(1 - .06 * flash[i]); });
      const fading = FILMS.some(f => { const d = dark[f.title] || 0; return left.includes(f) ? d > 0 : d < 1; }); if (wall.tick(dt, group, live, still ? fading || (film && play < 4) : fading || !!film)) draw();
    },
    state: () => ({ done: !!film && play > 1.4 && !auto, left: left.length, film: film && film.title, signs: offer.map(o => o.text), play: +play.toFixed(1) }),
  };
}
const BULB = [new T.Color('#ffe6ad'), new T.Color('#a8672c')];
