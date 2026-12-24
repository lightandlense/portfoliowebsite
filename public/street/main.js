import { BUILDINGS, DIRECTORY, PAGES, homeOf, titleOf } from './data.js';
import { slotX, slotFromHash, settle, makeWheel, clampSlot, idFromHash, wantsProject, hashFromOpen } from './nav.js';
import { $, openPanel, buildList, setBuilding, setHint, setAgain, panelOpen } from './ui.js';
import { loadProject, openProject, closeProject, projectOpen, peek } from './project.js';
import { sound } from './sound.js';

const n = BUILDINGS.length, ids = BUILDINGS.map(b => b.id), still = matchMedia('(prefers-reduced-motion: reduce)').matches, canvas = $('street');
// The street is also the front page, where assets load from /street/, so addresses are written in full.
const address = hash => location.pathname + location.search + hash, cards = DIRECTORY.filter(d => d.page).map(d => d.id);
const linked = hashFromOpen(location.search, PAGES, cards); if (linked) try { history.replaceState(null, '', location.pathname + linked); } catch { /* some viewers refuse this */ }
let idx = slotFromHash(location.hash, ids), opening = false, current = null, stage = null, list = [], goTo = null;
const openList = () => { if (!$('list').open) $('list').showModal(); };
// Opens a full project page. It gets its own address, so the phone's back button returns to the street.
async function dive(id, push = true) {
  if (opening) return; opening = true; const home = homeOf(id), i = ids.indexOf(home), flat = document.body.classList.contains('flat'), inside = projectOpen();
  if (!inside) { if ($('panel').open) $('panel').close(); if ($('list').open && !flat) $('list').close(); if (goTo) goTo(i, push); else { idx = i; if (push) try { history.replaceState(null, '', address(`#${home}`)); } catch { /* some viewers refuse this */ } } }
  try {
    const d = await loadProject(id); if ((!flat && idx !== i) || inside !== projectOpen() || (!push && asked() !== id)) return; // the visitor went somewhere else while it loaded
    const ways = [], names = PAGES.filter(p => homeOf(p) === 'directory'), after = names[names.indexOf(id) + 1];
    if (home === 'directory') { if (after) ways.push([`Next project: ${titleOf(after)}`, () => dive(after)]); }
    else { const pair = PAGES.find(p => p !== id && homeOf(p) === home); if (!flat) ways.push([`Next building: ${BUILDINGS[i + 1].title}`, () => { closeProject(); goTo?.(i + 1); }]); if (pair) ways.push([`See ${titleOf(pair)}`, () => dive(pair)]); }
    openProject(d, { ways, back: flat ? 'Back to the list' : 'Back to the street', closed: jumped => { current = null; if (jumped) return; try { if (history.state?.street) history.back(); else history.replaceState(null, '', address(`#${home}`)); } catch { /* some viewers refuse this */ } } }); current = id;
  } catch (e) { console.warn('The project page could not open, showing the short card.', e); if (inside) $('project').close(); openPanel({ ...(BUILDINGS.find(b => b.id === id) || DIRECTORY.find(b => b.id === id) || { id, title: titleOf(id), text: BUILDINGS[i].text }), failed: true }); return; } finally { opening = false; const now = asked(); if (!push && now && now !== id) dive(now, false); }
  if (push) try { if (inside) history.replaceState(history.state, '', address(`#${id}/project`)); else history.pushState({ street: 1 }, '', address(`#${id}/project`)); } catch { /* some viewers refuse this */ }
}
// The page the address asks for, if there is one.
const asked = () => { const id = idFromHash(location.hash); return wantsProject(location.hash) && PAGES.includes(id) ? id : null; };
addEventListener('hashchange', () => { const i = slotFromHash(location.hash, ids), id = asked(); if (projectOpen() && id !== current) closeProject(); if (i !== idx) { if (goTo) goTo(i, false); else idx = i; } if (id && !projectOpen()) dive(id, false); });
buildList(null, dive); $('all').onclick = openList; $('reels').onclick = () => dive('reels');

try { stage = (await import('./stage.js')).createStage(canvas, n); } catch (e) { console.warn('3D is not available, showing the list instead.', e); document.body.classList.add('flat'); $('list').show(); }
if (stage) try { await run(); } catch (e) { console.warn('The street could not start, showing the list instead.', e); stage = null; window.__street = null; document.body.classList.remove('ready'); document.body.classList.add('flat'); buildList(null, dive); if (!$('list').open) $('list').show(); }
if (asked()) dive(asked(), false); else { const card = DIRECTORY.find(d => d.page && d.id === idFromHash(location.hash)); if (card) openPanel(card); }

