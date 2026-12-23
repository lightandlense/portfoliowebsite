// VR Synesthesia: tap parts of the venue to make a sound, and see what Sarah sees.
// Shapes and colors follow her survey answers, as built in the headset app (ShapeScripts.cs, SarahSoundStyle.cs).
import { T, facade, maker, M, bake, wallArt, say, disc, path, ease, clamp, lerp, seeded, picture } from '../kit.js';

const TAN = '#E8BE64', STATIC = ['#FFFFFF', '#BFBFBF', '#E53935', '#43A047', '#1E88E5', '#FDD835', '#D81B60', '#00ACC1'];
const SPOTS = { knock: { x: 0, y: 1.8, w: 2.4, h: 3.9, name: 'Door knock' }, clap: { x: -4.5, y: 1.95, w: 2.5, h: 3.3, name: 'Clap' }, chatter: { x: 4.5, y: 2, w: 2.6, h: 3.3, name: 'Room full of people' }, whistle: { x: 3.3, y: 13.3, w: 2.6, h: 2.6, name: 'Whistle' } };
const LEN = { knock: 3, clap: 1.7, whistle: 3.1, chatter: 4.2 }, ORDER = ['knock', 'clap', 'whistle', 'chatter'];
const hands = () => picture(256, 384, (c, w, h) => { // gig poster: two hands about to clap
  c.fillStyle = '#e8dcc3'; c.fillRect(0, 0, w, h); c.fillStyle = '#5b21b6'; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = '#f0b429'; c.beginPath(); c.arc(w / 2, 190, 96, 0, 7); c.fill(); c.fillStyle = '#e8dcc3';
  for (const s of [-1, 1]) { c.save(); c.translate(w / 2 + s * 50, 204); c.rotate(s * .12); c.scale(s, 1); c.beginPath(); c.roundRect(-20, -10, 44, 76, 16); c.fill(); for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-20 + i * 11.5, -64 + Math.abs(i - 1.5) * 9, 10, 70, 5); c.fill(); } c.save(); c.translate(-18, 28); c.rotate(-.7); c.beginPath(); c.roundRect(-8, -38, 12, 46, 6); c.fill(); c.restore(); c.restore(); }
  c.font = '820 50px Archivo, Arial, sans-serif'; c.textAlign = 'center'; c.fillText('CLAP', w / 2, 72); c.font = '700 21px Archivo, Arial, sans-serif'; c.fillText('ALONG TONIGHT', w / 2, 346); });

