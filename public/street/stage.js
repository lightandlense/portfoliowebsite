import { T, shared, facade, maker, M } from './kit.js';
import { SPACING, slotX } from './nav.js';

export function createStage(canvas, count) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 220); scene.fog = new T.Fog('#1b2430', 30, 75);
  const sky = new T.Mesh(new T.SphereGeometry(100, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 c=mix(vec3(.13,.115,.13),vec3(.018,.03,.055),smoothstep(0.,.42,clamp(p.y,0.,1.)));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); scene.add(sky);
  scene.add(new T.HemisphereLight('#8ea6c8', '#2b2420', .62)); const moon = new T.DirectionalLight('#9db8e0', .75), moonAim = new T.Object3D(); moon.target = moonAim; scene.add(moon, moonAim);

  /* projector, rides along with the visitor */
  const lamp = new T.SpotLight('#fff0d2', 5, 0, .235, .15, 0); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -.0006; lamp.shadow.normalBias = .03; lamp.shadow.camera.near = 2; lamp.shadow.camera.far = 50; scene.add(lamp, lamp.target);
  const gate = document.createElement('canvas'); gate.width = gate.height = 256; { const c = gate.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#ffffff24'; for (let i = 0; i < 9; i++) c.fillRect(26 + i, 64 + i, 204 - 2 * i, 128 - 2 * i); c.fillStyle = '#fff'; c.fillRect(35, 73, 186, 110); } lamp.map = new T.CanvasTexture(gate);
  const rig = new T.Group(); scene.add(rig);
  { const m = new T.MeshStandardMaterial({ color: '#7b8088', roughness: .7, emissive: '#1a1d22' }), k = maker(rig); k.box(1.1, .8, .8, m, 0, 0, 0); k.box(.85, .34, .8, m, 0, .83, 0);
    const g = document.createElement('canvas'); g.width = g.height = 64; const c = g.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff3da'); r.addColorStop(.25, '#ffdf9e70'); r.addColorStop(1, '#ffdf9e00'); c.fillStyle = r; c.fillRect(0, 0, 64, 64);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(g), blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(1.7); s.position.set(.2, 1.25, -.5); rig.add(s); rig.traverse(o => { o.castShadow = false; }); }
  const N = 34, haze = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 u;varying float f;varying vec3 w;void main(){u=uv;f=float(gl_InstanceID)/34.;vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying vec2 u;varying float f;varying vec3 w;uniform float t,k;void main(){vec2 a=smoothstep(vec2(0.),vec2(.22),u)*smoothstep(vec2(0.),vec2(.22),1.-u);float n=.75+.25*sin(w.x*1.1+t*.35)*sin(w.y*1.5-t*.27+w.z);gl_FragColor=vec4(vec3(1.,.9,.72)*a.x*a.y*n*k*mix(.075,.011,sqrt(f)),1.);}' }), N); haze.frustumCulled = false; scene.add(haze);

  /* fixed street furniture: one long pavement, and a low dark building in each gap */
  const len = slotX(count - 1), fixed = [];
  { const g = new T.Group(); scene.add(g); const k = maker(g); k.box(len + 160, .16, 3.2, new T.MeshStandardMaterial({ color: '#8b8a86', roughness: .95 }), len / 2, 0, 1.9); }
  const TONES = ['#4b5257', '#5a4b45', '#53504a'];
  for (let i = -1; i < count; i++) { // -1 and the last one close the ends
    const g = new T.Group(); g.position.x = slotX(i) + SPACING / 2; scene.add(g); fixed.push(g); const k = maker(g), wall = facade(TONES[(i + 3) % 3], { brick: true }), h = [8.2, 10.4, 7.2, 9.4][(i + 4) % 4], w = 10.6;
    k.box(w, h, 8, wall, 0, 0, -4.9); k.box(w + .3, .3, 8.3, wall, 0, h, -4.85);
    for (const y of [1.4, 4.4, 7.2]) if (y + 2.2 < h) for (const x of [-3.5, 0, 3.5]) { const lit = (i * 3 + y * 5 + x) % 7 === 0 || (y === 4.4 && x === (i % 2 ? 3.5 : -3.5)); k.box(1.3, 1.9, .05, lit ? M.lamp : M.glass, x, y, -.89); k.box(1.6, .14, .2, M.stone, x, y - .14, -.8); }
  }

  /* wet road: one mirrored picture of the street, blurred */
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }), mcam = new T.PerspectiveCamera();
  const road = new T.Mesh(new T.PlaneGeometry(180, 60), new T.ShaderMaterial({ uniforms: { r: { value: rt.texture }, res: { value: new T.Vector2() } }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;uniform sampler2D r;uniform vec2 res;
float h(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 s=gl_FragCoord.xy/res;s.y=1.-s.y;float pud=smoothstep(.42,.66,n(w.xz*vec2(.32,.55))*.7+n(w.xz*1.3)*.3);vec2 o=(vec2(n(w.xz*vec2(7.,16.)),n(w.xz*vec2(9.,14.)+7.))-.5)*mix(.007,.0012,pud);float far=clamp((w.z-3.)/12.,0.,1.);float bl=mix(.05,.012,pud)*(.35+far);vec3 c=vec3(0.);float tw=0.;
for(int i=-5;i<=5;i++){float f=float(i)/5.,g=exp(-f*f*2.);c+=texture2D(r,clamp(s+o+vec2(f*bl*.12,f*bl),.001,.999)).rgb*g;tw+=g;}c/=tw;
vec3 base=vec3(.034,.036,.041)*(.55+.5*n(w.xz*14.)+.4*n(w.xz*1.1));float dash=(1.-smoothstep(.07,.1,abs(w.z-9.)))*step(.45,fract(w.x/3.6+.2))*(.5+.5*n(w.xz*8.));base+=vec3(.2,.17,.09)*dash;gl_FragColor=vec4(base+c*mix(.2,.62,pud),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); road.rotation.x = -Math.PI / 2; road.position.z = 33.5; scene.add(road);

  let best = 0, locked = false, D = 30, lookY = 6, off = [-7.5, 13], halfW = 20, dpr = 1, level = 0, slow = 0, seen = 0, odd = false, max = 1;
  const LEVELS = [1, .78, .6, .48];
  function size() {
    const w = innerWidth, h = innerHeight, a = w / h, narrow = a < .9, half = Math.tan(cam.fov * Math.PI / 360);
    max = Math.min(devicePixelRatio || 1, narrow ? 1.75 : 2); dpr = Math.max(.6, max * LEVELS[level]); gl.setPixelRatio(dpr); gl.setSize(w, h, false);
    D = Math.max(20.5 / (2 * half), 13.8 / (2 * half * a)); lookY = narrow ? 5.6 : 6.2; off = narrow ? [-3.6, 16] : [-7.5, 13]; halfW = D * half * a; cam.aspect = a; cam.updateProjectionMatrix(); mcam.projectionMatrix.copy(cam.projectionMatrix); mcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    scene.fog.near = D - 4; scene.fog.far = D + 42; const b = gl.getDrawingBufferSize(new T.Vector2()); road.material.uniforms.res.value.copy(b); rt.setSize(Math.max(2, b.x >> 1), Math.max(2, b.y >> 1));
  }
  addEventListener('resize', size); size();

  const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 0, 1), 0), v2 = new T.Vector2(), hit = new T.Vector3(), dir = new T.Vector3(), o3 = new T.Object3D();
  return {
    scene, gl, fixed,
    get metresPerPixel() { return 2 * halfW / innerWidth; },
    sees: (x, half) => Math.abs(x - cam.position.x) < halfW + half + 1,
    // Screen point to a point on the building line, in street metres. Below y = 0 means the road.
    toWall(px, py) { ray.setFromCamera(v2.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), cam); return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, y: hit.y } : null; },
    moveTo(x) {
      cam.position.set(x, 3.1, D); cam.lookAt(x, lookY, 0); cam.updateMatrixWorld(); mcam.position.set(x, -3.1, D); mcam.lookAt(x, -lookY, 0); mcam.updateMatrixWorld();
      sky.position.x = road.position.x = moonAim.position.x = x; moon.position.set(x + 9, 16, 12); lamp.position.set(x + off[0], 1, off[1]); rig.position.set(x + off[0] - .2, 0, off[1] + .4);
      for (const g of fixed) g.visible = Math.abs(g.position.x - x) < halfW + 7;
    },
    aim(at, show) { lamp.target.position.set(at.x, at.y, 0); lamp.intensity = T.MathUtils.lerp(5, 1.7, show); haze.material.uniforms.k.value = 1 - .45 * show; },
    render(time) {
      scene.updateMatrixWorld(); lamp.shadow.updateMatrices(lamp); const sc = lamp.shadow.camera; shared.uBeam.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse);
      const to = lamp.target.position; dir.subVectors(to, lamp.position); const L = dir.length(), tan = Math.tan(lamp.angle);
      for (let i = 0; i < N; i++) { const f = .02 + .93 * i / (N - 1); o3.position.copy(lamp.position).addScaledVector(dir, f); o3.lookAt(to); o3.scale.set(f * L * tan * 1.6, f * L * tan * 1.02, 1); o3.updateMatrix(); haze.setMatrixAt(i, o3.matrix); } haze.instanceMatrix.needsUpdate = true; haze.material.uniforms.t.value = time;
      gl.shadowMap.needsUpdate = true; odd = !odd;
      if (level < 3 || odd) { road.visible = haze.visible = false; gl.setRenderTarget(rt); gl.render(scene, mcam); gl.setRenderTarget(null); road.visible = haze.visible = true; }
      gl.render(scene, cam);
    },
    // Lower the resolution in steps if this device cannot keep up.
    pace(ms) { if (ms > 250) return; if (++seen < 40) return; slow = slow ? slow * .95 + ms * .05 : ms; 
      if (best && seen === 130) { if (slow > best * .9) { level--; locked = true; size(); } best = 0; } // no real gain: the device caps its own speed, so keep the sharper picture
      if (!locked && !best && seen > 130 && slow > 27 && level < LEVELS.length - 1) { best = slow; level++; slow = 0; seen = 0; size(); } },
    get level() { return level; }, get max() { return max; },
  };
}
