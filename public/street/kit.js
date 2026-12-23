import * as T from './vendor/three.module.min.js';
export { T };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const VIEW = { x0: -6.6, x1: 6.6, y0: 0, y1: 16.2 }; // the wall area that projected art covers, in metres
export const shared = { uBeam: { value: new T.Matrix4() } };

export const artState = canvas => {
  const tex = new T.CanvasTexture(canvas); tex.colorSpace = T.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = T.LinearFilter;
  return { tex, u: { uArt: { value: tex }, uFrom: { value: new T.Vector2() }, uR: { value: 0 }, uShow: { value: 0 }, uX: { value: 0 }, uHalf: { value: 6.45 }, uGain: { value: 1.75 } } };
};

// Brick or stone, plus optional projected art that the beam reveals.
export function facade(color, { brick = false, art = null, ...opt } = {}) {
  const m = new T.MeshStandardMaterial({ color, roughness: .92, ...opt });
  m.defines = { ...m.defines, BRICK: +brick, ART: +!!art };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, art ? art.u : {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vWN=mat3(modelMatrix)*objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;varying vec3 vWN;uniform mat4 uBeam;
#if ART==1
uniform sampler2D uArt;uniform vec2 uFrom;uniform float uR,uShow,uX,uHalf,uGain;
#endif
float hs(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec2 q=abs(vWN.x)>.6?vW.zy:vW.xy;float grime=.72+.28*ns(q*.9)+.16*(ns(q*vec2(6.,.7))-.5);
#if BRICK==1
vec2 b=q/vec2(.34,.125);b.x+=.5*mod(floor(b.y),2.);vec2 e=fract(b);float aa=clamp(fwidth(b.y)*.9,0.,.5);
float mort=min(smoothstep(.0,.05+aa,min(e.x,1.-e.x)),smoothstep(.0,.13+aa,min(e.y,1.-e.y)));
diffuseColor.rgb*=mix(1.,mix(.6,.82+.36*hs(floor(b)),mort),1.-smoothstep(.5,1.4,fwidth(b.y)));
#endif
diffuseColor.rgb*=grime;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
#if ART==1
vec2 l=vec2(vW.x-uX,vW.y);vec4 bp=uBeam*vec4(vW,1.);vec2 bd=smoothstep(vec2(.80,.51),vec2(.70,.43),abs(bp.xy/bp.w));float beam=bd.x*bd.y*step(0.,bp.w);
float own=1.-smoothstep(uHalf-.03,uHalf+.05,abs(l.x));float d=distance(l,uFrom)+.7*(ns(l*1.4)-.5);
float open=smoothstep(uR,uR-1.6,d)*own;float edge=open*smoothstep(uR-2.2,uR-.6,d);
vec3 pic=texture2D(uArt,(l-vec2(${VIEW.x0.toFixed(2)},${VIEW.y0.toFixed(2)}))/vec2(${(VIEW.x1 - VIEW.x0).toFixed(2)},${(VIEW.y1 - VIEW.y0).toFixed(2)})).rgb;
vec3 wall=min(vec3(1.),mix(vec3(.85),diffuseColor.rgb*1.9,.62));float face=smoothstep(.1,.6,vWN.z);
totalEmissiveRadiance+=pic*wall*face*max(beam*own*mix(1.1,.35,uShow),open*(uGain+.6*beam*min(1.,uGain)))+vec3(1.,.72,.4)*edge*.35*face*uShow*wall;
#endif`);
  };
  m.customProgramCacheKey = () => `f${+brick}${+!!art}`;
  return m;
}

// Small builder so each building reads as a list of parts. y is the bottom of a box.
export function maker(group) {
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; group.add(o); return o; };
  const box = (w, h, d, mat, x, y, z) => add(new T.BoxGeometry(w, h, d), mat, x, y + h / 2, z);
  const plate = (pts, depth, mat, x = 0, y = 0, z = 0, holes = []) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); s.holes.push(...holes); return add(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 }), mat, x, y, z); };
  return { add, box, plate };
}
export const M = {
  stone: facade('#d8ccb4'), wood: facade('#5b4a3a'), glass: new T.MeshStandardMaterial({ color: '#141a20', roughness: .3 }), lamp: new T.MeshBasicMaterial({ color: '#c98a4a' }), iron: new T.MeshStandardMaterial({ color: '#4b535c', roughness: .6 }),
};

