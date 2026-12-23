// A small film set. Each film is a lit 3D scene; one set of lights is carried from scene to scene, so 24 films cost one set of shadows.
import { T, picture, seeded } from '../kit.js';
const uRim = { value: new T.Color() }, cache = new Map(), Y = new T.Vector3(0, 1, 0);

// Painted-model material: slightly uneven colour, and a coloured edge light.
export function mat(color, rough = .8, opt = {}) {
  const key = opt.map ? null : color + rough + JSON.stringify(opt); if (key && cache.has(key)) return cache.get(key);
  const m = new T.MeshStandardMaterial({ color, roughness: rough, ...opt });
  m.onBeforeCompile = s => {
    s.uniforms.uRim = uRim; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vO;uniform vec3 uRim;float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.84+.2*n3(vO*5.)+.12*n3(vO*23.);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=uRim*fr*(.3+diffuseColor.rgb);');
  };
  m.customProgramCacheKey = () => 'studio'; if (key) cache.set(key, m); return m;
}
export const lit = (color, k = 1) => { const key = `b${color}${k}`; if (!cache.has(key)) cache.set(key, new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) })); return cache.get(key); };

const soft = picture(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#ffffff70'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const fade = picture(4, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#666'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 4, 128); });
const BALL = new T.SphereGeometry(1, 30, 22), BEAD = new T.SphereGeometry(1, 14, 10);
export const HAIR = new T.SphereGeometry(1, 7, 6);
function rounded(w, h, d, r) {
  const g = new T.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), b = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < p.count; i++) { const s = [Math.sign(p.getX(i)), Math.sign(p.getY(i)), Math.sign(p.getZ(i))]; v.set(p.getX(i) - s[0] * .1, p.getY(i) - s[1] * .1, p.getZ(i) - s[2] * .1).normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, b[0] * s[0] + v.x * r, b[1] * s[1] + v.y * r, b[2] * s[2] + v.z * r); }
  return g;
}

