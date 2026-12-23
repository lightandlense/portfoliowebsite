// The last building: a silent film house. Every other project is a black and white film; picking one opens it.
import { T, facade, maker, M, bake, artState, reveal, VIEW, clamp, ease } from '../kit.js';
import { DIRECTORY } from '../data.js';
import { SCALE } from '../sound.js';
import { makeFilm, shoot, target } from './studio.js';
import { SILENTS } from './silents.js';
const COLS = 3, ROWS = Math.ceil(DIRECTORY.length / COLS), W = 3.3, H = 1.98, PX = 3.98, PY = 2.13, Y0 = 3.55, N = DIRECTORY.length, STILL = 2.9;
export const cell = i => ({ x: (i % COLS - 1) * PX, y: Y0 + (ROWS - 1 - Math.floor(i / COLS)) * PY, w: W, h: H }); // y is the bottom of the frame
const CELL = [320, 192];

const QUAD = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// Old print: silver tones, grain, scratches, dust, a gate that is not quite steady. Changes 12 times a second and never flashes.
const OLD = `float h(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 old(sampler2D m,vec2 q,vec4 box,float id,float f,vec2 fine){float s=h(vec2(id,3.));vec2 w=vec2(h(vec2(f,id))-.5,h(vec2(id,f+9.))-.5)*vec2(.004,.011);vec2 p=clamp(q+w,0.,1.);float l=dot(texture2D(m,box.xy+clamp(p,.004,.996)*box.zw).rgb,vec3(.3,.59,.11));
l=l/(1.+.45*l)*1.38;l=smoothstep(.015,.98,pow(max(l,0.),.68));vec2 e=q-.5;l*=1.-1.35*dot(e,e);l*=.965+.07*h(vec2(f,id+50.));l+=.1*(h(floor(q*fine)+f*7.+id)-.5);
float sx=h(vec2(floor(f/9.),id+20.));l+=.42*(1.-smoothstep(.0012,.0034,abs(q.x-sx-.003*sin(q.y*9.+f))))*step(.35,h(vec2(floor(f/9.),id+31.)))*(.5+.5*h(vec2(floor(q.y*24.),f)));float s2=h(vec2(floor(f/23.),id+70.));l-=.3*(1.-smoothstep(.001,.003,abs(q.x-s2)));
vec2 d=vec2(h(vec2(f,id+80.)),h(vec2(f,id+90.)));l*=1.-.8*(1.-smoothstep(.006,.014,length((q-d)*vec2(1.6,1.))))*step(.55,h(vec2(f,id+99.)));return vec3(1.,.985,.95)*clamp(l,0.,1.);}`;

