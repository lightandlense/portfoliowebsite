// Nine invented films. The scenes themselves are in shows.js.
import { seeded } from '../kit.js';
export const FILMS = [
  { title: 'GOOSE ON THE LOOSE', mins: 84, tags: ['funny', 'animals'] },
  { title: 'NIGHT BUS TO SATURN', mins: 112, tags: ['space'] },
  { title: 'THE LAST LIGHTHOUSE', mins: 97, tags: ['scary', 'sea'] },
  { title: 'SOUP SEASON', mins: 102, tags: ['funny'] },
  { title: 'TANGO FOR TWO CRANES', mins: 95, tags: ['musical'] },
  { title: 'LOW TIDE', mins: 118, tags: ['sea', 'animals'] },
  { title: 'THE THIRTEENTH FLOOR BUTTON', mins: 86, tags: ['scary'] },
  { title: 'MOON RODEO', mins: 79, tags: ['funny', 'space', 'animals'] },
  { title: 'PAPER TIGERS', mins: 89, tags: ['musical', 'animals'] },
];

// Every sign is a fixed rule. No AI and no film database.
export const ASKS = [
  { text: 'Something funny', ok: f => f.tags.includes('funny') }, { text: 'Under 90 minutes', ok: f => f.mins < 90 }, { text: 'Not a musical', ok: f => !f.tags.includes('musical') },
  { text: 'Something scary', ok: f => f.tags.includes('scary') }, { text: 'Set in space', ok: f => f.tags.includes('space') }, { text: 'Out at sea', ok: f => f.tags.includes('sea') }, { text: 'With animals', ok: f => f.tags.includes('animals') }, { text: 'Nothing scary', ok: f => !f.tags.includes('scary') }, { text: 'A musical', ok: f => f.tags.includes('musical') }, { text: 'Over 90 minutes', ok: f => f.mins > 90 }, { text: 'Down on Earth', ok: f => !f.tags.includes('space') },
];
export const narrow = (left, ask) => left.filter(f => ask.ok(f));
// Up to three signs that would each remove something and still leave a film. turn changes the signs each time someone asks again.
export function signsFor(left, asked = [], turn = 0) { const good = ASKS.filter(a => { const n = narrow(left, a).length; return n > 0 && n < left.length && !asked.includes(a); }); if (!turn) return good.slice(0, 3); const r = seeded(turn * 101 + asked.length * 7); return good.map(a => [r(), a]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]); }
