import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { PROJECTS as CASES } from '../os/data/projects';
import { REELS_PAGE } from '../os/data/reels-page';
import { GLANCE } from '../os/data/glance';
import { LAUNCHERS } from '../os/launchers';
import { RESUME } from '../os/data/resume';
import { BUILDINGS, DIRECTORY, GROUPS, PAGES, PROJECT_IDS, homeOf, titleOf, projectUrl, siteUrl } from '../../public/street/data.js';
import { slotX, slotFromHash, hashFromOpen, wantsProject, settle, nearest, makeWheel, SPACING } from '../../public/street/nav.js';

const PROJECTS = [...CASES, REELS_PAGE], real = PROJECTS.map((p) => p.id), listed = [...PROJECT_IDS, ...DIRECTORY.filter((d) => !d.page).map((d) => d.id)];

describe('street data', () => {
  it('only links to projects that exist, each once', () => {
    expect(listed.filter((id) => !real.includes(id))).toEqual([]);
    expect(new Set(listed).size).toBe(listed.length);
    BUILDINGS.filter((b) => b.more?.id).forEach((b) => expect(real).toContain(b.more.id));
  });
  it('covers every project, with Color the Collection only inside Chromotion', () => {
    expect(real.filter((id) => !listed.includes(id))).toEqual(['color-the-collection']);
    expect(BUILDINGS.find((b) => b.id === 'chromotion').more.id).toBe('color-the-collection');
  });
  it('has its pictures and the current resume file', () => {
    BUILDINGS.filter((b) => b.img).forEach((b) => expect(existsSync(`public/street/${b.img}`), b.img).toBe(true));
    DIRECTORY.filter((d) => d.more?.site).forEach((d) => expect(d.more.site).toBe(RESUME.pdf));
  });
  it('uses the job-application link format', () => {
    expect(projectUrl('paintsong', 'portfolio.lightandlense.com')).toBe('/?open=project:paintsong');
    expect(projectUrl('paintsong', 'elsewhere')).toBe('https://portfolio.lightandlense.com/?open=project:paintsong');
    expect(projectUrl('reels', 'localhost')).toBe('/?open=reels');
    expect(siteUrl('/a b.pdf', 'localhost')).toBe('/a%20b.pdf');
  });
});

describe('full project pages', () => {
  const ids = BUILDINGS.map((b) => b.id);
  const words = (v) => Array.isArray(v) ? v.map(words) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !['src', 'w', 'h', 'poster', 'image', 'url', 'thumb'].includes(k)).map(([k, x]) => [k, words(x)])) : v;
  const drawn = [...readFileSync('public/street/project.js', 'utf8').split('BLOCKS = {')[1].split('\n};')[0].matchAll(/^ {2}'?([\w-]+)'?:/gm)].map((m) => m[1]);
  it('has one page for every project, each with a building and a name', () => {
    expect([...PAGES].sort()).toEqual([...real].sort()); PAGES.forEach((id) => { expect(ids).toContain(homeOf(id)); expect(titleOf(id)).toBeTruthy(); });
    expect(slotFromHash('#spoonable/project', ids)).toBe(ids.indexOf('directory')); expect(slotFromHash('#color-the-collection/project', ids)).toBe(ids.indexOf('chromotion'));
  });
  it.each(PAGES)('%s matches its case study, and every block and file is there', (id) => {
    const page = JSON.parse(readFileSync(`public/street/projects/${id}.json`, 'utf8')), p = PROJECTS.find((x) => x.id === id);
    expect(words(page.body)).toEqual(words(p.body)); expect(page.glance).toEqual(p.glance ?? GLANCE[p.slug]); expect(page.links).toEqual(p.links);
    page.body.forEach((b) => expect([...drawn, 'h']).toContain(b.type));
    [...JSON.stringify(page).matchAll(/"src":"([^"]+)"/g)].forEach(([, f]) => { expect(existsSync(`public/street/${f}`), f).toBe(true); if (f.endsWith('.mp4')) expect(existsSync(`public/street/${f.replace('.mp4', '-poster.jpg')}`), f).toBe(true); });
  });
});

