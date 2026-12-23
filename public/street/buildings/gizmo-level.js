// Gizmo Factory: the wall puzzle. Pure maths, so it can be tested without drawing.
export const R = .3, DOOR = { x: 4.55, y: 1.45, w: 2.9, h: 2.7 }, CHUTE = { x: -2.2, y: 7.7 }, SPRING = { x: -5.45, w: 1.3 }, BUMPER = { x: 1.55, y: 4.7, r: .5 }, BELT = { x0: -4.6, x1: 2.9, y: .34 };
export const LEDGES = [-4.4, 0, 4.4].map(x => ({ x, y: 5.86, w: 3.1, h: .2, a: 0, e: .35 }));
const DOCK = { x: 4.7, y: .7, w: 3.4, h: 1.4, a: 0, e: .2 }, BLOCK = { w: 1.9, h: .62 };
export const START = [{ kind: 'route', x: -1.75, y: 3.7, a: -.38 }, { kind: 'bounce', x: .75, y: 1.75, a: .3 }];
export const SOLVED = [{ kind: 'route', x: -1.75, y: 3.7, a: -.38 }, { kind: 'bounce', x: .75, y: 1.75, a: -.12 }];
export const drop = () => ({ x: CHUTE.x, y: CHUTE.y, vx: 0, vy: -1, spin: 0, age: 0, rest: 0, won: false, events: [] });

function hit(b, box, kind) {
  const c = Math.cos(box.a), s = Math.sin(box.a), dx = b.x - box.x, dy = b.y - box.y, lx = dx * c + dy * s, ly = -dx * s + dy * c, hw = box.w / 2, hh = box.h / 2;
  let qx = Math.max(-hw, Math.min(hw, lx)), qy = Math.max(-hh, Math.min(hh, ly)), nx = lx - qx, ny = ly - qy, d = Math.hypot(nx, ny);
  if (d >= R) return; if (d < 1e-6) { nx = 0; ny = ly >= 0 ? 1 : -1; d = -(hh - Math.abs(ly)); } else { nx /= d; ny /= d; }
  const X = nx * c - ny * s, Y = nx * s + ny * c; b.x += X * (R - d); b.y += Y * (R - d); const vn = b.vx * X + b.vy * Y; if (vn >= 0) return;
  const out = kind === 'bounce' ? Math.max(6.4, -vn * .9) : -vn * (kind === 'route' ? .12 : box.e); b.vx += (out - vn) * X; b.vy += (out - vn) * Y; if (vn < -1) b.events.push({ kind: kind || 'ledge', x: b.x, y: b.y, v: -vn });
}
export function step(b, blocks, dt) {
  const n = 4, h = dt / n; b.events = []; b.age += dt;
  for (let i = 0; i < n && !b.won; i++) {
    b.vy -= 9.5 * h; b.x += b.vx * h; b.y += b.vy * h; b.spin -= b.vx / R * h;
    for (const l of LEDGES) hit(b, l); hit(b, DOCK); for (const k of blocks) hit(b, { ...BLOCK, ...k }, k.kind);
    { const dx = b.x - BUMPER.x, dy = b.y - BUMPER.y, d = Math.hypot(dx, dy); if (d < R + BUMPER.r) { const X = dx / d, Y = dy / d; b.x = BUMPER.x + X * (R + BUMPER.r); b.y = BUMPER.y + Y * (R + BUMPER.r); const vn = b.vx * X + b.vy * Y; if (vn < 0) { b.vx += (5 - vn) * X; b.vy += (5 - vn) * Y; b.events.push({ kind: 'bumper', x: b.x, y: b.y, v: 5 }); } } }
    if (b.x < -6.1) { b.x = -6.1; b.vx = Math.abs(b.vx) * .5; } if (b.x > 6.1) { b.x = 6.1; b.vx = -Math.abs(b.vx) * .5; }
    const onSpring = Math.abs(b.x - SPRING.x) < SPRING.w / 2, floor = onSpring ? .95 : b.x < BELT.x1 && b.x > BELT.x0 ? BELT.y : 0;
    if (b.y < floor + R) { b.y = floor + R; if (onSpring) { b.vy = 9.3; b.vx = 3.1; b.events.push({ kind: 'spring', x: b.x, y: floor, v: 9 }); } else { if (b.vy < -1.4) b.events.push({ kind: 'floor', x: b.x, y: b.y, v: -b.vy }); b.vy = b.vy < -1 ? -b.vy * .35 : 0; b.vx += (-2.6 - b.vx) * Math.min(1, h * 5); } }
    if (b.x > DOOR.x - DOOR.w / 2 + .35 && b.y > DOOR.y && b.y < DOOR.y + DOOR.h) b.won = true;
  }
  b.rest = Math.hypot(b.vx, b.vy) < .25 ? b.rest + dt : 0; return b;
}
export function tryLevel(blocks, secs = 9) { const b = drop(); for (let i = 0; i < secs * 60 && !b.won; i++) step(b, blocks, 1 / 60); return b; }
