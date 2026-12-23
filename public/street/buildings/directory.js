// The last building: an old theatre. The lit letter board shows four groups; picking one changes the letters to its names, and a name opens that project.
import { T, facade, maker, M, bake, artState, reveal, picture, VIEW, clamp, ease } from '../kit.js';
import { DIRECTORY, GROUPS } from '../data.js';
import { SCALE } from '../sound.js';
import { makeFilm, shoot, target } from './studio.js';
import { SILENTS } from './silents.js';
const STILL = 2.9, BW = 12, BH = 6.5, BY = 5.15, BZ = 2.6; // the letter board, in metres
const FRONT = GROUPS.map((g, i) => ({ text: g.title.toUpperCase(), group: i, films: g.ids.map(id => DIRECTORY.findIndex(d => d.id === id)) }));
const PAGES = FRONT.map(g => [...g.films.map(i => ({ text: DIRECTORY[i].title.toUpperCase(), entry: i, films: [i] })), { text: '\u2039 BACK', back: true, films: [] }]);

const QUAD = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
// Old print: silver tones, grain, scratches, dust, a gate that is not quite steady. Changes 12 times a second and never flashes.
const OLD = `float h(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 old(sampler2D m,vec2 q,vec4 box,float id,float f,vec2 fine){float s=h(vec2(id,3.));vec2 w=vec2(h(vec2(f,id))-.5,h(vec2(id,f+9.))-.5)*vec2(.004,.011);vec2 p=clamp(q+w,0.,1.);float l=dot(texture2D(m,box.xy+clamp(p,.004,.996)*box.zw).rgb,vec3(.3,.59,.11));
l=l/(1.+.45*l)*1.38;l=smoothstep(.015,.98,pow(max(l,0.),.68));vec2 e=q-.5;l*=1.-1.35*dot(e,e);l*=.965+.07*h(vec2(f,id+50.));l+=.1*(h(floor(q*fine)+f*7.+id)-.5);
float sx=h(vec2(floor(f/9.),id+20.));l+=.42*(1.-smoothstep(.0012,.0034,abs(q.x-sx-.003*sin(q.y*9.+f))))*step(.35,h(vec2(floor(f/9.),id+31.)))*(.5+.5*h(vec2(floor(q.y*24.),f)));float s2=h(vec2(floor(f/23.),id+70.));l-=.3*(1.-smoothstep(.001,.003,abs(q.x-s2)));
vec2 d=vec2(h(vec2(f,id+80.)),h(vec2(f,id+90.)));l*=1.-.8*(1.-smoothstep(.006,.014,length((q-d)*vec2(1.6,1.))))*step(.55,h(vec2(f,id+99.)));return vec3(1.,.985,.95)*clamp(l,0.,1.);}`;