export function makeFilm(build) {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1.45, .1, 160);
  const add = (geo, m, x = 0, y = 0, z = 0, p = scene) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial; p.add(o); return o; };
  const S = {
    T, scene, cam, add, lights: { key: ['#ffe2b8', 3, -4, 7, 5], rim: ['#8fb4ff', 1.6, 4, 5, -6], fill: ['#8fa6d0', '#3a2a22', .9], lamp: ['#ffb060', 0, 0, 2, 2] }, edge: '#445',
    look(x, y, z, tx = 0, ty = 1.3, tz = 0) { cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); },
    sky(...stops) { scene.background = picture(4, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); stops.forEach((k, i) => g.addColorStop(i / (stops.length - 1), k)); c.fillStyle = g; c.fillRect(0, 0, 4, 256); }); }, // top to bottom
    fog(color, a, b) { scene.fog = new T.Fog(color, a, b); },
    ball: (r, m, x, y, z, p) => { const o = add(BALL, m, x, y, z, p); Array.isArray(r) ? o.scale.set(...r) : o.scale.setScalar(r); return o; },
    box: (w, h, d, m, x, y, z, p, r = .05) => add(rounded(w, h, d, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p),
    bar: (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p),
    cyl: (a, b, h, m, x, y, z, p, n = 32, open = false) => add(new T.CylinderGeometry(a, b, h, n, 1, open), m, x, y, z, p),
    lathe: (pts, m, x, y, z, p, n = 40) => add(new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), n), m, x, y, z, p), // points go from bottom to top
    tube: (pts, r, m, p, closed = false) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q)), closed), pts.length * 10, r, 12, closed), m, 0, 0, 0, p),
    ring: (R, r, m, x, y, z, p) => add(new T.TorusGeometry(R, r, 14, 48), m, x, y, z, p),
    flat: (w, h, m, x, y, z, p) => add(new T.PlaneGeometry(w, h), m, x, y, z, p),
    shape: (pts, d, m, x, y, z, p) => add(new T.ExtrudeGeometry(new T.Shape(pts.map(q => new T.Vector2(...q))), { depth: d, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), m, x, y, z, p),
    joint: (p = scene, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; },
    // A limb hanging down from a joint. bone.end is the next joint.
    bone(p, x, y, z, len, a, b, m) { const g = S.joint(p, x, y, z), pts = []; for (let i = 0; i <= 6; i++) { const q = i / 6 * Math.PI / 2; pts.push([Math.max(.0001, b * Math.sin(q)), -len - b * Math.cos(q)]); } for (let i = 0; i <= 6; i++) { const q = i / 6 * Math.PI / 2; pts.push([Math.max(.0001, a * Math.cos(q)), a * Math.sin(q)]); } S.lathe(pts, m, 0, 0, 0, g, 18); g.end = S.joint(g, 0, -len, 0); return g; },
    // A bendy tapered line: tentacles, hair, tails. put(i => [x, y, z]) with i from 0 to 1.
    chain(n, a, b, m, p = scene, geo = BEAD) { const o = new T.InstancedMesh(geo, m, n), k = new T.Matrix4(), d = new T.Vector3(), q = new T.Quaternion(), at = new T.Vector3(), sz = new T.Vector3(); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; p.add(o);
      o.put = f => { const P = Array.from({ length: n }, (_, i) => f(i / (n - 1))); for (let i = 0; i < n; i++) { const u = i / (n - 1), r = a + (b - a) * u, s = P[Math.max(0, i - 1)], e = P[Math.min(n - 1, i + 1)]; d.set(e[0] - s[0], e[1] - s[1], e[2] - s[2]); const len = d.length(); q.setFromUnitVectors(Y, d.divideScalar(len || 1)); o.setMatrixAt(i, k.compose(at.set(...P[i]), q, sz.set(r, i && i < n - 1 ? Math.max(r, len * .85) : r, r))); } o.instanceMatrix.needsUpdate = true; }; return o; }, // each bead is stretched along the line, so it reads as one smooth shape
    rod(a, b, r, m, p = scene) { const v = new T.Vector3(...b).sub(new T.Vector3(...a)), o = add(new T.CylinderGeometry(r, r, v.length(), 14), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, p); o.quaternion.setFromUnitVectors(Y, v.normalize()); return o; },
    glow(color, size, x = 0, y = 0, z = 0, p = scene, alpha = 1) { const o = new T.Sprite(new T.SpriteMaterial({ map: soft, color, transparent: true, opacity: alpha, depthWrite: false, blending: T.AdditiveBlending, fog: false })); o.position.set(x, y, z); o.scale.setScalar(size); p.add(o); return o; },
    // Smoke, dust, steam and spray. put(i, x, y, z, size, alpha)
    puffs(n, color, p = scene) { const s = Array.from({ length: n }, () => { const o = new T.Sprite(new T.SpriteMaterial({ map: soft, color, transparent: true, depthWrite: false })); p.add(o); return o; }); return { put(i, x, y, z, k, a) { s[i].position.set(x, y, z); s[i].scale.setScalar(k); s[i].material.opacity = a; } }; },
    // A shaft of light from the group's middle along +x.
    shaft(len, r, color, alpha, p = scene) { const g = new T.ConeGeometry(r, len, 40, 1, true); g.translate(0, -len / 2, 0); g.rotateZ(Math.PI / 2); const o = new T.Mesh(g, new T.MeshBasicMaterial({ color, map: fade, transparent: true, opacity: alpha, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false })); p.add(o); return o; },
    stars(n, seed = 3, R = 60) { const r = seeded(seed), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([(r() - .5) * R * 1.5, (r() - .3) * R, -R + r() * 10], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const o = new T.Points(g, new T.PointsMaterial({ color: '#fff3dc', size: 2.6, sizeAttenuation: false, map: soft, transparent: true, depthWrite: false, fog: false })); scene.add(o); return o; },
    sea(w, d, color, z = 0, f, rough = .28) { const g = new T.PlaneGeometry(w, d, 72, 44); g.rotateX(-Math.PI / 2); const o = add(g, mat(color, rough, { metalness: .1 }), 0, 0, z), p = g.attributes.position; o.castShadow = false; o.wave = t => { for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i) + z, t)); p.needsUpdate = true; g.computeVertexNormals(); }; return o; },
    // Facing +x. Turn the group to face elsewhere.
    person({ coat, legs = '#2a2a33', skin = '#c98a63', shoes = '#1d1714', p = scene, wide = 1 }) {
      const g = S.joint(p), hip = S.joint(g, 0, 1.02, 0), C = mat(coat), L = mat(legs), K = mat(skin, .6), arms = [], feet = [];
      S.lathe([[.0001, -.1], [.17 * wide, -.09], [.25 * wide, .05], [.27 * wide, .25], [.25, .5], [.21, .66], [.1, .77], [.0001, .79]], C, 0, 0, 0, hip).scale.z = 1.12;
      const head = S.joint(hip, .02, .8, 0); S.cyl(.075, .085, .16, K, 0, .02, 0, head); S.ball([.185, .22, .18], K, .03, .25, 0, head); S.ball([.05, .045, .04], K, .215, .235, 0, head); for (const s of [-1, 1]) { S.ball([.02, .032, .026], mat('#14100e', .3), .185, .3, s * .075, head); S.ball([.03, .05, .025], K, .01, .25, s * .185, head); }
      for (const s of [-1, 1]) { const a = S.bone(hip, 0, .64, s * .27, .34, .09, .07, C), f = S.bone(a.end, 0, 0, 0, .3, .07, .055, C), h = S.ball([.065, .08, .05], K, 0, -.06, 0, f.end); a.rotation.x = -s * .18; arms.push({ a, f, h: f.end, hand: h }); const q = S.bone(hip, 0, 0, s * .13, .48, .125, .09, L), k = S.bone(q.end, 0, 0, 0, .44, .09, .065, L); S.ball([.15, .07, .075], mat(shoes, .4), .06, -.05, 0, k.end); feet.push({ a: q, f: k }); }
      return { g, hip, head, arms, feet, run(p, k = 1) { [0, Math.PI].forEach((o, i) => { feet[i].a.rotation.z = .18 + .95 * k * Math.sin(p + o); feet[i].f.rotation.z = -.2 - 1.25 * k * Math.max(0, Math.cos(p + o)); arms[i].a.rotation.z = -.95 * k * Math.sin(p + o); arms[i].f.rotation.z = 1.35 * k; }); hip.position.y = 1.0 + .07 * k * Math.abs(Math.cos(p)); hip.rotation.z = -.16 * k; } };
    },
  };
  let move = null; return { S, scene, cam, pose(t) { move ??= build(S); move(t); } };
}

