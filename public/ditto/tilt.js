// Tilt -> {element, t}, like the reference: rock the card side to side to flip through creatures,
// tip it toward/away to run the morph (0 = Ditto, 1 = full creature). x/y = sine of the lean.
export const ELEMENTS = ["fire", "lightning", "grass", "psychic", "water", "metal", "darkness", "fighting"];
const X_RANGE = 0.45;            // rock this far either way to reach the end creatures
const Y_DEAD = 0.04, Y_FULL = 0.2;  // ~2-12 deg. 0.35 (~20 deg) was too hard to reach while MindAR still tracks
const HYST = 0.25;               // of one slot: stops flicker at a slot boundary

let last = 0;
export function pick(x, y) {
  const slot = (Math.max(-X_RANGE, Math.min(X_RANGE, x)) + X_RANGE) / (2 * X_RANGE) * ELEMENTS.length;  // 0..8
  if (slot < last - HYST || slot > last + 1 + HYST) last = Math.min(ELEMENTS.length - 1, Math.floor(slot));
  const u = Math.min(1, Math.max(0, (Math.abs(y) - Y_DEAD) / (Y_FULL - Y_DEAD)));
  return { element: ELEMENTS[last], t: u * u * (3 - 2 * u) };  // smoothstep so the ends settle
}
export const _reset = () => (last = 0);  // tests only
