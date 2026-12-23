// Fronts for buildings that are not built yet. Each keeps its future outline.
import { T, facade, maker, M } from '../kit.js';
const FRONTS = {
  'gizmo-factory'(k) { // factory: sawtooth roof, chimney, loading door
    const b = facade('#a06a52', { brick: true }), s = facade('#8d9094'); k.box(13, 9, 8, b, 0, 0, -4);
    for (const x of [-4.33, 0, 4.33]) k.plate([[-2.16, 0], [2.16, 0], [2.16, 2.6]], 8, b, x, 9, -8);
    for (const x of [-4.4, 0, 4.4]) { k.box(3, 2.4, .1, M.glass, x, 5.6, .02); for (let i = 0; i < 5; i++) k.box(.07, 2.4, .1, M.iron, x - 1.5 + i * .75, 5.6, .06); k.box(3, .07, .1, M.iron, x, 6.8, .06); k.box(3.3, .18, .4, s, x, 5.42, .15); }
    k.box(4.2, 3.6, .1, facade('#59636b'), 0, 0, .04); for (let i = 0; i < 9; i++) k.box(4.2, .06, .12, M.iron, 0, .3 + i * .38, .08); k.box(1.5, 15, 1.5, b, 5, 0, -3); k.box(1.8, .5, 1.8, s, 5, 14.6, -3); k.box(.35, 7, .35, s, -6, 0, .25); k.box(3, .35, .35, s, -4.7, 4.6, .25);
  },
  paintsong(k) { const w = facade('#e9e6df'); k.box(12.6, 11.6, 8, w, 0, 0, -4); k.box(12.9, .3, 8.2, M.stone, 0, 11.6, -4); k.box(1.2, 2.4, .1, M.wood, 5, 0, .04); k.box(.2, .5, .5, M.iron, 5, 3, .25); },
  chromotion(k) { // museum: steps, columns, pediment, two big windows
    const s = facade('#d5cdbb'); k.box(13, 10, 8, s, 0, .9, -4.6); for (let i = 0; i < 3; i++) k.box(13.4 - i * .3, .3, 1.8 - i * .4, s, 0, i * .3, .5);
    for (const x of [-5.7, -1.35, 1.35, 5.7]) { k.add(new T.CylinderGeometry(.38, .46, 8.2, 18), s, x, 5.4, .3); k.box(1.1, .4, 1.1, s, x, .9, .3); k.box(1.1, .4, 1.1, s, x, 9.3, .3); }
    for (const x of [-3.5, 3.5]) { k.box(3.1, 5, .1, M.glass, x, 2.6, -.56); k.box(3.5, .25, .5, s, x, 2.35, -.4); } k.box(1.6, 4, .1, M.wood, 0, .9, -.56); k.box(13.2, 1.2, 1.6, s, 0, 9.7, 0); k.plate([[-6.8, 0], [6.8, 0], [0, 3.2]], 1.6, s, 0, 10.9, -.8);
  },
  tonightly(k) { // cinema: stepped top, blade sign, marquee
    const s = facade('#b88a78'), d = facade('#5e3f45'); k.box(12.6, 9.5, 8, s, 0, 0, -4); k.box(8.4, 2, 7, s, 0, 9.5, -3.6); k.box(4.6, 1.8, 6, s, 0, 11.5, -3.1); for (const x of [-1.6, -.8, 0, .8, 1.6]) k.box(.22, 8.2, .3, d, x, 5.2, .1);
    k.box(9.6, 1.5, 2.4, d, 0, 3.7, 1.1); k.box(9.8, .14, 2.6, M.stone, 0, 5.2, 1.1); k.box(.5, 7, 1.6, d, 5.6, 6.2, .9); for (const x of [-4.2, 4.2]) k.box(2.8, 2.6, .1, M.glass, x, .7, .04); for (const x of [-1, 1]) k.box(1.7, 3, .1, M.glass, x, 0, .04);
  },
  'vr-synesthesia'(k) { // music venue: barrel roof, round window
    const b = facade('#7d7486', { brick: true }), s = facade('#c9c2cf'), pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; pts.push([6.3 * Math.cos(a), 8.4 + 4.6 * Math.sin(a)]); }
    k.plate([[-6.3, 0], [6.3, 0], ...pts], 8, b, 0, 0, -8); const ring = new T.TorusGeometry(1.75, .16, 8, 40); k.add(ring, s, 0, 9.6, .05); const g = k.add(new T.CylinderGeometry(1.7, 1.7, .1, 36), M.glass, 0, 9.6, 0); g.rotation.x = Math.PI / 2;
    for (const x of [-1.05, 1.05]) k.box(2, 3.6, .1, M.wood, x, 0, .04); k.box(5, .25, 1.6, s, 0, 3.9, .7); for (const x of [-4.4, 4.4]) { k.box(1.6, 3.6, .1, M.glass, x, 3.4, .03); k.box(1.9, .2, .35, s, x, 3.2, .1); } k.box(12.7, .25, .4, s, 0, 7.6, .1);
  },
};
export function create({ id, sweep }) {
  const group = new T.Group(); FRONTS[id](maker(group));
  return { group, half: 6.6, height: 12, show: 0, enter() {}, leave() {}, pointer() {}, demo() { sweep([[-7, 4], [-2, 7], [3, 6]], 6); }, finish() {}, update() {}, state: () => ({ dark: true }) };
}