describe('links from the older site', () => {
  const cards = DIRECTORY.filter((d) => d.page).map((d) => d.id), open = (v) => hashFromOpen(`?open=${v}`, PAGES, cards);
  it.each(LAUNCHERS.map((l) => l.id))('?open=%s still opens something', (id) => { expect(open(id)).toBe(id.startsWith('project:') || id === 'reels' ? `#${id.replace('project:', '')}/project` : cards.includes(id) ? `#${id}` : '#directory'); });
  it('copes with several, a trailing dot, and names that never existed', () => {
    expect(open('nope,project:paintsong,about')).toBe('#paintsong/project'); expect(open('project:ad-variants.')).toBe('#ad-variants/project'); expect(open('project:nope')).toBe(null); expect(hashFromOpen('', PAGES, cards)).toBe(null);
  });
});

describe('street movement', () => {
  const ids = BUILDINGS.map((b) => b.id), n = ids.length;
  it('turns an address into a building and back', () => {
    ids.forEach((id, i) => { expect(slotFromHash(`#${id}`, ids)).toBe(i); expect(slotFromHash(`#${id}/project`, ids)).toBe(i); expect([wantsProject(`#${id}`), wantsProject(`#${id}/project`)]).toEqual([false, true]); });
    ['', '#', '#nope', undefined].forEach((h) => expect(slotFromHash(h, ids)).toBe(0));
  });
  it('always settles on a real building', () => {
    for (let from = 0; from < n; from++) for (let d = -200; d <= 200; d += 7) for (const v of [-40, 0, 40]) { const s = settle(from, d, v, n); expect(Number.isInteger(s) && s >= 0 && s < n).toBe(true); }
    expect(nearest(slotX(3) + SPACING * .4, n)).toBe(3);
  });
  it('ignores a small nudge, follows a real swipe or a flick', () => {
    expect(settle(2, 2, 0, n)).toBe(2); expect(settle(2, 8, 0, n)).toBe(3); expect(settle(2, -3, -20, n)).toBe(1); expect(settle(2, 3, -20, n)).toBe(2);
  });
  it('moves one building per wheel burst', () => {
    const w = makeWheel(); let sum = 0; for (let t = 0; t < 600; t += 16) sum += w(30, t); expect(sum).toBe(1);
    expect(w(100, 1000)).toBe(1); expect(w(-100, 1400)).toBe(-1);
  });
});

import { tryLevel, START, SOLVED } from '../../public/street/buildings/gizmo-level.js';
import { FILMS, ASKS, narrow, signsFor } from '../../public/street/buildings/films.js';
describe('street buildings', () => {
  it('Gizmo Factory starts unsolved and can be solved by turning one block', () => {
    expect(tryLevel(START).won).toBe(false); expect(tryLevel(SOLVED).won).toBe(true);
    expect(SOLVED.filter((b, i) => b.x !== START[i].x || b.y !== START[i].y)).toHaveLength(0);
  });
  it('Tonightly always ends on one film, in at most 5 taps, and every film can win', () => {
    const wins = new Set(); let most = 0;
    const go = (left, asked, turn) => { if (left.length === 1) { wins.add(left[0].title); most = Math.max(most, asked.length); return; } const s = signsFor(left, asked, turn); expect(s.length).toBeGreaterThan(0); s.forEach(a => { const n = narrow(left, a); expect(n.length).toBeGreaterThan(0); expect(n.length).toBeLessThan(left.length); go(n, [...asked, a], turn); }); };
    for (let t = 0; t < 10; t++) go(FILMS, [], t);
    expect([...wins].sort()).toEqual(FILMS.map(f => f.title).sort()); expect(most).toBeLessThanOrEqual(5); expect(ASKS.length).toBeGreaterThan(5);
  });
  it('every name is in exactly one group on the theatre sign, at most five to a group', () => {
    expect(GROUPS.flatMap(g => g.ids).sort()).toEqual(DIRECTORY.map(d => d.id).sort());
    GROUPS.forEach(g => expect(g.ids.length).toBeLessThanOrEqual(5));
  });
  it('every Tonightly film and every silent film has a scene', () => {
    const read = f => readFileSync(`public/street/buildings/${f}`, 'utf8');
    const shows = read('shows.js'), silents = read('silents.js');
    FILMS.forEach(f => expect(shows).toContain(`'${f.title}'(S)`)); DIRECTORY.forEach(d => expect(silents).toContain(`'${d.id}'(S)`));
  });
});