export function create({ sound, still, sweep, gl, light, openEntry, openList }) {
  const group = new T.Group(), fixed = new T.Group(); group.add(fixed);
  /* the building */
  const art = artState(document.createElement('canvas')), k = maker(fixed), wall = facade('#1d1d1f', { art }), stone = facade('#b5b1a8'), dark = facade('#55534f'), black = new T.MeshStandardMaterial({ color: '#17181a', roughness: .45 }), silver = new T.MeshStandardMaterial({ color: '#b9bcc0', roughness: .3, metalness: .35 });
  art.u.uGain.value = 3.4; k.box(12.2, 10.95, .5, wall, 0, 3.4, -.25); k.box(12.2, 3.4, .5, stone, 0, 0, -.25); k.box(12.1, 14.3, 7.6, dark, 0, 0, -4.4);
  for (const s of [-1, 1]) { k.box(.42, 14.4, .5, stone, s * 6.22, 0, .12); for (let i = -1; i < 2; i++) k.box(.05, 10.4, .06, dark, s * 6.22 + i * .11, 3.6, .39); k.box(.62, .34, .7, stone, s * 6.22, 14.1, .14); k.box(.62, .5, .7, stone, s * 6.22, 0, .14); }
  k.box(13, .26, .85, stone, 0, 14.3, .12); { const pts = [[-4.6, 0]]; for (let i = 0; i <= 28; i++) { const a = Math.PI * (1 - i / 28); pts.push([4.2 * Math.cos(a), 1.55 * Math.sin(a) + .12]); } pts.push([4.6, 0]); k.plate(pts, .45, stone, 0, 14.56, -.2); } const reelSign = new T.Group(); reelSign.position.set(0, 15.3, .3); group.add(reelSign); { const r = maker(reelSign); r.add(new T.TorusGeometry(.52, .06, 10, 40), silver); r.add(new T.TorusGeometry(.12, .05, 8, 20), silver); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; r.add(new T.TorusGeometry(.13, .025, 8, 20), silver, .31 * Math.cos(a), .31 * Math.sin(a), 0); } bake(reelSign); }
  /* canopy, doors, ticket booth */
  k.box(9.4, .78, 1.9, black, 0, 2.66, .95); k.box(9.6, .08, 2.05, silver, 0, 3.42, .97); k.box(9.6, .08, 2.05, silver, 0, 2.6, .97); for (const s of [-1, 1]) for (const x of [1.95, 3.5]) { k.box(1.35, 2.35, .08, black, s * x, 0, .06); k.box(1, 1.45, .05, M.glass, s * x, .65, .1); k.box(.05, .7, .08, silver, s * (x - .5), .85, .16); }
  k.add(new T.CylinderGeometry(.86, .92, 1.05, 28), black, 0, .52, .75); k.add(new T.CylinderGeometry(.98, .98, .08, 28), silver, 0, 1.08, .75); k.add(new T.CylinderGeometry(.95, .95, .16, 28), black, 0, 2.34, .75); k.add(new T.CylinderGeometry(.7, .7, 1.2, 28), new T.MeshBasicMaterial({ color: '#c9c3b4' }), 0, 1.7, .75); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; k.box(.05, 1.22, .05, silver, .8 * Math.cos(a), 1.1, .75 + .8 * Math.sin(a)); } bake(fixed);
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(.055, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), 50), m4 = new T.Matrix4(), on1 = new T.Color('#fffaf0'), on0 = new T.Color('#77736a'); for (let i = 0; i < 50; i++) { bulbs.setMatrixAt(i, m4.makeTranslation(-4.62 + (i % 25) * .385, i < 25 ? 3.36 : 2.71, 1.93)); bulbs.setColorAt(i, on1); } group.add(bulbs);
  const bcv = document.createElement('canvas'), bt = new T.CanvasTexture(bcv); bcv.width = 1080; bcv.height = 60; bt.colorSpace = T.SRGBColorSpace; bt.anisotropy = 4; const board = new T.Mesh(new T.PlaneGeometry(9, .5), new T.MeshBasicMaterial({ map: bt })); board.position.set(0, 3.035, 1.92); group.add(board);

  /* the films */
  const films = DIRECTORY.map(d => makeFilm(SILENTS[d.id])), small = light(), shot = target(...CELL), sheet = target(CELL[0] * COLS, CELL[1] * ROWS, 0), out = target(small ? 924 : 1188, small ? 1134 : 1458, 0); art.tex = out.texture; art.u.uArt.value = out.texture;
  const flatCam = new T.OrthographicCamera(-.5, .5, .5, -.5, -1, 1), full = new T.PlaneGeometry(1, 1), pass = (uniforms, frag) => { const s = new T.Scene(), m = new T.ShaderMaterial({ uniforms, vertexShader: QUAD, fragmentShader: frag, depthTest: false, depthWrite: false }); s.add(new T.Mesh(full, m)); return { s, u: uniforms }; };
  const copy = pass({ m: { value: shot.texture } }, 'varying vec2 u;uniform sampler2D m;void main(){gl_FragColor=texture2D(m,u);}');
  // The wall print: film strips, frames, titles. ink holds titles (red) and the strips with their holes (green).
  const icv = document.createElement('canvas'), ink = new T.CanvasTexture(icv); icv.width = small ? 924 : 1320; icv.height = small ? 1134 : 1620; ink.minFilter = T.LinearFilter; ink.generateMipmaps = false;
  const print = pass({ m: { value: sheet.texture }, ink: { value: ink }, f: { value: 0 }, lit: { value: DIRECTORY.map(() => 0) }, hov: { value: -1 }, any: { value: 0 } }, `varying vec2 u;uniform sampler2D m,ink;uniform float f,hov,any;uniform float lit[${N}];${OLD}
void main(){vec2 p=vec2(mix(${VIEW.x0.toFixed(1)},${VIEW.x1.toFixed(1)},u.x),mix(${VIEW.y0.toFixed(1)},${VIEW.y1.toFixed(1)},u.y));vec4 t=texture2D(ink,u);vec3 c=vec3(.05)*t.g+vec3(.62,.6,.55)*t.b;
for(int i=0;i<${N};i++){float r=floor(float(i)/${COLS}.),k=float(i)-r*${COLS}.;vec2 o=vec2((k-1.)*${PX.toFixed(2)}-${(W / 2).toFixed(2)},${Y0.toFixed(2)}+(${ROWS - 1}.-r)*${PY.toFixed(2)});vec2 q=(p-o)/vec2(${W.toFixed(2)},${H.toFixed(2)});
if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float me=1.-step(.5,abs(float(i)-hov));vec2 z=mix(q,.5+(q-.5)*.93,me*any);vec3 a=old(m,z,vec4(k/${COLS}.,(${ROWS - 1}.-r)/${ROWS}.,1./${COLS}.,1./${ROWS}.),float(i),f,vec2(230.,140.));a*=mix(1.,.28,smoothstep(.55,.08,q.y));a=mix(a,vec3(.98,.965,.92),t.r);c=a*lit[i]*mix(1.,mix(.42,1.12,me),any);}}
gl_FragColor=vec4(pow(.1*step(.02,c.r)*step(t.b,.5)+.9*c,vec3(1.9)),1.);}`);
  function letter() {
    const s = icv.width / (VIEW.x1 - VIEW.x0), c = icv.getContext('2d'), X = x => (x - VIEW.x0) * s, Yp = y => (VIEW.y1 - y) * s; c.fillStyle = '#000'; c.fillRect(0, 0, icv.width, icv.height);
    for (let i = 0; i < COLS; i++) { const x = (i - 1) * PX, hw = W / 2 + .3; c.fillStyle = '#0f0'; c.fillRect(X(x - hw), Yp(Y0 + ROWS * PY + .02), hw * 2 * s, (ROWS * PY + .14) * s); c.fillStyle = '#00f'; for (let y = Y0 + .02; y < Y0 + ROWS * PY; y += .2663) for (const q of [-1, 1]) { c.beginPath(); c.roundRect(X(x + q * (W / 2 + .155) - .07), Yp(y + .13), .14 * s, .13 * s, .03 * s); c.fill(); } }
    c.globalCompositeOperation = 'lighter'; c.fillStyle = '#f00'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const size = small ? .4 : .37, max = (W - .24) * s;
    DIRECTORY.forEach((d, i) => { const q = cell(i), w = d.title.split(' '); c.font = `400 ${size * s}px Limelight, Georgia, serif`; let rows = [d.title]; if (c.measureText(d.title).width > max) { let cut = 1, best = 1e9; for (let j = 1; j < w.length; j++) { const v = Math.max(c.measureText(w.slice(0, j).join(' ')).width, c.measureText(w.slice(j).join(' ')).width); if (v < best) { best = v; cut = j; } } rows = [w.slice(0, cut).join(' '), w.slice(cut).join(' ')]; } rows.forEach((r, j) => c.fillText(r, X(q.x), Yp(q.y + .17 + (rows.length - 1 - j) * size * .98), max)); });
    c.globalCompositeOperation = 'source-over'; ink.needsUpdate = true; const b = bcv.getContext('2d'); b.fillStyle = '#eeeae0'; b.fillRect(0, 0, 1080, 60); b.fillStyle = '#141414'; b.font = '400 50px Limelight, Georgia, serif'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText('SILENT FILMS   ·   PICK ONE', 540, 33, 1040); bt.needsUpdate = true;
  }
  letter(); document.fonts?.load('400 40px Limelight').then(() => { letter(); redo = 2; }, () => {});

  const lit = DIRECTORY.map(() => still ? 1 : 0), ready = DIRECTORY.map(() => false); let hover = -1, near = 0, next = 0, time = 0, t = still ? 9 : -1, on = false, stepAt = 0, redo = 2, rung = 0;
  const film = (i, at) => { shoot(gl, films[i], at, shot, CELL[0] / CELL[1], 1.28, .26); const old = gl.getRenderTarget(), auto = gl.autoClear; gl.autoClear = false; sheet.viewport.set(i % COLS * CELL[0], (ROWS - 1 - Math.floor(i / COLS)) * CELL[1], ...CELL); gl.setRenderTarget(sheet); gl.render(copy.s, flatCam); gl.setRenderTarget(old); gl.autoClear = auto; ready[i] = true; };
  const warm = () => { const i = ready.indexOf(false); if (i < 0) return false; film(i, STILL); redo = 2; return true; };
  const at = p => p ? DIRECTORY.findIndex((_, i) => { const w = cell(i); return Math.abs(p.x - w.x) < PX / 2 && p.y > w.y - .08 && p.y < w.y + PY - .08; }) : -1;

  // The same film, larger, at the top of the project card.
  const one = target(480, 300); let solo = null; const reel = i => canvas => {
    solo ??= pass({ m: { value: one.texture }, f: { value: 0 }, id: { value: 0 } }, `varying vec2 u;uniform sampler2D m;uniform float f,id;${OLD}void main(){gl_FragColor=vec4(old(m,u,vec4(0.,0.,1.,1.),id,f,vec2(480.,300.)),1.);}`);
    const rt = new T.WebGLRenderTarget(480, 300), px = new Uint8Array(480 * 300 * 4), c = canvas.getContext('2d'), img = c.createImageData(480, 300); let n = 0, stop = false;
    const show = () => { if (gl.getContext().isContextLost()) return; shoot(gl, films[i], still ? STILL : .4 + n / 14, one, 1.6); solo.u.f.value = n % 997; solo.u.id.value = i; const old = gl.getRenderTarget(); gl.setRenderTarget(rt); gl.render(solo.s, flatCam); gl.setRenderTarget(old); gl.readRenderTargetPixels(rt, 0, 0, 480, 300, px); for (let y = 0; y < 300; y++) img.data.set(px.subarray((299 - y) * 1920, (300 - y) * 1920), y * 1920); c.putImageData(img, 0, 0); n++; };
    show(); const timer = still ? 0 : setInterval(() => { if (!document.hidden && !stop) show(); }, 1000 / 14); return () => { stop = true; clearInterval(timer); rt.dispose(); };
  };
  return {
    group, warm, half: 6.6, height: 14.6, picture: out.texture, get show() { return on ? 1.3 : 0; },
    enter() { on = true; if (t < 0) t = 0; }, leave() { on = false; hover = -1; },
    pointer(type, p) { const i = type === 'out' ? -1 : at(p); if (i !== hover) { hover = i; redo = Math.max(redo, 1); if (i >= 0) sound.note(SCALE[i % 10], { gain: .1, len: .4 }); } if (type === 'tap' && i >= 0) { sound.hit({ freq: 1500, q: 2, len: .05, gain: .3 }); setTimeout(openEntry, 80, { ...DIRECTORY[i], reel: reel(i) }); } return i >= 0; },
    demo() { sweep([[-3, 12], [3, 9], [0, 7]], 6); }, finish() { openList(); },
    update(dt, beam, current) {
      const live = on && current; reveal(art.u, dt, group, on); near += ((hover >= 0 ? 1 : 0) - near) * Math.min(1, dt * 10); if (hover >= 0) print.u.hov.value = hover; print.u.any.value = near; if (!still) reelSign.rotation.z -= dt * .5;
      if (t >= 0 && t < 3) { t += dt; lit.forEach((v, i) => { lit[i] = ease(clamp((t - .1 - i * .09) / .35)); }); while (rung < ROWS && t > .1 + rung * .27) sound.note(SCALE[9 - rung++], { gain: .12, len: .5 }); if (t >= 3) lit.fill(1); redo = 2; }
      if (!live && !group.visible) return; time += dt; stepAt += dt; const tick = stepAt > 1 / 12; if (tick) stepAt %= 1 / 12;
      if (live && !still && ready.every(Boolean)) { if (hover >= 0) film(hover, STILL + time); for (let j = 0; j < (light() ? 1 : 2); j++) { if (next !== hover) film(next, STILL + time); next = (next + 1) % N; } }
      if (tick && live) { const s = Math.floor(time * 5); for (let i = 0; i < 50; i++) bulbs.setColorAt(i, still || (i + s) % 4 ? on1 : on0); bulbs.instanceColor.needsUpdate = true; }
      if (live && !still ? tick || near > .01 : redo > 0 || (still && live && Math.abs(near - Math.round(near)) > .002)) { redo--; if (!still) print.u.f.value = Math.floor(time * 12) % 997; print.u.lit.value = lit; const old = gl.getRenderTarget(); gl.setRenderTarget(out); gl.render(print.s, flatCam); gl.setRenderTarget(old); }
    },
    state: () => ({ lit: lit.filter(v => v >= 1).length, hover, films: ready.filter(Boolean).length, done: lit.every(v => v >= 1) }),
  };
}
