// Movement maths. No drawing here, so it can be tested alone.
import { homeOf } from './data.js';
export const SPACING = 24; // metres between building centres
export const slotX = i => i * SPACING;
export const clampSlot = (i, n) => Math.min(n - 1, Math.max(0, i));
export const nearest = (x, n) => clampSlot(Math.round(x / SPACING), n);
export const slotFromHash = (hash, ids) => Math.max(0, ids.indexOf(homeOf(idFromHash(hash))));
// #paintsong is the building, #paintsong/project is its full page.
export const idFromHash = hash => String(hash || '').replace(/^#|\/.*$/g, '');
export const wantsProject = hash => /^#[\w-]+\/project$/.test(hash || '');
// A road swipe: a third of the way, or a quick flick, moves one building.
export function settle(from, dragged, speed, n) {
  if (Math.abs(dragged) > SPACING * 1.5) return nearest(slotX(from) + dragged, n);
  const go = Math.abs(dragged) > SPACING * .22 || (Math.abs(speed) > 9 && Math.sign(speed) === Math.sign(dragged));
  return clampSlot(from + (go ? Math.sign(dragged) : 0), n);
}
// Wheels and trackpads send bursts. One burst moves one building.
export function makeWheel(threshold = 50, quiet = 260) {
  let sum = 0, last = -1e9, spent = false;
  return (delta, now) => {
    if (now - last > quiet) { sum = 0; spent = false; } last = now;
    if (spent) return 0; sum += delta; if (Math.abs(sum) < threshold) return 0;
    spent = true; return Math.sign(sum);
  };
}
