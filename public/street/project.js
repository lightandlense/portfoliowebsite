// The full project page. It rises over the building, so the visitor never leaves the street.
import { siteUrl } from './data.js';
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches, host = location.hostname;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
const film = (v, controls) => el('video', { src: v.src, poster: v.src.replace('.mp4', '-poster.jpg'), width: v.w, height: v.h, muted: true, loop: true, playsInline: true, preload: 'none', controls: controls || still, ariaLabel: v.label || v.caption || 'Project video' });
const pic = v => { const i = el('img', { src: v.src, alt: v.alt || '', width: v.w, height: v.h, loading: 'lazy' }); if (v.position) i.style.objectPosition = v.position; return i; };
const fig = (m, words) => el('figure', {}, m, words && el('figcaption', {}, ...[words].flat()));
const pairs = (rows, name) => el('dl', { className: name }, ...rows.filter(r => r[1]).map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
const out = (l, name = 'btn') => el('a', { className: name, href: l.url.startsWith('/') ? siteUrl(l.url, host) : l.url, target: '_blank', rel: 'noopener', textContent: l.label });
// YouTube is only contacted after a tap. Away from the real site, where players can be blocked, the tap opens YouTube instead.
function tube(v, label, tall) {
  const a = el('a', { className: tall ? 'tube upright' : 'tube', href: `https://www.youtube.com/watch?v=${v.id}`, target: '_blank', rel: 'noopener', ariaLabel: `Play video: ${label}` }, pic(v.thumb), el('span', { className: 'btn main', textContent: 'Play video' }));
  if (siteUrl('/', host) === '/') a.onclick = e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); const f = el('iframe', { className: a.className, src: `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1`, title: label, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true }); a.replaceWith(f); f.focus(); };
  return a;
}
// One small builder per kind of block used in the case studies.
export const BLOCKS = {
  p: b => el('p', { textContent: b.text }),
  quote: b => el('blockquote', {}, el('p', { textContent: b.text }), b.sub && el('p', { className: 'sub', textContent: b.sub })),
  image: b => fig(pic(b), b.caption),
  video: b => fig(film(b), b.caption),
  youtube: b => fig(tube(b, b.caption || 'Project video'), b.caption),
  'youtube-grid': b => el('div', { className: b.portrait ? 'pics' : 'films' }, ...b.items.map(v => fig(tube(v, v.label, b.portrait), v.label))),
  'image-row': b => el('div', { className: 'pics' }, ...b.items.map(v => fig(pic(v), v.caption))),
  'before-after': b => el('div', { className: 'films' }, ...b.items.map(v => fig(pic(v), [el('strong', { textContent: v.label }), ' ' + v.caption]))),
  pillars: b => el('ul', { className: 'points' }, ...b.items.map(i => el('li', {}, el('h4', { textContent: i.title }), el('p', { textContent: i.text })))),
  takeaways: b => BLOCKS.pillars(b),
  'video-grid': b => el('div', { className: 'films' }, ...b.items.map(v => fig(film(v), [el('strong', { textContent: v.label }), ' ' + v.caption]))),
  reels: b => el('div', { className: 'pics' }, ...b.items.map(v => { const f = film(v, true); f.loop = false; f.classList.add('tap'); return fig(f, [el('strong', { textContent: v.label }), ' ' + v.caption]); })),
  'experiment-cards': b => el('div', { className: 'pics' }, ...b.items.map(v => fig(pic({ ...v.thumb, alt: v.title }), [el('strong', { textContent: v.title }), ' ' + v.desc, v.url && el('br'), v.url && out({ url: v.url, label: `Try ${v.title}` }, 'try')].filter(Boolean)))),
  specs: b => pairs(b.items.map(i => [i.label, i.value]), 'specs'),
};
const box = $('project'), page = $('project-page'); let onClose = null, eye = null, quiet = false;
export const projectOpen = () => box.open;
// How much of the building still shows above the page: 1 when just opened, 0 once the page covers it.
export const peek = () => box.open ? Math.max(0, 1 - box.scrollTop / Math.max(1, page.offsetTop)) : 0;
export async function loadProject(id) { const r = await fetch(`projects/${id}.json`); if (!r.ok) throw new Error(`Project page ${id} did not load (${r.status})`); return r.json(); }

// `ways` are the buttons at the end of the page: [label, what to do].
export function openProject(d, { ways, back, closed }) {
  const g = d.glance || {}, h = d.hero, size = h.thumb || h, parts = [el('section', { className: 'lead' })];
  for (const b of d.body) if (b.type === 'h') parts.push(el('section', {}, el('h3', { textContent: b.text }), el('div'))); else (parts.at(-1).lastElementChild?.matches('div:not([class])') ? parts.at(-1).lastElementChild : parts.at(-1)).append(BLOCKS[b.type](b));
  page.replaceChildren(
    el('h2', { id: 'project-title', textContent: d.title, tabIndex: -1 }), g.result ? el('p', { className: 'result', textContent: g.result }) : '',
    el('div', { className: size.h > size.w * .9 ? 'top tall' : 'top' }, h.type === 'video' ? film({ ...h, label: `${d.title} video` }, true) : h.type === 'youtube' ? tube(h, `${d.title} video`) : pic({ ...h, alt: d.title }),
      el('div', {}, pairs([['My part', g.role], ['Made with', g.tech], ['The problem', g.problem], ['What broke', g.broke]], 'facts'),
        d.links.length && el('p', { className: 'row' }, ...d.links.map(l => out(l))))),
    ...parts.filter(s => s.childElementCount),
    el('div', { className: 'row end' }, ...ways.map(([label, run], i) => el('button', { className: i ? 'btn' : 'btn main', type: 'button', textContent: label, onclick: run })), el('button', { className: 'btn', type: 'button', textContent: back, onclick: () => box.close() })));
  $('project-back').textContent = back; onClose = closed; document.body.classList.add('inside'); if (!box.open) box.showModal(); box.scrollTop = 0; box.classList.remove('over'); $('project-title').focus({ preventScroll: true });
  eye?.disconnect(); eye = new IntersectionObserver(es => es.forEach(e => { if (still) return; if (e.isIntersecting) e.target.play().catch(() => { /* the visitor can press play */ }); else e.target.pause(); }), { root: box, threshold: .35 });
  page.querySelectorAll('video:not(.tap)').forEach(v => { v.muted = true; eye.observe(v); });
  // Reels wait for a tap, play with their sound, and only one plays at a time.
  page.querySelectorAll('video.tap').forEach(v => { v.muted = false; v.onplay = () => page.querySelectorAll('video').forEach(o => o !== v && o.pause()); });
}
export function closeProject() { if (box.open) { quiet = true; box.close(); } }
box.addEventListener('close', () => { eye?.disconnect(); page.replaceChildren(); document.body.classList.remove('inside'); const run = onClose, q = quiet; quiet = false; onClose = null; run?.(q); }); // emptying the page also stops every video
box.addEventListener('scroll', () => box.classList.toggle('over', peek() < .12), { passive: true });
$('project-back').onclick = () => box.close();