async function run() {
  let camX = slotX(idx), camV = 0, drag = 0, road = null, press = null, used = false, idle = 0, demoed = new Set(), shown = null, path = null, time = 0, moving = 0, warming = false, rested = 0, inn = 0, last = performance.now();
  const at = { x: camX - 11, y: 4 }, want = { ...at };
  const sweep = (pts, secs) => { path = { pts: [[want.x - slotX(idx), want.y], ...pts], t: 0, secs, slot: idx }; };
  const ctx = i => ({ id: ids[i], sound, still, sweep, gl: stage.gl, eye: () => stage.eye, light: () => stage.level > 0 || innerWidth < 700, openEntry: openPanel, openList });
  const load = { 'urban-projection': 'urban', 'gizmo-factory': 'gizmo', 'vr-synesthesia': 'vr' };
  const mods = await Promise.all(BUILDINGS.map(b => import(`./buildings/${load[b.id] || b.id}.js`)));
  list = mods.map(() => null); // built when the visitor gets close
  const build = i => { if (!list[i]) { const b = list[i] = mods[i].create(ctx(i)); b.group.position.x = slotX(i); stage.scene.add(b.group); } return list[i]; };
  build(idx); const rest = () => { list[idx].finish(); }; // with reduced motion a building opens in its finished state
  const local = p => ({ x: p.x - slotX(idx), y: p.y });

  goTo = (i, hash = true) => {
    i = clampSlot(i, n); const moved = i !== idx; if (moved) { list[idx].pointer('out'); list[idx].leave(); sound.hush(); idx = i; build(idx).enter(); idle = 0; path = null; used = false; }
    shown = !!list[idx].state().done; setBuilding(idx, shown); setAgain(list[idx]); if (hash) try { history.replaceState(null, '', address(`#${ids[idx]}`)); } catch { /* some viewers refuse this; the street still works */ }
    if (still && moved) { camX = slotX(idx); camV = 0; want.x = at.x = camX; want.y = at.y = 8; if (ids[idx] !== 'directory') rest(); }
  };
  buildList(goTo, dive); list[idx].enter(); setBuilding(idx, false); setAgain(list[idx]); if (still && ids[idx] !== 'directory') rest();

  /* controls */
  $('prev').onclick = () => goTo(idx - 1); $('next').onclick = () => goTo(idx + 1);
  $('open').onclick = () => ids[idx] === 'directory' ? openList() : dive(ids[idx]);
  $('sound').onclick = () => { const on = sound.toggle(); $('sound').textContent = on ? 'Mute' : 'Unmute'; $('sound').setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); };
  const wheel = makeWheel(); addEventListener('wheel', e => { if (panelOpen() || e.ctrlKey) return; e.preventDefault(); const s = wheel(Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, e.timeStamp); if (s) goTo(idx + s); }, { passive: false });
  addEventListener('keydown', e => { if (panelOpen() || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') goTo(idx + 1); else if (e.key === 'ArrowLeft') goTo(idx - 1); else if (e.target === canvas && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); used = true; path = null; want.x = slotX(idx); want.y = 8; list[idx].finish(); } });

  /* pointer: a press that starts on the road moves the street, anywhere else plays */
  const aim = p => { want.x = Math.min(Math.max(p.x, camX - 14), camX + 14); want.y = Math.min(17, Math.max(.8, p.y)); used = true; path = null; idle = 0; };
  canvas.addEventListener('pointermove', e => {
    if (road && e.pointerId !== road.id) return;
    if (road) { drag = (road.x - e.clientX) * stage.metresPerPixel; const dt = Math.max(1, e.timeStamp - road.t) / 1000; road.v = road.v * .6 + ((road.lx - e.clientX) * stage.metresPerPixel / dt) * .4; road.lx = e.clientX; road.t = e.timeStamp; return; }
    if (press && e.pointerId !== press.id) return; const p = stage.toWall(e.clientX, e.clientY); if (!p) return; const low = !press && p.y < .1; canvas.classList.toggle('road', low); if (low) { list[idx].pointer('out'); canvas.classList.remove('hand'); return; }
    aim(p); canvas.classList.toggle('hand', !!list[idx].pointer('move', local(p)));
  });
  canvas.addEventListener('pointerdown', e => {
    sound.wake(); if (road || press || e.button > 0) return; const p = stage.toWall(e.clientX, e.clientY); if (!p) return; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    if (p.y < .1) { road = { id: e.pointerId, x: e.clientX, lx: e.clientX, t: e.timeStamp, v: 0 }; return; }
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; aim(p); list[idx].pointer('down', local(p));
  });
  const release = (e, cancelled) => {
    if (road && e.pointerId === road.id) { const to = cancelled ? idx : settle(idx, drag, e.timeStamp - road.t > 90 ? 0 : road.v, n); camX = Math.min(slotX(n - 1) + 6, Math.max(-6, camX + drag)); drag = 0; road = null; if (!panelOpen()) goTo(to); return; }
    if (!press || e.pointerId !== press.id) return; const p = stage.toWall(e.clientX, e.clientY), tap = !cancelled && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10 && e.timeStamp - press.t < 600; press = null; if (!p) return;
    list[idx].pointer(cancelled ? 'out' : 'up', local(p)); if (tap) list[idx].pointer('tap', local(p)); if (e.pointerType !== 'mouse') list[idx].pointer('out');
  };
  canvas.addEventListener('pointerup', e => release(e, false)); canvas.addEventListener('pointercancel', e => release(e, true)); canvas.addEventListener('lostpointercapture', e => release(e, true)); canvas.addEventListener('pointerleave', () => { if (!press) list[idx].pointer('out'); });

  function step(dt) {
    time += dt; const goal = slotX(idx);
    if (!road) { const w = 7.2, a = w * w * (goal - camX) - 2 * w * camV; camV += a * dt; const d = camV * dt; camX += d; if (!used || !press) { want.x += d; at.x += d; } if (Math.abs(goal - camX) < .002 && Math.abs(camV) < .01) { camX = goal; camV = 0; } }
    const settled = Math.abs(goal - camX) < 1.5 && !road; const to = projectOpen() ? 1 : 0; inn = still ? to : inn + (to - inn) * (1 - Math.exp(-dt * 5)); stage.moveTo(Math.min(slotX(n - 1) + 6, Math.max(-6, camX + drag)), inn);
    if (!used && settled) { idle += dt; if (!demoed.has(idx) && idle > (demoed.size ? 2.2 : .5)) { demoed.add(idx); if (still) { want.x = goal; want.y = 8; } else list[idx].demo(); } }
    if (path && path.slot === idx) { path.t += dt; const k = Math.min(1, path.t / path.secs) * (path.pts.length - 1), i = Math.min(path.pts.length - 2, Math.floor(k)), f = k - i, e = f * f * (3 - 2 * f), [a, b] = [path.pts[i], path.pts[i + 1]]; want.x = goal + a[0] + (b[0] - a[0]) * e; want.y = a[1] + (b[1] - a[1]) * e; if (path.t >= path.secs) path = null; }
    const px = at.x, py = at.y, k = 1 - Math.exp(-dt * 9); at.x += (want.x - at.x) * k; at.y += (want.y - at.y) * k;
    moving += ((used ? Math.min(1, Math.hypot(at.x - px, at.y - py) / dt / 3) : 0) - moving) * Math.min(1, dt * (used ? 1.2 : 6));
    rested = !road && camX === goal ? rested + dt : 0; // loading ahead waits until the street has stopped moving
    if (rested > .4) { const near = [idx + 1, idx - 1].find(i => i >= 0 && i < n && !list[i]); if (near !== undefined) build(near); }
    list.forEach((b, i) => { if (!b) { if (stage.sees(slotX(i), 7)) build(i); return; } b.group.visible = stage.sees(slotX(i), b.half); if (b.group.visible || i === idx) b.update(dt, { x: at.x - slotX(i), y: at.y, moving }, i === idx && settled); });
    warming = (rested > .4 && list.some(b => b?.warm?.())) || !!list[idx].warm?.(); // one small job a frame, such as a poster, so arriving never stalls
    const done = !!list[idx].state().done; if (done !== shown) { shown = done; setHint(idx, done); }
    stage.aim(at, list[idx].show, list[idx].picture);
  }
  addEventListener('resize', () => { if (panelOpen()) stage.render(still ? 0 : time); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); document.body.classList.remove('ready'); document.body.classList.add('flat'); if (!$('list').open) $('list').show(); });
  // Screens faster than 60 Hz skip frames, which keeps phones cool.
  function frame(now) { const ms = now - last; if (ms < 12) { requestAnimationFrame(frame); return; } last = now; if (!document.hidden && (!panelOpen() || peek() > .02)) { step(Math.min(.05, Math.max(.001, ms / 1000))); stage.render(still ? 0 : time); if (!warming) stage.pace(ms); } requestAnimationFrame(frame); }
  // Used by the automatic checks to run time forward without waiting.
  window.__street = { px: (x, y) => stage.toScreen(slotX(idx) + x, y), run(s) { for (let i = 0; i < s * 60; i++) step(1 / 60); stage.render(still ? 0 : time); }, aim(x, y) { aim({ x: slotX(idx) + x, y }); }, goTo, get state() { return { idx, id: ids[idx], camX: +camX.toFixed(2), level: stage.level, ...list[idx].state() }; } };
  document.body.classList.add('ready'); if (location.search.includes('hold')) { step(.016); stage.render(still ? 0 : time); } else requestAnimationFrame(t => { last = t; frame(t); });
}