// Joins all the parts of a group that share a material, so detail stays cheap on phones.
export function bake(group) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), sets = new Map(), m4 = new T.Matrix4();
  group.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.live) { const k = o.material.uuid + o.castShadow; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); } });
  for (const list of sets.values()) {
    if (list.length < 2) continue; const parts = list.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return g.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld)); }), out = new T.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(parts.reduce((s, g) => s + g.attributes[name].array.length, 0)); let i = 0; for (const g of parts) { a.set(g.attributes[name].array, i); i += g.attributes[name].array.length; } out.setAttribute(name, new T.BufferAttribute(a, size)); }
    const mesh = new T.Mesh(out, list[0].material); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = list[0].receiveShadow;
    for (const o of list) { o.removeFromParent(); o.geometry.dispose(); } parts.forEach(g => g.dispose()); group.add(mesh);
  }
  return group;
}
// A picture drawn once with Canvas 2D. draw(c, w, h) uses normal canvas directions.
export function picture(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const seeded = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;

// Fades projected art up when the visitor arrives and away when they leave.
const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export function reveal(u, dt, group, on) { if (still) dt = 9; // no fade or sweep with reduced motion
  u.uX.value = group.position.x; u.uShow.value += ((on ? .75 : 0) - u.uShow.value) * Math.min(1, dt * 2.5); u.uFrom.value.set(0, 6); u.uR.value = on ? Math.min(26, u.uR.value + dt * 20) : Math.max(0, u.uR.value - dt * 16); }

// A picture the size of the front wall. Draw in metres: x from the middle, y up from the ground.
export function wallArt(ppm = 70) {
  const cv = document.createElement('canvas'); cv.width = (VIEW.x1 - VIEW.x0) * ppm; cv.height = (VIEW.y1 - VIEW.y0) * ppm; const c = cv.getContext('2d'), art = artState(cv); art.u.uHalf.value = 6.62;
  const metres = k => k.setTransform(ppm, 0, 0, -ppm, -VIEW.x0 * ppm, VIEW.y1 * ppm); let odd = false, hold = 0, was = false;
  return {
    c, art, ppm, metres, tex: art.tex,
    layer() { const l = document.createElement('canvas'); l.width = cv.width; l.height = cv.height; const k = l.getContext('2d'); metres(k); return k; },
    stamp(k) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(k.canvas, 0, 0); c.restore(); },
    clear(k = c) { k.save(); k.setTransform(1, 0, 0, 1, 0, 0); if (k === c) { k.fillStyle = '#000'; k.fillRect(0, 0, cv.width, cv.height); } else k.clearRect(0, 0, cv.width, cv.height); k.restore(); metres(k); },
    // Fades the picture up when the visitor arrives, and says if this frame should be redrawn: 30 a second while busy, not at all when nothing changes.
    tick(dt, group, on, busy = true) { if (on && !was) hold = 1.5; was = on; hold = busy ? Math.max(hold, .4) : hold - dt; reveal(art.u, dt, group, on); odd = !odd; if (on && odd && hold > 0) { art.tex.needsUpdate = true; return true; } return false; },
  };
}
// Text and pictures inside a drawing where y points up.
export function say(c, text, x, y, size, color, { align = 'center', weight = 780, max, angle = 0 } = {}) { c.save(); c.translate(x, y); c.rotate(angle); c.scale(size / 100, -size / 100); c.font = `${weight} 100px Archivo, Arial, sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(text, 0, 0, max ? max * 100 / size : undefined); c.restore(); }
export const disc = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
export const path = (c, pts, close) => { c.beginPath(); pts.forEach(p => c.lineTo(...p)); if (close) c.closePath(); };
