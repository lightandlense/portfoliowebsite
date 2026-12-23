import * as T from './vendor/three.module.min.js';
export { T };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const VIEW = { x0: -6.6, x1: 6.6, y0: 0, y1: 16.2 }; // the wall area that projected art covers, in metres
export const shared = { uBeam: { value: new T.Matrix4() } };

export const artState = canvas => {
  const tex = new T.CanvasTexture(canvas); tex.colorSpace = T.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = T.LinearFilter;
  return { tex, u: { uArt: { value: tex }, uFrom: { value: new T.Vector2() }, uR: { value: 0 }, uShow: { value: 0 }, uX: { value: 0 }, uHalf: { value: 6.45 } } };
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
uniform sampler2D uArt;uniform vec2 uFrom;uniform float uR,uShow,uX,uHalf;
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
vec3 wall=mix(vec3(.85),diffuseColor.rgb*1.9,.62);float face=smoothstep(.1,.6,vWN.z);
totalEmissiveRadiance+=pic*wall*face*max(beam*own*mix(1.1,.35,uShow),open*(1.75+.6*beam))+vec3(1.,.72,.4)*edge*.35*face*uShow*wall;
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
  stone: facade('#d8ccb4'), wood: facade('#5b4a3a'), glass: new T.MeshStandardMaterial({ color: '#141a20', roughness: .3 }), lamp: new T.MeshBasicMaterial({ color: '#c98a4a' }), iron: new T.MeshStandardMaterial({ color: '#3a4047', roughness: .6 }),
};
