// Tonightly: tap what you feel like, posters go dark until one film is left, then it plays across the front.
import { T, facade, maker, M, bake, artState, reveal, say, clamp, ease, lerp, picture, VIEW } from '../kit.js';
import { SCALE } from '../sound.js';
import { FILMS, narrow, signsFor } from './films.js';
import { makeFilm, shoot, target } from './studio.js';
import { SHOWS } from './shows.js';

const PW = 1.86, PH = 2.42, POS = [...[-4.5, -2.25, 0, 2.25, 4.5].map(x => [x, 6.85]), ...[-3, -1, 1, 3].map(x => [x * 1.06, 9.45])], ASK = 'WHAT SHOULD WE WATCH TONIGHT?', GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const SIGN = { x: [-3.95, 0, 3.95], y: 2.75, w: 3.7, h: .98 };

export function create({ sound, still, sweep, gl, light }) {
  const group = new T.Group(), art = artState(document.createElement('canvas')), fixed = new T.Group(); group.add(fixed); art.u.uGain.value = 1.75;
  const k = maker(fixed), pink = facade('#9a6e60', { art }), side = facade('#8f6256'), wine = facade('#6a2f3a'), gold = new T.MeshStandardMaterial({ color: '#d1a24a', roughness: .35, metalness: .55 });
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
  /* the projected picture: nine posters, and the chosen film growing to fill the front */
  const small = light(), reel = target(small ? 768 : 1152, small ? 530 : 794), out = target(small ? 924 : 1188, small ? 1134 : 1458, 0), flatCam = new T.OrthographicCamera(VIEW.x0, VIEW.x1, VIEW.y1, VIEW.y0, -5, 5), mix = new T.Scene(); art.tex = out.texture; art.u.uArt.value = out.texture; mix.background = new T.Color('#000');
  const film3d = FILMS.map(f => makeFilm(SHOWS[f.title])), GRADE = `varying vec2 u;uniform sampler2D map;uniform vec4 crop;uniform float k,t,vig;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 q=crop.xy+u*crop.zw;vec3 c=texture2D(map,q).rgb;c=c/(1.+.22*c);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.12);vec2 e=u-.5;c*=1.-vig*dot(e,e)*1.5;c*=1.+.05*(h(floor(u*420.)+floor(t*24.))-.5);gl_FragColor=vec4(c*k,1.);}`;
  const print = map => new T.ShaderMaterial({ uniforms: { map: { value: map }, crop: { value: new T.Vector4(0, 0, 1, 1) }, k: { value: 1 }, t: { value: 0 }, vig: { value: .5 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: GRADE }), unit = new T.PlaneGeometry(1, 1), quad = (m, x, y, w, h, z) => { const o = new T.Mesh(unit, m); o.position.set(x, y, z); o.scale.set(w, h, 1); mix.add(o); return o; };
  const title = f => picture(372, 104, (g, W, H) => { g.fillStyle = '#17131a'; g.fillRect(0, 0, W, H); g.setTransform(200, 0, 0, -200, W / 2, H / 2); const w = f.title.split(' '), cut = w.length > 2 ? Math.ceil(w.length / 2) : 9, two = w.length > cut; say(g, w.slice(0, cut).join(' '), 0, two ? .1 : -.01, .2, '#fff3d6', { max: 1.72, weight: 800 }); if (two) say(g, w.slice(cut).join(' '), 0, -.12, .2, '#fff3d6', { max: 1.72, weight: 800 }); });
  // Every poster is shot in one shared sharp frame, then copied to its own small flat picture.
  const PHOTO = small ? [280, 285] : [372, 380]; let photo = target(...PHOTO), copy = new T.Scene(); const copyCam = new T.OrthographicCamera(-.5, .5, .5, -.5, -1, 1); copy.add(new T.Mesh(unit, new T.ShaderMaterial({ uniforms: { m: { value: photo.texture } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D m;void main(){gl_FragColor=texture2D(m,u);}', depthTest: false })));
  const cards = FILMS.map((f, i) => { const [x, y] = POS[i], edge = new T.MeshBasicMaterial({ color: '#e9ddc0', transparent: true }), rt = target(...PHOTO, 0), pic = print(rt.texture), name = new T.MeshBasicMaterial({ map: title(f), transparent: true }); pic.uniforms.vig.value = .8; pic.transparent = true; const o = { rt, edge, pic, name, ready: false, parts: [quad(edge, x, y, PW + .13, PH + .13, 0), quad(pic, x, y + .26, PW, PH - .52, 1), quad(name, x, y - PH / 2 + .26, PW, .52, 1)] }; o.parts.forEach(q => { q.visible = false; }); return o; });
  document.fonts?.load('800 40px Archivo').then(() => cards.forEach((q, i) => { q.name.map = title(FILMS[i]); }), () => {});
  const screenMat = Object.assign(print(reel.texture), { transparent: true }), screen = quad(screenMat, 0, 9.7, 12.8, 8.83, 3), AS = 12.8 / 8.83; screen.visible = false;
  // Posters are photographed one a frame, before the visitor arrives if possible.
  const warm = () => { const i = cards.findIndex(q => !q.ready); if (i < 0) return false; shoot(gl, film3d[i], POSTER[i], photo, PW / (PH - .52), 1.1); const old = gl.getRenderTarget(); gl.setRenderTarget(cards[i].rt); gl.render(copy, copyCam); gl.setRenderTarget(old); cards[i].ready = true; if (cards.every(q => q.ready)) { photo.dispose(); photo = null; } return true; };
  line = ASK; drawBoard(); offer = signsFor(left); drawSigns();
  const spot = p => p && p.y > SIGN.y - .75 && p.y < SIGN.y + .75 ? SIGN.x.findIndex((x, i) => offer[i] && Math.abs(p.x - x * 1.05) < 1.95) : -1;

  function draw() {
    const big = film ? (still ? 1 : ease((play - 1.7) / 1.2)) : 0, run = still ? 4.5 : time;
    cards.forEach((q, i) => { const f = FILMS[i], k = (1 - (dark[f.title] || 0)) * (1 - big), win = film === f; q.parts.forEach(o => { o.visible = q.ready && k > .01; }); q.pic.uniforms.k.value = k; q.name.color.setScalar(k); q.edge.color.set(win ? '#ffc85a' : hoverAsk && !hoverAsk.ok(f) ? '#6b6252' : '#e9ddc0').multiplyScalar(k); if (hoverAsk && !hoverAsk.ok(f)) { q.pic.uniforms.k.value *= .4; q.name.color.multiplyScalar(.5); } });
    screen.visible = big > 0;
    if (big > 0) { const i = FILMS.indexOf(film), [x, y] = POS[i], w = lerp(PW, 12.8, big), h = lerp(PH - .52, 8.83, big), a = w / h, c = screenMat.uniforms; shoot(gl, film3d[i], run, reel, AS); screen.position.set(lerp(x, 0, big), lerp(y + .26, 9.7, big), 3); screen.scale.set(w, h, 1); const cw = Math.min(1, a / AS), ch = Math.min(1, AS / a); c.crop.value.set((1 - cw) / 2, (1 - ch) / 2, cw, ch); c.t.value = still ? 0 : time; }
    const old = gl.getRenderTarget(); gl.setRenderTarget(out); gl.render(mix, flatCam); gl.setRenderTarget(old);
  }
  let hold = 0, was = false, odd = false, hoverAsk = null;
  return {
    group, warm, half: 6.7, height: 14.4, picture: art.tex, again: { label: 'Ask again', run: () => { reset(); } }, get show() { return on ? 1.38 : 0; },
    enter() { on = true; }, leave() { on = false; hover = -1; hoverAsk = null; },
    pointer(type, p) { const i = type === 'out' ? -1 : spot(p); if ((type === 'move' || type === 'out') && i !== hover) { hover = i; hoverAsk = i >= 0 && !film && !auto ? offer[i] : null; hold = .4; drawSigns(); } if (type === 'tap') { hoverAsk = null; const a = i >= 0 && offer[i]; if (auto) { const film0 = film; reset(false); later = 0; if (!film0 && a) choose(a); } else choose(a); } return i >= 0; },
    demo() { if (asked.length || film) return; auto = .001; sweep([[-4, 3], [-4, 3], [0, 3], [0, 8]], 7); },
    finish() { auto = 0; if (!film) { later = 0; while (!film) { choose(offer[0]); later = 0; } drawSigns(); } if (still) { post(`${film.title}  ${film.mins} MIN`); play = 9; for (const f of FILMS) dark[f.title] = 1; } },
    update(dt, beam, current) {
      time += dt; const live = current && on;
      if (auto && live) { const a = auto; auto += dt; for (const at of [1.4, 3.4, 5.4, 7.4]) if (a < at && auto >= at && !film) choose(offer[0]); if (auto > 19) reset(false); }
      if (flip && flip < 90) { flip += dt; const n = Math.max(from.length, goal.length), done = flip * 26; line = Array.from({ length: n }, (_, i) => i < done - 7 ? goal[i] || ' ' : i < done ? GLYPHS[(i * 7 + Math.floor(flip * 30)) % 36] : from[i] || ' ').join(''); if (done - 7 > n) { line = goal; flip = 0; } drawBoard(); if (live && Math.floor(flip * 14) !== Math.floor((flip - dt) * 14)) sound.hit({ freq: 2200, q: 2, len: .025, gain: .12 }); }
      if (later) { later -= dt; if (later <= 0) { later = 0; drawSigns(); } } const step = Math.floor(time * 5); let gone = 0;
      for (const f of FILMS) { const want = left.includes(f) ? 0 : 1, d = dark[f.title] || 0; if (want && d === 0 && live) { if (gone++ === 0 && time > shown) { dark[f.title] = .01; shown = time + .16; sound.note(SCALE[2] / 2, { gain: .1, len: .25 }); } } else dark[f.title] = clamp(d + (want ? (d > 0 ? dt * 3 : 0) : -dt * 3)); }
      if (film && live) { const p = play; play += dt; if (p < 1.4 && play >= 1.4) { post(`${film.title}  ${film.mins} MIN`); [0, 2, 4, 7].forEach((n, i) => sound.note(SCALE[n], { delay: i * .13, gain: .24, len: 1.8 })); } }
      const open = film ? ease((play - 1.2) / 1) : 0; leaves.forEach((l, i) => { l.rotation.y = (i ? 1 : -1) * open * 1.25; }); inner.color.set('#5d3a22').lerp(new T.Color('#ffd592'), open); spill.material.opacity = open * .55;
      if (on) { for (let i = 0; i < 62; i++) bulbs.setColorAt(i, BULB[still ? 1 : (i + step) % 3 ? 1 : 0]); bulbs.instanceColor.needsUpdate = true; } signs.forEach((s, i) => { flash[i] = Math.max(0, flash[i] - dt * 3); s.mesh.scale.setScalar(1 - .06 * flash[i]); });
      reveal(art.u, dt, group, live); const fading = FILMS.some(f => { const d = dark[f.title] || 0; return left.includes(f) ? d > 0 : d < 1; }), busy = still ? fading || (film && play < 4) : fading || !!film;
      if (live && !was) hold = 1.5; was = live; hold = busy ? Math.max(hold, .4) : hold - dt; odd = !odd; if (live && (hold > 0 || !cards.every(q => q.ready)) && (odd || !light())) draw();
    },
    state: () => ({ done: !!film && play > 1.4 && !auto, left: left.length, film: film && film.title, signs: offer.map(o => o.text), play: +play.toFixed(1) }),
  };
}
const POSTER = [4.1, 5.1, 2.4, 4.5, 4.5, 1.4, 6.6, 2.35, 4]; // the moment each poster shows
const BULB = [new T.Color('#ffe6ad'), new T.Color('#a8672c')];
