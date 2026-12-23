// The projector: a show projector on a road case, with a laptop running the picture.
import { T, maker, bake, picture } from './kit.js';

const FONT = '700 {}px Archivo, Arial, sans-serif', font = n => FONT.replace('{}', n);
const std = (color, roughness, metalness = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...o });

const back = () => picture(512, 300, (c, w, h) => { // connector panel
  c.fillStyle = '#2b2f35'; c.fillRect(0, 0, w, h); c.fillStyle = '#17191d'; c.fillRect(14, 14, 300, 130);
  const ring = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  for (let i = 0; i < 4; i++) { ring(48 + i * 44, 50, 16, '#8b9097'); ring(48 + i * 44, 50, 12, '#0c0d10'); for (const a of [0, 2.1, 4.2]) ring(48 + i * 44 + 6 * Math.cos(a), 50 + 6 * Math.sin(a), 2, '#c9ced4'); }
  for (let i = 0; i < 3; i++) { c.fillStyle = '#9aa0a7'; c.fillRect(34 + i * 54, 92, 42, 20); c.fillStyle = '#0c0d10'; c.fillRect(38 + i * 54, 96, 34, 11); }
  ring(262, 50, 22, '#2f62c8'); ring(262, 50, 13, '#0c0d10'); ring(262, 108, 22, '#c9ced4'); ring(262, 108, 13, '#0c0d10');
  c.fillStyle = '#c9ced4'; c.font = font(11); ['IN 1', 'IN 2', 'IN 3', 'OUT'].forEach((t, i) => c.fillText(t, 36 + i * 44, 80)); ['HDMI', 'DP', 'LAN'].forEach((t, i) => c.fillText(t, 38 + i * 54, 130));
  c.fillStyle = '#0a1c22'; c.fillRect(332, 18, 164, 92); c.fillStyle = '#8fe3e8'; c.font = font(17); c.fillText('SHUTTER OPEN', 342, 42); c.fillText('LAMP 100%', 342, 66); c.fillStyle = '#3f8f96'; for (let i = 0; i < 12; i++) c.fillRect(342 + i * 12, 96 - i * 1.3, 8, 4 + i * 1.3);
  for (let i = 0; i < 5; i++) ring(346 + i * 34, 130, 7, i === 1 ? '#5fe08a' : '#4a4f57');
  c.fillStyle = '#121417'; for (let x = 0; x < 26; x++) for (let y = 0; y < 6; y++) { c.beginPath(); c.arc(26 + x * 18.4, 170 + y * 21, 6.4, 0, 7); c.fill(); }
});
const label = () => picture(512, 256, (c, w, h) => { c.fillStyle = '#e9e2d0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#15181d'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#15181d'; c.font = font(62); c.fillText('LIGHT & LENSE', 32, 92, 448); c.font = font(46); c.fillText('PROJECTOR 1', 32, 156); c.font = font(30); c.fillText('THIS WAY UP', 32, 214); c.fillRect(392, 150, 14, 66); c.beginPath(); c.moveTo(370, 160); c.lineTo(399, 122); c.lineTo(428, 160); c.fill(); });
const keys = () => picture(256, 160, (c, w, h) => { c.fillStyle = '#6d737b'; c.fillRect(0, 0, w, h); c.fillStyle = '#23262b'; for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) c.fillRect(14 + x * 17.8, 12 + y * 15, 14.5, 12); c.fillStyle = '#5b6169'; c.fillRect(86, 98, 84, 50); });
const desk = () => picture(512, 320, (c, w, h) => { // mapping software around the live picture
  c.fillStyle = '#15191f'; c.fillRect(0, 0, w, h); c.fillStyle = '#242b34'; c.fillRect(0, 0, w, 22); c.fillRect(250, 34, 250, 150); c.fillRect(250, 196, 250, 112); c.fillStyle = '#e8743b'; c.fillRect(8, 7, 60, 8); c.fillStyle = '#4a5562'; for (let i = 0; i < 5; i++) c.fillRect(90 + i * 40, 7, 28, 8);
  ['#e8743b', '#6bb7c9', '#d9c36a', '#8f7fd0', '#79b27a'].forEach((k, i) => { c.fillStyle = '#323c48'; c.fillRect(262, 46 + i * 27, 226, 20); c.fillStyle = k; c.fillRect(262 + i * 17, 49 + i * 27, 90 + (i * 53) % 80, 14); });
  c.strokeStyle = '#8fe3e8'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x < 226; x += 2) c.lineTo(262 + x, 252 + 30 * Math.sin(x * .19) * Math.sin(x * .031)); c.stroke();
});

