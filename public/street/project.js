// The full project page. It rises over the building, so the visitor never leaves the street.
import { BUILDINGS } from './data.js';
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
const film = (v, controls) => el('video', { src: v.src, poster: v.src.replace('.mp4', '-poster.jpg'), width: v.w, height: v.h, muted: true, loop: true, playsInline: true, preload: 'none', controls: controls || still, ariaLabel: v.label || 'Project video' });
const pic = v => el('img', { src: v.src, alt: v.alt || '', width: v.w, height: v.h, loading: 'lazy' });
const fig = (m, words) => el('figure', {}, m, words && el('figcaption', {}, ...[words].flat()));
const pairs = (rows, name) => el('dl', { className: name }, ...rows.filter(r => r[1]).map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
// One small builder per kind of block used in the case studies.
export const BLOCKS = {
  p: b => el('p', { textContent: b.text }),
  image: b => fig(pic(b), b.caption),
  pillars: b => el('ul', { className: 'points' }, ...b.items.map(i => el('li', {}, el('h4', { textContent: i.title }), el('p', { textContent: i.text })))),
  takeaways: b => BLOCKS.pillars(b),
  'video-grid': b => el('div', { className: 'films' }, ...b.items.map(v => fig(film(v), [el('strong', { textContent: v.label }), ' ' + v.caption]))),
  specs: b => pairs(b.items.map(i => [i.label, i.value]), 'specs'),
};
const box = $('project'), page = $('project-page'); let onClose = null, eye = null;
export const projectOpen = () => box.open;
// How much of the building still shows above the page: 1 when just opened, 0 once the page covers it.
export const peek = () => box.open ? Math.max(0, 1 - box.scrollTop / Math.max(1, page.offsetTop)) : 0;

export async function loadProject(id) { const r = await fetch(`projects/${id}.json`); if (!r.ok) throw new Error(`Project page ${id} did not load (${r.status})`); return r.json(); }
export function openProject(d, { next, closed }) {
  const id = d.id, g = d.glance, parts = [el('section', { className: 'lead' })];
  for (const b of d.body) if (b.type === 'h') parts.push(el('section', {}, el('h3', { textContent: b.text }), el('div'))); else (parts.at(-1).lastElementChild || parts.at(-1)).append(BLOCKS[b.type](b));
  const after = BUILDINGS[BUILDINGS.findIndex(b => b.id === id) + 1];
  page.replaceChildren(
    el('h2', { id: 'project-title', textContent: d.title, tabIndex: -1 }), el('p', { className: 'result', textContent: g.result }),
    el('div', { className: d.hero.h > d.hero.w ? 'top tall' : 'top' }, d.hero.type === 'video' ? film({ ...d.hero, label: `${d.title} video` }, true) : pic({ ...d.hero, alt: d.title }),
      el('div', {}, pairs([['My part', g.role], ['Made with', g.tech], ['The problem', g.problem], ['What broke', g.broke]], 'facts'),
    d.links.length ? el('p', { className: 'row' }, ...d.links.map(l => el('a', { className: 'btn', href: l.url, target: '_blank', rel: 'noopener', textContent: l.label }))) : '')),
    ...parts.filter(s => s.childElementCount),
    el('div', { className: 'row end' }, after && next ? el('button', { className: 'btn main', type: 'button', textContent: `Next building: ${after.title}`, onclick: () => { closeProject(); next(); } }) : '', el('button', { className: 'btn', type: 'button', textContent: 'Back to the street', onclick: () => box.close() })));
  onClose = closed; document.body.classList.add('inside'); if (!box.open) box.showModal(); box.scrollTop = 0; box.classList.remove('over'); $('project-title').focus({ preventScroll: true });
  eye?.disconnect(); eye = new IntersectionObserver(es => es.forEach(e => { if (still) return; if (e.isIntersecting) e.target.play().catch(() => { /* the visitor can press play */ }); else e.target.pause(); }), { root: box, threshold: .35 });
  page.querySelectorAll('video').forEach(v => { v.muted = true; eye.observe(v); });
}
let quiet = false;
export function closeProject() { if (box.open) { quiet = true; box.close(); } }
box.addEventListener('close', () => { eye?.disconnect(); page.querySelectorAll('video').forEach(v => v.pause()); document.body.classList.remove('inside'); const run = onClose, q = quiet; quiet = false; onClose = null; run?.(q); });
box.addEventListener('scroll', () => box.classList.toggle('over', peek() < .12), { passive: true });
$('project-back').onclick = () => box.close();
