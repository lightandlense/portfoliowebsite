// The last building: a train station. The flip board shows four groups; picking one flips the letters to its names, and a name opens that project.
import { T, facade, maker, bake, artState, reveal, picture, VIEW, seeded } from '../kit.js';
import { DIRECTORY, GROUPS } from '../data.js';
import { SCALE } from '../sound.js';
import { makeFilm, shoot, target } from './studio.js';
import { SILENTS } from './silents.js';
const STILL = 2.9, COLS = 22, ROWS = 6, BW = 11.9, BH = 5.7, BY = 4.5, BZ = .62; // the flip board, in metres
const GLYPHS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-\u2039', AX = 8, AY = 5, FLIP = .07; // letters on the flaps, how they sit in one picture, seconds for one flip
const FRONT = GROUPS.map((g, i) => ({ text: g.title.toUpperCase(), group: i, row: i + 1 }));
const PAGES = GROUPS.map(g => [...g.ids.map((id, i) => { const entry = DIRECTORY.findIndex(d => d.id === id); return { text: DIRECTORY[entry].title.toUpperCase(), entry, row: i + (g.ids.length < 5 ? 1 : 0) }; }), { text: '\u2039 BACK', back: true, row: ROWS - 1 }]);

const QUAD = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
// Each flap cell: the top half already shows the next letter, the bottom half still shows the old one, and the flap falls between them.
const FLAPS = `varying vec2 u;uniform sampler2D glyphs,cells;uniform float row,any,back;const vec2 N=vec2(${COLS}.,${ROWS}.),A=vec2(${AX}.,${AY}.);vec2 dx,dy;
float G(float i,vec2 p){vec2 k=vec2(mod(i,A.x),floor(i/A.x));return textureGrad(glyphs,vec2(k.x+p.x,A.y-k.y-1.+p.y)/A,dx,dy).r;}
void main(){vec2 g=u*N,c=floor(g),q=fract(g),w=fwidth(g);dx=dFdx(g)/A;dy=dFdy(g)/A;const vec2 gap=vec2(.045,.04);vec2 p=clamp((q-gap)/(1.-2.*gap),0.,1.);vec4 d=floor(texture2D(cells,(c+.5)/N)*255.+.5);
float t=d.z/255.,h=cos(t*3.14159),shade=1.;bool up=p.y>.5;float ink=up?G(d.y,p):G(d.x,p);if(t<=0.)ink=G(d.x,p);
else if(h>.02&&up){if(p.y-.5<.5*h){ink=G(d.x,vec2(p.x,.5+(p.y-.5)/h));shade=.45+.55*h;}else shade=.8;}else if(h<-.02&&!up){if(.5-p.y<-.5*h){ink=G(d.y,vec2(p.x,.5+(.5-p.y)/h));shade=1.25-.25*-h;}else shade=.7;}
vec2 e=smoothstep(gap-w,gap+w,q)*smoothstep(gap-w,gap+w,1.-q);float cell=e.x*e.y,line=smoothstep(.012,.012+w.y,abs(p.y-.5)),r=${ROWS - 1}.-c.y,me=1.-step(.5,abs(r-row));
vec3 tone=mix(vec3(.88,.8,.6),vec3(1.,.55,.13),max(me*any,1.-step(.5,abs(r-back))));vec3 flap=vec3(.026,.028,.033)*(up?1.45-.5*(p.y-.5):.85+.3*p.y)*(1.+me*any*.5);
vec3 col=mix(vec3(.004),mix(flap,tone,ink)*shade*line,cell)*mix(1.,mix(.42,1.,me),any);gl_FragColor=vec4(col,1.);${OUT}`;
const drawGlyphs = (c, w, h) => { const cw = w / AX, ch = h / AY; c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `800 ${ch * 1.08}px Archivo, Arial, sans-serif`; [...GLYPHS].forEach((l, i) => { const wide = c.measureText(l).width; c.save(); c.translate((i % AX + .5) * cw, (Math.floor(i / AX) + .5) * ch + ch * 1.08 * .345); c.scale(Math.min(.9, cw * .88 / wide), 1); c.fillText(l, 0, 0); c.restore(); }); };
const drawName = (c, w, h) => { c.fillStyle = '#14181b'; c.fillRect(0, 0, w, h); c.font = `800 ${h * .66}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#ffc56b'; c.fillText('EVERYTHING ELSE', w / 2, h * .735, w * .92); };
const drawClock = (c, w) => { const r = w / 2; c.fillStyle = '#f6ead0'; c.fillRect(0, 0, w, w); c.translate(r, r); c.fillStyle = '#25211c'; for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * Math.PI / 30); const big = i % 5 === 0; c.fillRect(-r * (big ? .035 : .01), -r * .92, r * (big ? .07 : .02), r * (big ? .2 : .08)); c.restore(); } c.setTransform(1, 0, 0, 1, 0, 0); };
// The hall seen through the doors: a warm back wall, tall windows and hanging lamps.
const drawHall = (c, w, h) => { let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6d4722'); g.addColorStop(.45, '#c98f4c'); g.addColorStop(1, '#5a3c22'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2716'; for (let i = 0; i <= 12; i++) c.fillRect(i / 12 * w - 3, 0, 6, h); c.fillRect(0, h * .86, w, h * .14); for (let i = 0; i < 9; i++) { const x = (i + .5) / 9 * w, y = h * .24; g = c.createRadialGradient(x, y, 2, x, y, h * .22); g.addColorStop(0, '#fff3cf'); g.addColorStop(.25, '#ffdf9ecc'); g.addColorStop(1, '#ffdf9e00'); c.fillStyle = g; c.fillRect(x - h * .22, 0, h * .44, h * .5); } };
const drawTrain = (c, w, h) => { c.clearRect(0, 0, w, h); const n = 4, cw = (w - 8) / n; for (let i = 0; i < n; i++) { const x = 4 + i * cw; c.fillStyle = '#17363c'; c.beginPath(); c.roundRect(x + 3, h * .06, cw - 6, h * .8, h * .08); c.fill(); c.fillStyle = '#d9b36a'; c.fillRect(x + 3, h * .6, cw - 6, h * .035); c.fillStyle = '#0b0f11'; c.fillRect(x + 12, h * .86, cw - 24, h * .1); for (let k = 0; k < 6; k++) { const door = k === 1 || k === 4, ww = cw / 6; c.fillStyle = door ? '#22505a' : '#ffe7ae'; c.fillRect(x + (k + .14) * ww, h * (door ? .14 : .2), ww * .72, h * (door ? .68 : .3)); if (door) { c.fillStyle = '#ffe7ae'; c.fillRect(x + (k + .26) * ww, h * .2, ww * .48, h * .26); } } } };

export function create({ sound, still, sweep, gl, light, eye, openEntry, openList }) {
  const group = new T.Group(), fixed = new T.Group(), small = light(); group.add(fixed);
  /* the front: pale stone, three arched doors, a round gable with a clock. The wall picture is only light from the lamps. */
  const spill = document.createElement('canvas'), art = artState(spill), k = maker(fixed), wall = facade('#b7a486', { art }), stone = facade('#d3c4a6'), dark = facade('#5d5344'), roof = facade('#3f5a55'), metal = new T.MeshStandardMaterial({ color: '#1c2327', roughness: .5, metalness: .2 }), brass = new T.MeshStandardMaterial({ color: '#b98f4e', roughness: .35, metalness: .4 });
  spill.width = 66; spill.height = 81; { const c = spill.getContext('2d'), Y = y => (VIEW.y1 - y) * 5; c.fillStyle = '#000'; c.fillRect(0, 0, 66, 81); const pool = (x, y, r, a) => { const g = c.createRadialGradient((x + 6.6) * 5, Y(y), 0, (x + 6.6) * 5, Y(y), r * 5); g.addColorStop(0, `rgba(255,214,150,${a})`); g.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = g; c.fillRect(0, 0, 66, 81); }; for (const x of [-5.85, -1.95, 1.95, 5.85]) pool(x, 3.1, 2.6, .9); pool(0, 12.7, 4.6, .75); art.tex.needsUpdate = true; }
  art.u.uGain.value = .8;
  const arch = (x, r, y) => { const s = new T.Path(); s.moveTo(x - r, 0); s.lineTo(x - r, y); s.absarc(x, y, r, Math.PI, 0, true); s.lineTo(x + r, 0); s.closePath(); return s; }, DOORS = [-3.9, 0, 3.9], R = 1.3, SP = 2.35, G0 = 11.75, front = new T.Shape(); front.moveTo(-6.3, 0); front.lineTo(6.3, 0); front.lineTo(6.3, G0); front.lineTo(4.6, G0); front.absellipse(0, G0, 4.6, 2.75, 0, Math.PI); front.lineTo(-6.3, G0); front.closePath(); front.holes.push(...DOORS.map(x => arch(x, R, SP)));
  k.add(new T.ExtrudeGeometry(front, { depth: .5, bevelEnabled: false, curveSegments: 32 }), wall, 0, 0, -.5); k.box(12.5, G0, 6.2, dark, 0, 0, -5.2); for (const s of [-1, 1]) k.box(.3, G0, 1.7, dark, s * 6.1, 0, -1.3); k.box(12.3, .1, 1.7, dark, 0, 3.9, -1.3); k.box(12.3, .06, 1.7, dark, 0, -.02, -1.3);
  { const s = new T.Shape(); s.absellipse(0, 0, 4.95, 3.05, 0, Math.PI); s.absellipse(0, 0, 4.55, 2.7, Math.PI, 0, true); k.add(new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 40 }), stone, 0, G0, -.6); const v = new T.Shape(); v.absellipse(0, 0, 4.7, 2.8, 0, Math.PI); k.add(new T.ExtrudeGeometry(v, { depth: 5.6, bevelEnabled: false, curveSegments: 24 }), roof, 0, G0, -6.2); }
  for (const s of [-1, 1]) { k.box(.62, G0, .3, stone, s * 6.05, 0, .1); k.box(.8, .6, .5, stone, s * 6.05, 0, .12); k.box(1.9, .42, .9, stone, s * 5.55, G0 - .1, -.1); k.box(.5, .5, .5, stone, s * 6.05, G0 + .3, -.1); k.add(new T.SphereGeometry(.3, 16, 12), stone, s * 6.05, G0 + 1.05, -.1); }
  for (const x of DOORS) {
    const ring = new T.Shape(); ring.absarc(0, 0, R + .22, 0, Math.PI); ring.absarc(0, 0, R, Math.PI, 0, true); k.add(new T.ExtrudeGeometry(ring, { depth: .14, bevelEnabled: false, curveSegments: 24 }), stone, x, SP, 0); k.box(.34, .5, .24, stone, x, SP + R - .06, .1); for (const s of [-1, 1]) k.box(.22, SP, .14, stone, x + s * (R + .11), 0, .07);
    k.box(R * 2, .1, .1, metal, x, SP - .05, -.22); for (const q of [-R + .04, -.65, 0, .65, R - .04]) k.box(q ? .05 : .09, SP, .08, metal, x + q, 0, -.22); k.box(R * 2, .42, .07, metal, x, 0, -.22); for (const a of [.25, .5, .75]) { const o = k.box(.05, R, .06, metal, 0, 0, 0); o.geometry.translate(0, R / 2, 0); o.position.set(x, SP, -.22); o.rotation.z = (a - .5) * Math.PI; } for (const s of [-1, 1]) k.box(.04, .6, .07, brass, x + s * .12, .95, -.15);
  }
  const globe = new T.MeshBasicMaterial({ color: '#ffdfa0' }); for (const x of [-5.72, -1.95, 1.95, 5.72]) { k.box(.07, .5, .07, metal, x, 2.75, .2); k.box(.07, .07, .4, metal, x, 3.2, .3); k.add(new T.SphereGeometry(.19, 16, 12), globe, x, 2.98, .48).castShadow = false; }
  /* the board, its name, the clock */
  k.box(BW + .5, BH + 1.75, BZ - .06, metal, 0, BY - .22, (BZ - .06) / 2); for (const y of [BY - .24, BY + BH + .06, BY + BH + 1.47]) k.box(BW + .62, .09, .12, brass, 0, y, BZ - .02); for (const s of [-1, 1]) k.box(.09, BH + 1.8, .12, brass, s * (BW / 2 + .27), BY - .24, BZ - .02);
  k.add(new T.CylinderGeometry(1.32, 1.32, .3, 48), brass, 0, 13.02, .1).rotation.x = Math.PI / 2; bake(fixed);
  const flat = (geo, mat, x, y, z) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); group.add(o); return o; }, name = picture(small ? 760 : 1420, small ? 80 : 150, drawName); flat(new T.PlaneGeometry(BW, 1.257), new T.MeshBasicMaterial({ map: name }), 0, BY + BH + .79, BZ - .04);
  flat(new T.CircleGeometry(1.18, 48), new T.MeshBasicMaterial({ map: picture(256, 256, drawClock) }), 0, 13.02, .27); const ink = new T.MeshBasicMaterial({ color: '#1d1a16' }), hand = (w, l, z) => { const g = new T.PlaneGeometry(w, l); g.translate(0, l * .4, 0); return flat(g, ink, 0, 13.02, z); }, hour = hand(.11, .72, .285), minute = hand(.075, 1.05, .295);
  const setClock = () => { const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; minute.rotation.z = -m * Math.PI / 30; hour.rotation.z = -(d.getHours() % 12 + m / 60) * Math.PI / 6; }; setClock();
  /* the hall and a train that comes through now and then */
  flat(new T.PlaneGeometry(12.2, 3.9), new T.MeshBasicMaterial({ map: picture(768, 246, drawHall), color: '#c9c0b4' }), 0, 1.95, -2.05); const LONG = 26, train = picture(small ? 1024 : 2048, small ? 104 : 208, drawTrain); train.repeat.x = 12.2 / LONG; const cars = flat(new T.PlaneGeometry(12.2, 2.64), new T.MeshBasicMaterial({ map: train, transparent: true, color: '#ddd6ca' }), 0, 1.4, -1.7), setTrain = f => { cars.visible = f > 0 && f < 1; train.offset.x = 1 - f * (1 + train.repeat.x); }; let trainAt = still ? .5 : -.12; setTrain(trainAt);

  /* the flaps */
  const glyphs = picture(AX * (small ? 56 : 88), AY * (small ? 96 : 152), drawGlyphs); glyphs.colorSpace = T.NoColorSpace; glyphs.anisotropy = 8;
  const data = new Uint8Array(COLS * ROWS * 4), cells = new T.DataTexture(data, COLS, ROWS), boardMat = new T.ShaderMaterial({ uniforms: { glyphs: { value: glyphs }, cells: { value: cells }, row: { value: -9 }, any: { value: 0 }, back: { value: -9 } }, vertexShader: QUAD, fragmentShader: FLAPS }); flat(new T.PlaneGeometry(BW, BH), boardMat, 0, BY + BH / 2, BZ + .01);
  const rnd = seeded(7), flaps = Array.from({ length: COLS * ROWS }, () => ({ now: 0, next: 0, goal: 0, left: 0, wait: 0, p: 0 })); let page = -1, lines = FRONT, moving = false;
  const put = () => { flaps.forEach((f, i) => { const o = ((ROWS - 1 - Math.floor(i / COLS)) * COLS + i % COLS) * 4; data[o] = f.now; data[o + 1] = f.next; data[o + 2] = Math.round(f.p * 254); data[o + 3] = 255; }); cells.needsUpdate = true; };
  // Sends every flap to its new letter, through a few others on the way. The change runs from left to right.
  const show = (n, quick = still) => {
    page = n; lines = n < 0 ? FRONT : PAGES[n]; boardMat.uniforms.back.value = n < 0 ? -9 : ROWS - 1; const goal = new Uint8Array(COLS * ROWS); for (const l of lines) [...l.text].forEach((ch, i) => { goal[l.row * COLS + 1 + i] = Math.max(0, GLYPHS.indexOf(ch)); });
    flaps.forEach((f, i) => { f.goal = goal[i]; if (quick) { f.now = f.next = f.goal; f.p = f.left = f.wait = 0; } else if (f.now !== f.goal || f.p) { f.left = 2 + Math.floor(rnd() * 5); f.wait = i % COLS * .012 + Math.floor(i / COLS) * .03; if (!f.p) f.next = 1 + Math.floor(rnd() * 26); } else f.left = f.wait = 0; }); moving = !quick; put();
  };
  const flip = dt => { moving = false; for (const f of flaps) { if (f.now === f.goal && !f.p && !f.left) continue; moving = true; if ((f.wait -= dt) > 0) continue; f.p += dt / FLIP; if (f.p >= 1) { f.now = f.next; f.p = 0; f.left = Math.max(0, f.left - 1); if (!f.left && f.now !== f.goal) f.next = f.goal; else if (f.left) f.next = f.left === 1 ? f.goal : 1 + Math.floor(rnd() * 26); if (f.now === f.goal && f.left <= 1) f.left = 0; } } put(); };
  put(); document.fonts?.load('800 40px Archivo').then(() => { for (const [t, draw] of [[glyphs, drawGlyphs], [name, drawName]]) { draw(t.image.getContext('2d'), t.image.width, t.image.height); t.needsUpdate = true; } }, () => {});

  /* a small moving picture for each project card */
  const films = DIRECTORY.map(d => makeFilm(SILENTS[d.id])), full = new T.PlaneGeometry(1, 1), flatCam = new T.OrthographicCamera(-.5, .5, .5, -.5, -1, 1), pass = (uniforms, frag) => { const s = new T.Scene(), m = new T.ShaderMaterial({ uniforms, vertexShader: QUAD, fragmentShader: frag, depthTest: false, depthWrite: false }); s.add(new T.Mesh(full, m)); return { s, u: uniforms }; };
  const ready = DIRECTORY.map(() => false); let hover = -1, near = 0, on = false, begun = still, since = 9, click = 0; if (still) show(-1);
  const warm = () => { const i = ready.indexOf(false); if (i < 0) return false; shoot(gl, films[i], STILL, one, 1.6); ready[i] = true; return true; }; // drawn once out of sight, so a card opens without a pause
  // The board stands in front of the wall, so a point on the wall is moved along the line of sight to the board.
  const side = () => eye().x - group.position.x, zoom = () => (eye().z - BZ) / eye().z, at = p => { if (!p) return -1; const q = zoom(), x = p.x * q + side() * (1 - q) + BW / 2, r = Math.floor((BY + BH - eye().y - (p.y - eye().y) * q) / (BH / ROWS)); return x < 0 || x > BW ? -1 : lines.findIndex(l => l.row === r); }, spot = l => { const q = zoom(); return [-side() * (1 - q) / q, eye().y + (BY + BH - (l.row + .5) * BH / ROWS - eye().y) / q]; };

  const one = target(480, 300); let solo = null; const reel = i => canvas => {
    solo ??= pass({ m: { value: one.texture } }, `varying vec2 u;uniform sampler2D m;void main(){float l=dot(texture2D(m,u).rgb,vec3(.3,.59,.11));l=l/(1.+.45*l)*1.38;l=smoothstep(.015,.98,pow(max(l,0.),.68));vec2 e=u-.5;l*=1.-.6*dot(e,e);gl_FragColor=vec4(vec3(1.,.985,.95)*clamp(l,0.,1.),1.);}`);
    const rt = new T.WebGLRenderTarget(480, 300), px = new Uint8Array(480 * 300 * 4), c = canvas.getContext('2d'), img = c.createImageData(480, 300); let n = 0, stop = false;
    const draw = () => { if (gl.getContext().isContextLost()) return; shoot(gl, films[i], still ? STILL : .4 + n / 14, one, 1.6); const old = gl.getRenderTarget(); gl.setRenderTarget(rt); gl.render(solo.s, flatCam); gl.setRenderTarget(old); gl.readRenderTargetPixels(rt, 0, 0, 480, 300, px); for (let y = 0; y < 300; y++) img.data.set(px.subarray((299 - y) * 1920, (300 - y) * 1920), y * 1920); c.putImageData(img, 0, 0); n++; };
    draw(); const timer = still ? 0 : setInterval(() => { if (!document.hidden && !stop) draw(); }, 1000 / 14); return () => { stop = true; clearInterval(timer); rt.dispose(); };
  };
  return {
    group, warm, half: 6.6, height: 14.6, picture: name, get show() { return on ? 1.3 : 0; },
    enter() { on = true; if (!begun) { begun = true; show(-1); } }, leave() { on = false; hover = -1; if (page >= 0) show(-1, true); },
    pointer(type, p) {
      const i = type === 'out' ? -1 : at(p); if (i !== hover) { hover = i; if (i >= 0) sound.note(SCALE[i % 10], { gain: .08, len: .3 }); }
      if (type === 'tap' && i >= 0 && since > .35 && !(moving && lines[i].entry >= 0)) { const l = lines[i]; if (l.entry >= 0) setTimeout(openEntry, 80, { ...DIRECTORY[l.entry], reel: reel(l.entry) }); else { since = 0; near = 0; show(l.back ? -1 : l.group); hover = -1; } } return i >= 0; // the short wait stops a double tap from picking twice, and a name opens only once it can be read
    },
    demo() { sweep([[-3, 10], [3, 8.5], [0, 7]], 6); }, finish() { openList(); },
    update(dt, beam, current) {
      const live = on && current, u = boardMat.uniforms; reveal(art.u, dt, group, on); since += dt; if (!live && !group.visible) return;
      if (moving) { flip(Math.min(dt, .05)); if (live && (click -= dt) < 0) { click = .045; sound.hit({ freq: 1900 + 900 * rnd(), q: 1.6, len: .022, gain: .11 }); } }
      near += ((hover >= 0 ? 1 : 0) - near) * (still ? 1 : Math.min(1, dt * 10)); if (hover >= 0) u.row.value = lines[hover].row; u.any.value = near;
      if (!still) { setClock(); if ((trainAt += dt / (cars.visible ? 7 : 60)) > 1.15) trainAt = 0; setTrain(trainAt); }
    },
    state: () => ({ page, hover, get names() { return lines.map(l => l.text); }, get films() { return ready.filter(Boolean).length; }, get spots() { return lines.map(spot); }, get text() { return lines.map(l => flaps.slice(l.row * COLS, (l.row + 1) * COLS).map(f => GLYPHS[f.now]).join('').trim()); }, done: begun && !moving && ready.every(Boolean) }),
  };
}