export function createProjector() {
  const rig = new T.Group(), turn = new T.Group(), head = new T.Group(), fixed = new T.Group(); rig.add(fixed, turn); turn.position.y = 1.18; turn.add(head); head.position.y = .82;
  const black = std('#2a2e34', .55, .2), body = std('#444a52', .5, .35), alu = std('#b9bfc6', .35, .75), rubber = std('#1b1d20', .9), wire = std('#23262a', .75), orange = std('#d5642c', .7), glass = new T.MeshBasicMaterial({ color: '#fff2d6' });
  const k = maker(fixed);
  const roadCase = (x, z, w, h, d) => { // laminate box, metal edges, corner balls, latches, wheels
    k.box(w, h, d, black, x, .2, z); const t = .055;
    for (const a of [-1, 1]) { for (const b of [-1, 1]) { k.box(t, h + .02, t, alu, x + a * w / 2, .19, z + b * d / 2); k.box(w, t, t, alu, x, .2 + (b > 0 ? h - t / 2 : -t / 2), z + a * d / 2); k.box(t, t, d, alu, x + a * w / 2, .2 + (b > 0 ? h - t / 2 : -t / 2), z); for (const y of [.2, .2 + h]) k.add(new T.SphereGeometry(.075, 10, 8), alu, x + a * w / 2, y, z + b * d / 2);
      const wheel = k.add(new T.CylinderGeometry(.1, .1, .07, 16), rubber, x + a * (w / 2 - .16), .1, z + b * (d / 2 - .16)); wheel.rotation.z = Math.PI / 2; } k.box(w, .035, .035, alu, x, .2 + h * .72, z + a * d / 2); }
    for (const s of [-.3, .3]) { const p = k.add(new T.CylinderGeometry(.095, .095, .03, 20), alu, x + s * w, .2 + h * .72, z + d / 2 + .02); p.rotation.x = Math.PI / 2; k.box(.12, .035, .05, rubber, x + s * w, .2 + h * .72 - .017, z + d / 2 + .03); }
  };
  roadCase(0, 0, 1.75, .92, 1.25); roadCase(1.95, .25, 1.15, .62, .85);
  const sticker = k.add(new T.PlaneGeometry(.78, .39), std('#fff', .8, 0, { map: label() }), .02, .46, .64); sticker.userData.live = true;
  for (const [x, y, z] of [[-.88, .55, 0], [.88, .55, 0]]) { k.box(.03, .16, .34, rubber, x, y, z); k.box(.06, .035, .26, alu, x, y + .06, z); }

  /* laptop: its screen shows whatever is on the wall right now */
  const lap = new T.Group(); lap.position.set(1.95, .84, .28); lap.rotation.y = .12; rig.add(lap); const l = maker(lap);
  l.box(.72, .03, .48, alu, 0, 0, .06); const kb = l.add(new T.PlaneGeometry(.68, .44), std('#fff', .6, 0, { map: keys() }), 0, .032, .06); kb.rotation.x = -Math.PI / 2;
  const lid = new T.Group(); lid.position.set(0, .03, -.18); lid.rotation.x = -.22; lap.add(lid); const d = maker(lid); d.box(.72, .47, .02, body, 0, 0, 0); d.add(new T.PlaneGeometry(.68, .43), new T.MeshBasicMaterial({ map: desk(), toneMapped: false }), 0, .235, .012);
  const live = new T.Mesh(new T.PlaneGeometry(.29, .356), new T.MeshBasicMaterial({ color: '#0d1014', toneMapped: false })); live.position.set(-.18, .22, .016); lid.add(live);

  /* head: turns and tilts to follow the light */
  const y = maker(turn); { const base = y.add(new T.CylinderGeometry(.42, .5, .12, 32), black, 0, .06, 0); base.position.y = .06; y.box(1.62, .09, .4, black, 0, .1, 0); for (const s of [-1, 1]) { y.box(.07, .86, .34, black, s * .8, .12, 0); const knob = y.add(new T.CylinderGeometry(.11, .11, .1, 20), alu, s * .86, .82, 0); knob.rotation.z = Math.PI / 2; } }
  const h = maker(head); h.box(1.36, .66, 1.7, body, 0, -.33, -.12); h.box(1.42, .06, 1.76, black, 0, .33, -.12); h.box(1.42, .05, 1.76, black, 0, -.38, -.12);
  for (const s of [-1, 1]) { for (let i = 0; i < 11; i++) h.box(.03, .4, .045, rubber, s * .69, -.2, -.78 + i * .1); h.box(.05, .1, .42, orange, s * .7, -.05, .48); h.box(.05, .05, 1.5, alu, s * .5, .46, -.12); for (const z of [-.75, .5]) h.box(.05, .12, .05, alu, s * .5, .36, z); }
  const tube = (r, r2, len, m, z) => { const t = h.add(new T.CylinderGeometry(r, r2, len, 36), m, 0, 0, z); t.rotation.x = Math.PI / 2; return t; };
  tube(.29, .33, .24, black, .84); tube(.25, .25, .4, rubber, 1.08); tube(.275, .275, .05, alu, .98); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; h.box(.03, .03, .12, black, .275 * Math.cos(a), .275 * Math.sin(a) - .015, 1.12); } tube(.31, .27, .1, black, 1.3); tube(.235, .235, .02, glass, 1.345);
  const panel = new T.Mesh(new T.PlaneGeometry(1.28, .62), std('#fff', .65, .1, { map: back(), emissive: '#ffffff', emissiveIntensity: .34 })); panel.material.emissiveMap = panel.material.map; panel.position.set(0, 0, -.975); panel.rotation.y = Math.PI; head.add(panel);
  const glow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, map: picture(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff3da'); g.addColorStop(.2, '#ffdf9e80'); g.addColorStop(.5, '#ffdf9e1c'); g.addColorStop(1, '#ffdf9e00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }) })); glow.scale.setScalar(2.5); glow.renderOrder = 3; rig.add(glow);

  /* cables: projector to the laptop, and power across the road to the kerb */
  const cable = (pts, r = .028, m = wire) => { const t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 40, r, 6), m); fixed.add(t); };
  cable([[.5, 1.5, .7], [.75, 1.0, .95], [1.1, .5, .85], [1.35, .75, .6], [1.62, .88, .4]]); cable([[-.4, 1.5, .75], [-.75, .7, 1.05], [-1.1, .06, .9], [-1.5, .03, .1], [-1.35, .03, -1.6], [-1.9, .03, -3.6], [-1.7, .03, -6.2]], .034); cable([[-.2, 1.5, .78], [-.5, .5, 1.1], [-.95, .04, 1.3], [-1.5, .03, 1.1], [-1.75, .03, .3], [-1.2, .03, -.2]], .026, orange);
  for (let i = 0; i < 4; i++) { const c = new T.Mesh(new T.TorusGeometry(.26 - i * .02, .026, 6, 28), i % 2 ? wire : orange); c.rotation.x = Math.PI / 2; c.position.set(-1.45 + i * .02, .04 + i * .045, .75); fixed.add(c); }
  k.box(.9, .08, 1.5, rubber, -1.75, 0, -3.8); k.box(.16, .09, 1.5, std('#d9b23c', .8), -1.75, 0, -3.8);
  bake(fixed); bake(head); rig.traverse(o => { o.castShadow = o.receiveShadow = false; });
  // A warm lamp behind the visitor, so the kit has shape instead of being a black outline.
  const lamp = new T.PointLight('#ffd9a8', 26, 9, 1.8); lamp.position.set(2.2, 4, 4.4); rig.add(lamp);

  const v = new T.Vector3(), LENS = 2.0;
  return {
    group: rig, lensY: LENS,
    show(tex) { if (live.material.map !== tex) { live.material.map = tex; live.material.color.set(tex ? '#fff' : '#0d1014'); live.material.needsUpdate = true; } },
    aim(x, yy, z) { v.set(x, yy, z).sub(rig.position); v.y -= LENS * rig.scale.x; turn.rotation.y = Math.atan2(v.x, v.z); head.rotation.x = -Math.atan2(v.y, Math.hypot(v.x, v.z)); v.normalize(); glow.position.set(v.x * 1.36, LENS + v.y * 1.36, v.z * 1.36); glow.lookAt(rig.position.x + 5, 3, 60); },
  };
}
