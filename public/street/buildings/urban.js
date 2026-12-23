// Urban Projection: hold the light on the bricks and the mural wakes up.
import { T, facade, maker, M, artState } from '../kit.js';
import { SCALE } from '../sound.js';
import { Mural, WINDOWS, SHOPS, arch } from './mural.js';

function construct(group, art) {
  const { add, box, plate } = maker(group), wall = facade('#c9b79c', { brick: true, art }), stone = facade('#d8ccb4', { art }), glass = facade('#26323a', { art, roughness: .25, metalness: .3 }), wood = facade('#5b4a3a', { art }), side = facade('#5a4b45', { brick: true });
  const holes = WINDOWS.map(w => { const p = new T.Path(); arch({ moveTo: (a, b) => p.moveTo(a, b), lineTo: (a, b) => p.lineTo(a, b), arc: (...a) => p.absarc(...a), closePath: () => p.closePath() }, w); return p; });
  for (const w of SHOPS) holes.push(new T.Path([[-1, w.y ? 0 : .001], [1, w.y ? 0 : .001], [1, 1], [-1, 1]].map(([a, b]) => new T.Vector2(w.x + a * w.w / 2, w.y + b * w.h))));
  plate([[-6.1, 0], [6.1, 0], [6.1, 14.4], [-6.1, 14.4]], .55, wall, 0, 0, -.55, holes);
  box(12, 14.3, .1, glass, 0, 0, -.55); box(12.2, 14.4, 8, side, 0, 0, -4.7);
  for (const w of WINDOWS) {
    box(w.w + .5, .2, .42, stone, w.x, w.y - .22, .1); box(.09, 2.9, .1, wood, w.x, w.y, -.42); box(w.w, .09, .1, wood, w.x, w.y + 1.9, -.42); box(w.w, .07, .08, wood, w.x, w.y + .95, -.42);
    const hood = new T.Shape(); hood.absarc(0, 0, 1.24, 0, Math.PI, false); hood.absarc(0, 0, .97, Math.PI, 0, true); add(new T.ExtrudeGeometry(hood, { depth: .17, bevelEnabled: false, curveSegments: 20 }), stone, w.x, w.y + w.h, 0); box(.32, .5, .3, stone, w.x, w.y + w.h + .9, .1);
  }
  for (const w of SHOPS) if (w.y) { box(w.w, .85, .16, wood, w.x, .03, .04); for (const k of [-.5, -.17, .17, .5]) box(.1, w.h, .14, wood, w.x + k * w.w * .97, w.y, -.36); box(w.w, .1, .14, wood, w.x, w.y + 2.15, -.36); } else { box(.08, 3, .1, wood, 0, 0, -.38); box(1.7, .12, .14, wood, 0, 2.95, -.36); }
  for (const x of [-5.95, 5.95]) box(.5, 14.4, .22, stone, x, 0, .08);
  box(12.4, .22, .5, stone, 0, 4.64, .12); box(12.2, .5, .16, stone, 0, 4.1, .05); box(12.4, .28, .5, stone, 0, 14.25, .15);
  const teeth = new T.InstancedMesh(new T.BoxGeometry(.24, .32, .5), M.stone, 25), m = new T.Matrix4(); for (let i = 0; i < 25; i++) teeth.setMatrixAt(i, m.makeTranslation(-5.88 + i * .49, 14.66, .2)); group.add(teeth);
  box(12.9, .24, 1.05, stone, 0, 14.82, .3); box(12.6, .3, .8, stone, 0, 15.06, .2);
}

export function create({ sound, still, sweep }) {
  const group = new T.Group(), mural = new Mural(still), art = artState(mural.canvas), u = art.u; construct(group, art);
  let live = false, charge = 0, away = 0, rung = 0, time = 0, drawn = false, skip = false;
  const on = p => Math.abs(p.x) < 6.3 && p.y > 0 && p.y < 15.6;
  const start = at => { live = true; away = 0; rung = 0; u.uFrom.value.set(at.x, at.y); u.uR.value = 1.2; mural.start(); };
  return {
    group, half: 6.5, height: 15.4, picture: art.tex,
    get show() { return u.uShow.value; },
    enter() { drawn = false; }, leave() { charge = 0; },
    pointer(type, p) { if (type !== 'tap' || !on(p)) return; if (!live) start(p); else if (mural.scatter(p.x, p.y)) sound.air(); },
    demo() { sweep([[-9, 4], [.6, 8.6], [-1.4, 9.4], [2.2, 8]], 9); },
    finish() { if (!live) start({ x: 0, y: 8 }); u.uR.value = 24; },
    update(dt, beam, current) {
      time += dt; u.uX.value = group.position.x;
      if (current && on(beam)) { away = 0; charge = Math.min(1, charge + dt / 1.1); if (!live && charge >= 1) start(beam); } else { charge = Math.max(0, charge - dt * 2); away += dt; if (live && away > 2.5) live = false; }
      u.uShow.value += (+live - u.uShow.value) * Math.min(1, dt * 2.5);
      u.uR.value = live ? Math.min(24, u.uR.value + dt * (still ? 99 : 3 + u.uR.value * .7)) : Math.max(0, u.uR.value - dt * 14);
      if (!live && !u.uR.value && mural.t >= 0) mural.reset();
      while (live && !still && rung < 6 && mural.t > 1.9 + WINDOWS[rung].y * .09 + Math.abs(WINDOWS[rung].x) * .06 + (rung % 3) * .05) { sound.note(SCALE[[0, 2, 4, 5, 7, 8][rung]]); if (++rung === 6) sound.air({ gain: .2, len: 1.4, freq: 1100 }); }
      mural.update(dt, beam);
      skip = !skip; if (current && !(still && drawn && live === drawn.live) && (live || !skip)) { // half rate while asleep
        mural.draw(still ? 0 : time); art.tex.needsUpdate = true; drawn = { live }; }
    },
    state: () => ({ live, done: mural.t > 6, t: +mural.t.toFixed(1), chase: mural.flies.filter(f => f.chase).length, flee: mural.flies.filter(f => f.flee).length }),
  };
}
