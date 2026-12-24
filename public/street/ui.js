import { BUILDINGS, DIRECTORY, projectUrl, siteUrl } from './data.js';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id), host = location.hostname;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const linkOf = l => el('a', { className: 'btn', href: l.href || (l.site ? siteUrl(l.site, host) : projectUrl(l.id, host)), textContent: l.label });

let openFull = null; // set once by buildList; opens a full page on the street
export function openPanel(d) {
  const p = $('panel'), body = $('panel-body'); body.replaceChildren();
  if (d.img) body.append(el('img', { src: d.img, alt: d.alt || '' }));
  if (d.reel) { const cv = el('canvas', { className: 'reel', width: 480, height: 300, ariaHidden: 'true' }), stop = d.reel(cv); body.append(cv); p.addEventListener('close', stop, { once: true }); }
  const row = el('div', { className: 'row' });
  if (!d.page) row.append(d.failed ? el('a', { className: 'btn main', href: projectUrl(d.id, host), textContent: 'See the full project' }) : el('button', { className: 'btn main', type: 'button', textContent: 'Open project', onclick: () => openFull(d.id) }));
  for (const [i, l] of [d.more, d.extra].filter(l => l && !l.id).entries()) { const a = linkOf(l); if (d.page && !i) a.classList.add('main'); row.append(a); }
  row.append(el('button', { className: 'btn', type: 'button', textContent: document.body.classList.contains('flat') ? 'Back to the list' : 'Back to the street', onclick: () => p.close() }));
  body.append(el('div', { className: 'in' }, el('h2', { id: 'panel-title', textContent: d.title }), el('p', { textContent: d.text }), row));
  if ($('list').open && !document.body.classList.contains('flat')) $('list').close(); if (!p.open) p.showModal();
}
export function buildList(goTo, full) {
  openFull = full;
  const line = (d, i) => { const li = el('li'), a = el('button', { type: 'button', textContent: d.title, onclick: () => d.page ? openPanel(d) : full(d.id) });
    if (d.img) li.append(el('img', { src: d.img, alt: '', loading: 'lazy' })); li.append(a); if (goTo && i !== undefined) li.append(el('button', { className: 'visit', type: 'button', textContent: 'Play it', ariaLabel: `Play ${d.title} on the street`, onclick: () => { $('list').close(); goTo(i); } })); return li; };
  $('list-street').replaceChildren(...BUILDINGS.filter(b => b.id !== 'directory').map((b, i) => line(b, i))); $('list-more').replaceChildren(...DIRECTORY.map(d => line(d)));
}
export function setBuilding(i, played) {
  const b = BUILDINGS[i]; $('title').textContent = b.title; setHint(i, played);
  $('open').textContent = b.id === 'directory' ? 'See the list' : 'Open project'; $('prev').setAttribute('aria-disabled', i === 0); $('next').setAttribute('aria-disabled', i === BUILDINGS.length - 1);
  document.title = `${b.title} | Light & Lense`;
}
export function setHint(i, played) { const b = BUILDINGS[i], t = played ? (still && b.still) || b.play : b.idle; if ($('hint').textContent !== t) $('hint').textContent = t; }
for (const d of document.querySelectorAll('#panel,#list')) { d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => d.close(); }); }
// The one extra button a building can ask for, such as "Clear wall".
export function setAgain(b) { const a = $('again'); a.hidden = !b.again; if (b.again) { a.textContent = b.again.label; a.onclick = b.again.run; } }
export const panelOpen = () => $('panel').open || $('list').open || $('project').open;
export { $ };