let rig = null, tint = new T.Color();
// Takes one picture of a film at time t into a render target. back widens the shot, up lifts the picture inside the frame.
export function shoot(gl, film, t, rt, aspect, back = 1, up = 0) {
  if (!rig) { rig = { g: new T.Group(), key: new T.DirectionalLight(), rim: new T.DirectionalLight(), fill: new T.HemisphereLight(), lamp: new T.PointLight('#fff', 0, 14, 1.6) }; const { key } = rig; key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 40 }); key.shadow.bias = -.0008; key.shadow.normalBias = .03; key.shadow.radius = 3; rig.g.add(key, key.target, rig.rim, rig.rim.target, rig.fill, rig.lamp); }
  film.pose(t); const { cam, scene, S } = film, L = S.lights;
  for (const n of ['key', 'rim', 'lamp']) { const [c, k, x, y, z] = L[n]; rig[n].color.set(c); rig[n].intensity = k; rig[n].position.set(x, y, z); } const [a, b, k] = L.fill; rig.fill.color.set(a); rig.fill.groundColor.set(b); rig.fill.intensity = k; rig.key.target.position.set(...(S.aim || [0, 1, 0])); rig.rim.target.position.set(0, 1, 0);
  scene.add(rig.g); uRim.value.copy(tint.set(S.edge)); cam.aspect = aspect; cam.fov = 2 * Math.atan(Math.tan(Math.PI / 180 * 16) * back) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] -= up; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  const old = gl.getRenderTarget(); gl.shadowMap.needsUpdate = true; gl.setRenderTarget(rt); gl.render(scene, cam); gl.setRenderTarget(old);
}
export const target = (w, h, samples = 4) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples, depthBuffer: samples > 0 }); // samples 0 is for flat copies: no depth, a fraction of the memory