// Hand-set letters, one name to a line and all the same size: each letter sits a little differently on its rail. Returns the box of every line, in board metres from the bottom left.
function setLetters(c, s, lines) {
  const jig = i => { const v = Math.sin(i * 91.7) * 43758.5453; return v - Math.floor(v) - .5; }, rh = Math.min(1.5, (BH - .4) / lines.length), top = (BH - rh * lines.length) / 2; let id = 0;
  c.fillStyle = '#e9e6dd'; c.fillRect(0, 0, BW * s, BH * s); c.fillStyle = '#00000024'; for (let x = 1.5; x < BW; x += 1.5) c.fillRect(x * s, 0, .018 * s, BH * s);
  const font = m => { c.font = `800 ${m * s}px Archivo, "Arial Narrow", Arial, sans-serif`; }, wide = w => [...w].reduce((n, l) => n + c.measureText(l).width + .035 * s, 0); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; font(1); const size = Math.min(rh * .86, 1.12, (BW - 1.1) * s / Math.max(...lines.map(l => wide(l.text)))), cap = size * .7;
  return lines.map((line, r) => {
    const mid = top + (r + .5) * rh, small = line.back ? .72 : 1, base = (mid + cap * small / 2) * s; if (r) { c.fillStyle = '#0000004d'; c.fillRect(0, (top + r * rh) * s, BW * s, .025 * s); }
    font(size * small); const w = wide(line.text); let x = (BW * s - w) / 2; const x0 = x;
    for (const l of line.text) { const lw = c.measureText(l).width + .035 * s; c.save(); c.translate(x + jig(++id) * .02 * s, base + jig(id + 40) * .022 * s); c.rotate(jig(id + 80) * .022); c.fillStyle = '#00000038'; c.fillText(l, .03 * s, .03 * s); c.fillStyle = line.back ? '#55524c' : '#131313'; c.fillText(l, 0, 0); c.restore(); x += lw; }
    return { x0: x0 / s, x1: x / s, y0: BH - top - (r + 1) * rh, y1: BH - top - r * rh };
  });
}
// The name on top: letters outlined by three tubes, one inside the other.
const neon = (c, w, h) => { c.fillStyle = '#26272a'; c.fillRect(0, 0, w, h); c.font = `800 ${h * .56}px Archivo, Arial, sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const word = [...'EVERYTHING ELSE'], gap = h * .16, wide = word.map(l => c.measureText(l).width + gap), sum = wide.reduce((a, b) => a + b) - gap, q = w * .92 / sum; c.save(); c.translate(w * .04, h * .54); c.scale(q, 1); for (const [k, col] of [[.15, '#f4f1e8'], [.105, '#26272a'], [.062, '#f4f1e8'], [0, '#26272a']]) { let x = 0; word.forEach((l, i) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = h * k; if (k) c.strokeText(l, x, 0); else c.fillText(l, x, 0); x += wide[i]; }); } c.restore(); };

export function create({ sound, still, sweep, gl, light, eye, openEntry, openList }) {
  const group = new T.Group(), fixed = new T.Group(), small = light(); group.add(fixed);
  /* the building; the wall picture is only the light that spills from the sign */
  const spill = document.createElement('canvas'), art = artState(spill), k = maker(fixed), wall = facade('#8f8c86', { art }), stone = facade('#aeaaa1'), dark = facade('#4b4a48'), black = new T.MeshStandardMaterial({ color: '#17181a', roughness: .45 }), silver = new T.MeshStandardMaterial({ color: '#b9bcc0', roughness: .3, metalness: .35 });
  spill.width = 66; spill.height = 81; { const c = spill.getContext('2d'), Y = y => (VIEW.y1 - y) * 5; c.fillStyle = '#000'; c.fillRect(0, 0, 66, 81); let g = c.createLinearGradient(0, Y(3.6), 0, Y(0)); g.addColorStop(0, '#fff6e8'); g.addColorStop(1, '#4a4640'); c.fillStyle = g; c.fillRect(0, Y(3.6), 66, 18); g = c.createLinearGradient(0, Y(14.4), 0, Y(12)); g.addColorStop(0, '#000'); g.addColorStop(1, '#8a857b'); c.fillStyle = g; c.fillRect(0, Y(14.4), 66, 12); art.tex.needsUpdate = true; }
  art.u.uGain.value = .75; k.box(12.6, 13.4, .5, wall, 0, 0, -.25); k.box(12.5, 13.4, 7.6, dark, 0, 0, -4.4); k.box(13, .3, .9, stone, 0, 13.4, -.1); k.box(12.2, .5, .7, stone, 0, 13.7, -.15); for (const s of [-1, 1]) { k.box(.5, 13.4, .6, stone, s * 6.15, 0, .1); k.box(.7, .55, .8, stone, s * 6.15, 0, .15); }
  /* doors, ticket booth, two display cases */
  for (const s of [-1, 1]) { for (const x of [1.45, 2.5]) { k.box(.98, 2.55, .08, black, s * x, 0, .04); k.box(.72, 1.75, .05, M.glass, s * x, .55, .08); k.box(.04, .75, .08, silver, s * (x - .38), .85, .14); } k.box(2.36, 1.72, .16, silver, s * 4.55, .72, .06); k.box(2.2, 1.56, .06, black, s * 4.55, .8, .13); }
  k.add(new T.CylinderGeometry(.72, .78, 1.05, 28), black, 0, .52, .75); k.add(new T.CylinderGeometry(.84, .84, .08, 28), silver, 0, 1.08, .75); k.add(new T.CylinderGeometry(.82, .82, .16, 28), black, 0, 2.34, .75); k.add(new T.CylinderGeometry(.58, .58, 1.2, 28), new T.MeshBasicMaterial({ color: '#c9c3b4' }), 0, 1.7, .75); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; k.box(.05, 1.22, .05, silver, .68 * Math.cos(a), 1.1, .75 + .68 * Math.sin(a)); }
  /* the sign: a deep box over the pavement with a sloped ceiling of bulbs */
  k.box(BW + .3, BH + .3, BZ - .1, black, 0, BY - .15, (BZ - .1) / 2); for (const y of [BY - .17, BY + BH + .03]) k.box(BW + .42, .14, .16, silver, 0, y, BZ); for (const s of [-1, 1]) k.box(.14, BH + .34, .16, silver, s * (BW / 2 + .14), BY - .17, BZ);
  const lowZ = .15, lowY = 3.45, run = Math.hypot(BZ - lowZ, BY - .15 - lowY), pitch = Math.atan2(BY - .15 - lowY, BZ - lowZ), ceiling = new T.Mesh(new T.PlaneGeometry(BW + .1, run), new T.MeshBasicMaterial({ map: picture(256, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8d897f'); g.addColorStop(1, '#4d4a45'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#0004'; for (let x = 0; x < w; x += 16) c.fillRect(x, 0, 2, h); }) })); ceiling.rotation.x = Math.PI / 2 - pitch; ceiling.position.set(0, (lowY + BY - .15) / 2, (lowZ + BZ) / 2); group.add(ceiling);
  for (const s of [-1, 1]) k.plate([[lowZ, lowY], [BZ, BY - .15], [lowZ, BY - .15]], .08, black, s * (BW / 2 + .06)).rotation.y = -Math.PI / 2;
  const LX = 19, LZ = 7, COUNT = LX * LZ, bulbs = new T.InstancedMesh(new T.SphereGeometry(.068, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), COUNT), m4 = new T.Matrix4(), on1 = new T.Color('#fffaf0'), on0 = new T.Color('#8f8a7e'), off = new T.Color('#3a3834'); for (let i = 0; i < COUNT; i++) { const f = (Math.floor(i / LX) + .5) / LZ; bulbs.setMatrixAt(i, m4.makeTranslation((i % LX - (LX - 1) / 2) * .635, lowY + (BY - .15 - lowY) * f - .06, lowZ + (BZ - lowZ) * f + .05)); bulbs.setColorAt(i, still ? on1 : off); } group.add(bulbs);
  const px = small ? 88 : 150, letters = document.createElement('canvas'), sheet = new T.CanvasTexture(letters); letters.width = BW * px; letters.height = Math.round(BH * px); sheet.colorSpace = T.SRGBColorSpace; sheet.anisotropy = 8;
  const boardMat = new T.ShaderMaterial({ uniforms: { m: { value: sheet }, lit: { value: 0 }, box: { value: new T.Vector4(0, 0, 1, 1) }, any: { value: 0 }, f: { value: 0 } }, vertexShader: QUAD, fragmentShader: `varying vec2 u;uniform sampler2D m;uniform float lit,any,f;uniform vec4 box;float h(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 c=texture2D(m,u).rgb;float l=.06+.94*smoothstep(0.,.4,lit*1.4-(1.-u.y));l*=.9+.1*cos((1.-u.y)*37.7);
vec2 e=abs(u-.5);c*=min(l,1.)*(1.-.5*pow(e.x*2.,6.))*(.95+.07*h(floor(u*vec2(620.,390.))+f));vec2 q=smoothstep(vec2(0.),vec2(.012,.018),u-box.xy)*smoothstep(vec2(0.),vec2(.012,.018),box.zw-u);c*=mix(1.,mix(.4,1.12,q.x*q.y),any);gl_FragColor=vec4(c*.92,1.);${OUT}` });
  const board = new T.Mesh(new T.PlaneGeometry(BW, BH), boardMat); board.position.set(0, BY + BH / 2, BZ + .01); group.add(board);
  let page = -1, lines = FRONT, boxes = setLetters(letters.getContext('2d'), px, lines), redo = 2;
  /* the name plate on top */
  const pw = 10.4, ph = 1.72, py = BY + BH + .2, name = picture(small ? 780 : 1300, small ? 129 : 215, neon), nameMat = new T.MeshBasicMaterial({ map: name, color: '#26272a' }), round = (w, h, r) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - r); s.absarc(w / 2 - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w / 2 + r, h); s.absarc(-w / 2 + r, h - r, r, Math.PI / 2, Math.PI); return s; };
  k.add(new T.ExtrudeGeometry(round(pw + .24, ph + .12, .8), { depth: .5, bevelEnabled: false }), silver, 0, py, BZ - .62); { const g = new T.ShapeGeometry(round(pw, ph, .7), 12), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / pw + .5, p.getY(i) / ph); const o = new T.Mesh(g, nameMat); o.position.set(0, py, BZ - .1); group.add(o); } bake(fixed);
  document.fonts?.load('800 40px Archivo').then(() => { boxes = setLetters(letters.getContext('2d'), px, lines); sheet.needsUpdate = true; neon(name.image.getContext('2d'), name.image.width, name.image.height); name.needsUpdate = true; redo = 2; }, () => {});

  /* the films: two in the display cases, all of them in the cards */
  const films = DIRECTORY.map(d => makeFilm(SILENTS[d.id])), full = new T.PlaneGeometry(1, 1), flatCam = new T.OrthographicCamera(-.5, .5, .5, -.5, -1, 1), pass = (uniforms, frag) => { const s = new T.Scene(), m = new T.ShaderMaterial({ uniforms, vertexShader: QUAD, fragmentShader: frag, depthTest: false, depthWrite: false }); s.add(new T.Mesh(full, m)); return { s, u: uniforms }; };
  const cases = [-1, 1].map(s => { const rt = target(small ? 192 : 288, small ? 128 : 192), m = new T.ShaderMaterial({ uniforms: { m: { value: rt.texture }, f: { value: 0 }, id: { value: 0 }, lit: { value: 0 } }, vertexShader: QUAD, fragmentShader: `varying vec2 u;uniform sampler2D m;uniform float f,id,lit;${OLD}void main(){vec3 c=old(m,u,vec4(0.,0.,1.,1.),id,f,vec2(230.,150.));gl_FragColor=vec4(pow(c,vec3(1.9))*lit*.95,1.);${OUT}` }), o = new T.Mesh(full, m); o.scale.set(2.1, 1.46, 1); o.position.set(s * 4.55, 1.58, .175); group.add(o); return { rt, u: m.uniforms }; });

  const ready = DIRECTORY.map(() => false); let hover = -1, near = 0, time = 0, begun = still, lit = still ? 1 : 0, on = false, stepAt = 0, rung = 0, turn = 0, wait = 0, which = 0, wasOff = null, all = still ? 1 : 0;
  const film = (j, i, at) => { shoot(gl, films[i], at, cases[j].rt, 1.44, 1.2); cases[j].u.id.value = i; }, now = j => { const h = hover >= 0 && lines[hover].films.length ? lines[hover].films : null, all = h || lines.flatMap(l => l.films); return all[((h ? 0 : turn) + j * Math.ceil(all.length / 2)) % all.length]; };
  // Changes the letters on the board: the light goes down, then comes back from the top.
  const turnTo = n => { page = n; lines = n < 0 ? FRONT : PAGES[n]; boxes = setLetters(letters.getContext('2d'), px, lines); sheet.needsUpdate = true; hover = -1; near = 0; turn = 0; wait = 0; redo = 2; if (!still) lit = Math.min(lit, .2); };
  const warm = () => { const i = ready.indexOf(false); if (i < 0) return false; shoot(gl, films[i], STILL, one, 1.6); ready[i] = true; redo = 2; return true; }; // out of sight, so the cases never flash through the films
  // The sign stands in front of the wall, so a point on the wall is moved along the line of sight to the sign.
  const side = () => eye().x - group.position.x, zoom = () => (eye().z - BZ) / eye().z, at = p => { if (!p) return -1; const q = zoom(), x = p.x * q + side() * (1 - q) + BW / 2, y = eye().y + (p.y - eye().y) * q - BY; return x < 0 || x > BW ? -1 : boxes.findIndex(b => y > b.y0 && y < b.y1); }, spot = b => { const q = zoom(); return [((b.x0 + b.x1) / 2 - BW / 2 - side() * (1 - q)) / q, eye().y + ((b.y0 + b.y1) / 2 + BY - eye().y) / q]; };

  // The same film, larger, at the top of the project card.
  const one = target(480, 300); let solo = null; const reel = i => canvas => {
    solo ??= pass({ m: { value: one.texture }, f: { value: 0 }, id: { value: 0 } }, `varying vec2 u;uniform sampler2D m;uniform float f,id;${OLD}void main(){gl_FragColor=vec4(old(m,u,vec4(0.,0.,1.,1.),id,f,vec2(480.,300.)),1.);}`);
    const rt = new T.WebGLRenderTarget(480, 300), px = new Uint8Array(480 * 300 * 4), c = canvas.getContext('2d'), img = c.createImageData(480, 300); let n = 0, stop = false;
    const show = () => { if (gl.getContext().isContextLost()) return; shoot(gl, films[i], still ? STILL : .4 + n / 14, one, 1.6); solo.u.f.value = n % 997; solo.u.id.value = i; const old = gl.getRenderTarget(); gl.setRenderTarget(rt); gl.render(solo.s, flatCam); gl.setRenderTarget(old); gl.readRenderTargetPixels(rt, 0, 0, 480, 300, px); for (let y = 0; y < 300; y++) img.data.set(px.subarray((299 - y) * 1920, (300 - y) * 1920), y * 1920); c.putImageData(img, 0, 0); n++; };
    show(); const timer = still ? 0 : setInterval(() => { if (!document.hidden && !stop) show(); }, 1000 / 14); return () => { stop = true; clearInterval(timer); rt.dispose(); };
  };
  return {
    group, warm, half: 6.6, height: 14.6, picture: sheet, get show() { return on ? 1.3 : 0; },
    enter() { on = true; begun = true; }, leave() { on = false; hover = -1; if (page >= 0) turnTo(-1); },
    pointer(type, p) { const i = type === 'out' ? -1 : at(p); if (i !== hover) { hover = i; redo = 2; if (i >= 0) sound.note(SCALE[i % 10], { gain: .1, len: .4 }); } if (type === 'tap' && i >= 0) { const l = lines[i]; sound.hit({ freq: 1500, q: 2, len: .05, gain: .3 }); if (l.entry >= 0) setTimeout(openEntry, 80, { ...DIRECTORY[l.entry], reel: reel(l.entry) }); else turnTo(l.back ? -1 : l.group); } return i >= 0; },
    demo() { sweep([[-3, 11], [3, 9], [0, 8]], 6); }, finish() { openList(); },
    update(dt, beam, current) {
      const live = on && current, u = boardMat.uniforms; reveal(art.u, dt, group, on);
      if (begun && lit < 1) { lit = Math.min(1, lit + dt / (all < 1 ? 1.1 : .55)); all = Math.max(all, lit); redo = 2; if (rung < 4 && lit > .1 + rung * .22) sound.note(SCALE[6 - rung++], { gain: .12, len: .5 }); }
      if (!live && !group.visible) return; time += dt; stepAt += dt; const tick = stepAt > 1 / 12; if (tick) stepAt %= 1 / 12;
      if (live && !still && all >= 1 && hover < 0 && (wait += dt) > 4.5) { wait = 0; turn++; } if (hover >= 0) wait = 0;
      // The name under the pointer stays bright and the rest dim.
      near += ((hover >= 0 ? 1 : 0) - near) * (still ? 1 : Math.min(1, dt * 10)); if (hover >= 0) { const b = boxes[hover]; u.box.value.set((b.x0 - .22) / BW, b.y0 / BH, (b.x1 + .22) / BW, b.y1 / BH); } u.any.value = near; u.lit.value = ease(lit); nameMat.color.setScalar(.15 + .85 * all); ceiling.material.color.setScalar(.25 + .75 * all); for (const c of cases) c.u.lit.value = all;
      if (live && ready.every(Boolean) && (still ? redo > 0 : tick)) { redo--; const j = still ? redo & 1 : which = 1 - which; film(j, now(j), STILL + (still ? 0 : time)); }
      if (tick && live && !still) { const f = Math.floor(time * 12) % 997; u.f.value = f; for (const c of cases) c.u.f.value = f; }
      const glow = all < .5; if (tick && live && (!still || glow !== wasOff)) { wasOff = glow; const s = Math.floor(time * 6); for (let i = 0; i < COUNT; i++) bulbs.setColorAt(i, all < .5 ? off : still || (Math.floor(i / LX) + s) % 4 ? on1 : on0); bulbs.instanceColor.needsUpdate = true; }
    },
    state: () => ({ page, names: lines.map(l => l.text), hover, films: ready.filter(Boolean).length, spots: boxes.map(spot), cases: cases.map(c => c.u.id.value), done: all >= 1 && ready.every(Boolean) }),
  };
}