export function create({ sound, still, sweep }) {
  const group = new T.Group(), wall = wallArt(), { art, c } = wall, fixed = new T.Group(), rnd = seeded(73); group.add(fixed);
  const k = maker(fixed), brick = facade('#75698a', { brick: true, art }), trim = facade('#c9c2cf', { art }), side = facade('#5d5468', { brick: true }), pts = []; for (let i = 0; i <= 28; i++) { const a = Math.PI * i / 28; pts.push([6.4 * Math.cos(a), 8.3 + 4.8 * Math.sin(a)]); }
  k.plate([[-6.4, 0], [6.4, 0], ...pts], .6, brick, 0, 0, -.6); k.plate([[-6.3, 0], [6.3, 0], ...pts.map(([x, y]) => [x * .985, y - .1])], 7.6, side, 0, 0, -8.2);
  for (let i = 0; i < 28; i++) { const a = Math.PI * (i + .5) / 28, b = k.box(.78, .34, .8, trim, 0, 0, 0); b.position.set(6.5 * Math.cos(a), 8.3 + 4.9 * Math.sin(a), -.2); b.rotation.z = Math.atan2(4.9 * Math.cos(a), -6.5 * Math.sin(a)); }
  k.add(new T.TorusGeometry(1.75, .2, 10, 48), trim, 0, 9.4, .02); const pane = k.add(new T.CylinderGeometry(1.68, 1.68, .06, 40), facade('#2a2733', { art, roughness: .3 }), 0, 9.4, -.0); pane.rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const r = k.box(.07, 3.4, .1, M.iron, 0, 0, 0); r.position.set(0, 9.4, .06); r.rotation.z = i * Math.PI / 4; }
  k.box(13, .3, .5, trim, 0, 7.35, .1); k.box(13, .16, .36, trim, 0, 5.15, .06); for (const x of [-6.15, -2.75, 2.75, 6.15]) { k.box(.5, 7.4, .3, brick, x, 0, .1); k.box(.66, .26, .42, trim, x, 7.1, .12); k.box(.66, .4, .42, trim, x, 0, .12); }
  for (const x of [-4.45, 4.45]) for (const d of [-.72, .72]) { k.box(1.05, 1.5, .06, M.glass, x + d, 5.6, .01); k.box(1.25, .12, .24, trim, x + d, 5.5, .08); }
  k.box(2.6, 3.9, .1, M.iron, 0, 0, .02); k.box(5.2, .28, 1.8, trim, 0, 4.25, .8); for (let i = 0; i < 17; i++) k.add(new T.SphereGeometry(.07, 8, 6), M.lamp, -2.4 + i * .3, 4.22, 1.72); for (const x of [-2.2, 2.2]) k.box(.07, 1.7, .07, M.iron, x, 4.5, .9).rotation.x = .7;
  k.box(2.4, 2.9, .06, new T.MeshStandardMaterial({ color: '#1a1712' }), 4.5, .6, .02); k.box(2.8, .18, .4, trim, 4.5, .42, .12); k.box(2.7, .2, .3, trim, 4.5, 3.5, .1); k.box(2.2, 3, .06, M.iron, -4.5, .55, .02);
  bake(fixed);
  const poster = new T.Mesh(new T.PlaneGeometry(1.95, 2.8), new T.MeshStandardMaterial({ map: hands(), roughness: .8, emissive: '#fff', emissiveIntensity: .3 })); poster.material.emissiveMap = poster.material.map; poster.position.set(-4.5, 2.05, .08); group.add(poster);
  /* double doors, a crowd behind glass, and the roof vent: each one moves when played */
  const doors = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * 1.22, 0, .1); const m = maker(g), w = facade('#6d3140'); m.box(1.18, 3.7, .1, w, -s * .6, .05, 0); for (const y of [.3, 2.1]) m.box(.8, 1.3, .05, facade('#7f3b4b'), -s * .6, y, .06); m.box(.07, .6, .12, new T.MeshStandardMaterial({ color: '#d1a84e', metalness: .6, roughness: .35 }), -s * 1.05, 1.6, .1); bake(g); group.add(g); return g; });
  const people = Array.from({ length: 7 }, (_, i) => { const g = new T.Group(), m = maker(g), col = new T.MeshBasicMaterial({ color: ['#38243d', '#4a2d2a', '#26304a'][i % 3] }); const h = m.add(new T.SphereGeometry(.17, 14, 10), col, 0, 1.36, 0), b = m.add(new T.CapsuleGeometry(.23, .5, 4, 12), col, 0, .56, 0); h.castShadow = b.castShadow = false; b.scale.z = h.scale.z = .15; g.position.set(3.62 + i * .3, .62 - (i % 2) * .13, .07 + (i % 2) * .03); g.userData.y = g.position.y; group.add(g); return g; });
  const roomMat = new T.MeshBasicMaterial({ color: '#c98a4a' }), room = maker(group).box(2.4, 2.9, .02, roomMat, 4.5, .6, .045); room.castShadow = false; for (const x of [3.9, 5.1]) maker(group).box(.06, 2.9, .08, M.iron, x, .6, .16);
  const vent = new T.Group(); vent.position.set(3.3, 12.75, -.7); { const m = maker(vent), zinc = new T.MeshStandardMaterial({ color: '#97a0a8', roughness: .45, metalness: .5 }); m.add(new T.CylinderGeometry(.32, .36, 1.6, 20), zinc, 0, .2, 0); m.add(new T.CylinderGeometry(.42, .42, .12, 20), zinc, 0, .95, 0); const cap = m.add(new T.ConeGeometry(.62, .42, 20), zinc, 0, 1.4, 0); cap.userData.live = true; vent.cap = cap; } group.add(vent);

  let on = false, plays = [], tried = new Set(), time = 0, first = false, auto = 0, show = 0, next = 0, kicks = { knock: 0, clap: 0, whistle: 0, chatter: 0 }, caption = null;
  const bean = (x, y, a, s, alpha) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.globalAlpha = alpha; c.strokeStyle = TAN; c.lineWidth = .09; c.beginPath(); c.moveTo(-.28, .06); c.bezierCurveTo(-.32, .34, .32, .34, .3, .04); c.bezierCurveTo(.29, -.2, .1, -.16, 0, -.06); c.bezierCurveTo(-.1, -.16, -.27, -.18, -.28, .06); c.stroke(); c.restore(); };
  const SHAPES = {
    // One handful of small hollow tan beans per knock, left to right, the middle ones lower.
    knock(p) { for (let i = 0; i < 4; i++) { const u = p.t - i * .24; if (u < 0) continue; const r = seeded(i * 13 + 5), pop = ease(u / .14), a = clamp((p.len - p.t) / .8), cx = -4.2 + i * 2.8, cy = [8.2, 7.1, 7.1, 8.2][i]; for (let j = 0; j < 7; j++) { const an = j * 1.047 + r() * .4, d = j < 6 ? .82 + r() * .16 : 0; bean(cx + Math.cos(an) * d * pop, cy + Math.sin(an) * d * pop * .85 - u * .1, r() * 6 + u * .3, (.62 + r() * .3) * pop, a); } } },
    // A dashed white line grows upward, then eight dashes fly out of its top third.
    clap(p) { const a = clamp((p.len - p.t) / .7), n = Math.min(5, Math.floor(p.t / .03) + 1); c.globalAlpha = a; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = .17; for (let i = 0; i < n; i++) { path(c, [[0, 5.8 + i * 1.15], [0, 6.62 + i * 1.15]]); c.stroke(); } const u = p.t - .15; if (u > 0) for (let i = 0; i < 8; i++) { const an = (i < 4 ? -.55 : Math.PI + .55) + (i < 4 ? i : -(i - 4)) * .42, d = .5 + 4.6 * (1 - Math.exp(-u * 4)), L = .75; path(c, [[Math.cos(an) * d, 10.4 + Math.sin(an) * d * .72], [Math.cos(an) * (d + L), 10.4 + Math.sin(an) * (d + L) * .72]]); c.stroke(); } c.globalAlpha = 1; },
    // Bars fill in left to right, each taller, yellow turning to light blue.
    whistle(p) { const a = clamp((p.len - p.t) / .6), n = 15, f = clamp(p.t / 1.7) * n, A = new T.Color('#FFFF70'), B = new T.Color('#BEF0F9'); for (let i = 0; i < n; i++) { const g = ease(f - i); if (!g) break; const u = i / (n - 1); c.globalAlpha = a * .92; c.fillStyle = `#${A.clone().lerp(B, u).getHexString()}`; c.fillRect(-5.6 + i * .77, 5.7, .4, (.8 + 5.4 * u) * g * (1 + .03 * Math.sin(time * 14 + i))); } c.globalAlpha = 1; },
    // Chatter: small coloured specks that thicken into static.
    chatter(p) { const u = p.t / p.len, full = ease(u * 1.7) * clamp((1 - u) * 5), n = 1500 * full, beat8 = Math.floor(p.t * 6); for (let i = 0; i < n; i++) { const r = seeded(i * 7 + 1 + 9973 * Math.floor((beat8 + i % 6) / 6)); const rnd = r, s = .06 + rnd() * .1, y = .4 + rnd() * 12.4; // each speck stays a full second, so nothing strobes
      c.fillStyle = STATIC[rnd() * 8 | 0]; c.globalAlpha = .35 + rnd() * .65; c.fillRect(-6.4 + rnd() * 12.8, y, s * (1 + rnd() * 2), s); } c.globalAlpha = 1; },
  };
  const NOISE = {
    knock() { for (let i = 0; i < 4; i++) { sound.hit({ freq: 190, q: 3, len: .11, gain: .9, delay: i * .24 }); sound.hit({ freq: 700, q: 2, len: .04, gain: .3, delay: i * .24 }); } }, clap() { for (const d of [0, .012, .026]) sound.hit({ freq: 1500, q: .7, len: .11, gain: .55, delay: d }); },
    whistle() { sound.slide(900, 1900, { len: 1.7, gain: .1 }); }, chatter() { for (let i = 0; i < 46; i++) sound.hit({ freq: 300 + rnd() * 1300, q: 5, len: .07 + rnd() * .12, gain: .06 + .12 * i / 46, delay: rnd() * .2 + i * .075 }); },
  };
  const play = (id, quiet) => { const again = plays.some(p => p.id === id && p.t < LEN[id] * .7); plays = still ? [] : plays.filter(p => p.id !== id); plays.push({ id, t: still ? LEN[id] * .5 : 0, len: LEN[id] }); kicks[id] = 1; caption = { text: SPOTS[id].name, t: 0 }; if (!again || id !== 'chatter') NOISE[id](); if (!quiet) tried.add(id); if (tried.size === 4 && !show && !first && !still) { show = .001; next = 0; } };
  const spot = p => p && Object.keys(SPOTS).find(id => { const s = SPOTS[id]; return Math.abs(p.x - s.x) < s.w / 2 && Math.abs(p.y - s.y) < s.h / 2; });
  function draw() {
    wall.clear(); const run = still ? 0 : time;
    for (const p of plays) { c.save(); SHAPES[p.id](p); c.restore(); }
    if (!plays.length) for (const id of ORDER) if (!tried.has(id)) { const s = SPOTS[id], u = .5 + .5 * Math.sin(run * 2.4 + s.x); c.strokeStyle = `rgba(255,240,200,${.35 + .5 * u})`; c.lineWidth = .06; const w = s.w / 2 + .06, h = s.h / 2 + .02, L = .5; if (id !== 'whistle') for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { path(c, [[s.x + a * (w - L), s.y + b * h], [s.x + a * w, s.y + b * h], [s.x + a * w, s.y + b * (h - L)]]); c.stroke(); } }
    if (caption && caption.t < 3) { c.globalAlpha = clamp((3 - caption.t) * 2); say(c, caption.text, 0, 4.86, .42, '#fff4dc', { weight: 760 }); c.globalAlpha = 1; }
  }
  return {
    group, half: 6.8, height: 13.6, picture: art.tex, get show() { return on ? 1.1 : 0; },
    enter() { on = true; }, leave() { on = false; plays = []; },
    pointer(type, p) { const id = spot(p); if (type === 'tap' && id) { auto = 0; if (show) show = 0; play(id); } return !!id; },
    demo() { if (tried.size) return; auto = .001; next = 0; sweep([[-2, 5], [0, 2], [-4, 3], [3, 12.5], [4, 3]], 9); },
    finish() { auto = 0; if (still) { plays = ['knock', 'clap'].map(id => ({ id, t: .9, len: LEN[id] })); caption = { text: 'Door knock and clap', t: 0 }; first = true; return; } ORDER.forEach(id => tried.add(id)); if (!show) { show = .001; next = 0; } },
    update(dt, beam, current) {
      time += dt; const live = current && on;
      if (live && !still) { plays.forEach(p => { p.t += dt; }); plays = plays.filter(p => p.t < p.len); if (caption) caption.t += dt;
        if (auto) { auto += dt; const at = [1, 4.2, 6, 9.2]; while (next < 4 && auto > at[next]) play(ORDER[next++], true); if (auto > 14) { auto = 0; } }
        // After all four: one short piece built from the same four sounds.
        if (show) { show += dt; const beat = [[2.6, 'knock'], [3.8, 'clap'], [4.4, 'whistle'], [5.6, 'clap'], [6.4, 'knock'], [7.4, 'chatter'], [8.2, 'clap'], [9, 'whistle']]; while (next < beat.length && show > beat[next][0]) play(beat[next++][1], true); if (next === beat.length && show > 12) { show = 0; first = true; } if (show > 2.5) first = true; } }
      for (const id in kicks) kicks[id] = Math.max(0, kicks[id] - dt * (id === 'chatter' ? .28 : id === 'whistle' ? .5 : 1.1));
      const kn = kicks.knock > 0 ? Math.max(0, Math.sin(kicks.knock * 26)) * .05 : 0; doors.forEach((d, i) => { d.rotation.y = (i ? -1 : 1) * kn; }); poster.scale.setScalar(1 + .06 * kicks.clap * Math.max(0, Math.sin(kicks.clap * 14))); vent.cap.position.y = 1.4 + (.3 * kicks.whistle + (tried.has('whistle') || still ? 0 : .12 * Math.max(0, Math.sin(time * 2.4)) ** 6)) * Math.abs(Math.sin(time * 22)); vent.rotation.z = .05 * kicks.whistle * Math.sin(time * 30);
      people.forEach((p, i) => { p.position.y = p.userData.y + (still ? 0 : (.02 + .13 * kicks.chatter) * Math.abs(Math.sin(time * (2 + kicks.chatter * 6) + i * 1.7))); }); roomMat.color.set('#a86f39').lerp(new T.Color('#ffd08a'), kicks.chatter);
      if (wall.tick(dt, group, live, still ? kicks[plays[0]?.id] > 0 : plays.length > 0 || tried.size < 4 || (caption && caption.t < 3))) draw();
    },
    state: () => ({ done: first && !auto, tried: tried.size, playing: plays.map(p => p.id).join() }),
  };
}
