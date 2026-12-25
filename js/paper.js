// The working-out paper beside a question: pens, rubber, undo, and saving as you write.
import { $, icon, toast } from './ui.js';
import { W, H, PENS, MAX, pack, paint, lines, rub } from './ink.js';
import { loadPage, savePage } from './store.js';

let strokes = null, undo = [], now = null, at = null, pen = 0, live = null, rubbing = null, base, cv, cx, timer, lastPen = -1e9, frame = 0;
const RUB = 'rub';

export function mountPaper(el, onClose) {
  el.innerHTML = `<div class="tools" role="toolbar" aria-label="Pens">
      ${PENS.map(([n, c], i) => `<button class="tool" data-pen="${i}" aria-label="${n}" title="${n}"><i style="background:${c}" ${i === 3 ? 'class="hl"' : ''}></i></button>`).join('')}<span class="sep"></span>
      <button class="tool" data-pen="${RUB}" aria-label="Rubber" title="Rubber">${icon('rubber')}</button><button class="tool" id="undo" aria-label="Undo" title="Undo">${icon('undo')}</button>
      <button class="word" id="wipe">Clear</button><button class="word" id="shut">Close</button></div>
    <canvas id="paper" aria-label="Paper for your working out"></canvas>`;
  cv = $('#paper'); cx = cv.getContext('2d'); base = document.createElement('canvas');
  el.querySelector('.tools').onclick = e => { const b = e.target.closest('[data-pen]'); if (b) { pen = b.dataset.pen === RUB ? RUB : +b.dataset.pen; tools(); } };
  $('#undo').onclick = back; $('#shut').onclick = onClose;
  $('#wipe').onclick = () => { if (strokes?.length) { undo.push(strokes); strokes = []; changed(); } };
  cv.onpointerdown = down; cv.onpointermove = move; cv.onpointerup = up; cv.onpointercancel = e => { if (e.pointerId === at) { if (rubbing) up(e); else { live = null; at = null; draw(); } } };
  for (const t of ['touchstart', 'touchmove']) cv.addEventListener(t, e => e.preventDefault(), { passive: false });   // no scrolling, zooming or selecting while writing
  new ResizeObserver(size).observe(cv);
  tools();
}
const tools = () => document.querySelectorAll('.tool[data-pen]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pen === String(pen)));

export async function openPage(id, qid) {
  if (now?.id === id) return;
  await flush(); const want = now = { id, qid }; strokes = null; undo = []; live = rubbing = at = null; size();
  const got = await loadPage(id); if (now !== want) return;
  strokes = got; size();
}
// Save straight away: before moving on, closing, or leaving the page.
export function flush() {
  if (!timer || !now || !strokes) return Promise.resolve();
  clearTimeout(timer); timer = 0; return savePage(now.id, now.qid, pack(strokes));
}
export async function closePaper() { up({ pointerId: at }); await flush(); now = null; strokes = null; }
addEventListener('pagehide', () => flush()); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

function changed() { clearTimeout(timer); timer = setTimeout(flush, 300); render(); }
function back() { if (undo.length) { strokes = undo.pop(); changed(); } }
addEventListener('keydown', e => { if (now && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && cv?.isConnected) { e.preventDefault(); back(); } });

/* ---------- drawing ---------- */
function size() {
  if (!cv?.isConnected || !cv.clientWidth) return;
  const w = Math.round(cv.clientWidth * Math.min(3, devicePixelRatio || 1)), h = Math.round(w * H / W);
  if (cv.width !== w || cv.height !== h) for (const c of [cv, base]) { c.width = w; c.height = h; }
  render();
}
const scaled = c => { const x = c.getContext('2d'), k = c.width / W; x.setTransform(k, 0, 0, k, 0, 0); return x; };
function render() {                                 // finished strokes are kept as one picture, so writing stays quick
  if (!base?.width) return; const x = scaled(base); x.fillStyle = '#fffefa'; x.fillRect(0, 0, W, H); lines(x); paint(x, strokes || []); draw();
  const u = $('#undo'), c = $('#wipe'); if (u) { u.disabled = !undo.length; c.disabled = !strokes?.length; }
}
function draw() {
  frame = 0; cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(base, 0, 0); if (!live && !rubbing) return;
  const x = scaled(cv);
  if (live) { x.globalAlpha = live.pen === 3 ? .6 : 1; paint(x, [live]); x.globalAlpha = 1; }
  else { x.beginPath(); x.arc(...rubbing, 20, 0, 7); x.fillStyle = '#ffffffb0'; x.fill(); x.strokeStyle = '#59627a'; x.lineWidth = 2; x.stroke(); }
}
const point = e => { const r = cv.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(W, (e.clientX - r.left) * W / r.width))), Math.round(Math.max(0, Math.min(H, (e.clientY - r.top) * H / r.height)))]; };

function down(e) {
  if (!strokes || e.button > 0 && e.pointerType === 'mouse') return;
  if (e.pointerType === 'pen') lastPen = e.timeStamp;
  else if (e.pointerType === 'touch' && e.timeStamp - lastPen < 300000) return;   // a hand resting on the iPad while a pencil is in use
  if (at !== null) { if (e.pointerType !== 'pen') return; live = null; }           // the pencil wins over a palm that landed first
  e.preventDefault();
  if (pen !== RUB && pack(strokes).length > MAX - 4000) return toast('This page is full. Rub something out to write more.');
  at = e.pointerId; try { cv.setPointerCapture(at); } catch { /* already lifted */ }
  const p = point(e);
  if (pen === RUB || e.button === 5) { rubbing = p; rubbing.before = strokes; erase(p); } else live = { pen, p: [...p] };
  frame ||= requestAnimationFrame(draw);
}
function erase(p) { const next = rub(strokes, rubbing, p, 20), b = rubbing.before; if (next !== strokes) { strokes = next; render(); } rubbing = p; rubbing.before = b; }
function move(e) {
  if (e.pointerId !== at) return; if (e.pointerType === 'pen') lastPen = e.timeStamp;
  const all = e.getCoalescedEvents?.() || [];
  for (const c of all.length ? all : [e]) {
    const p = point(c);
    if (rubbing) erase(p);
    else if (live && live.p.length < 6000 && Math.hypot(p[0] - live.p.at(-2), p[1] - live.p.at(-1)) >= 3) live.p.push(...p);
  }
  frame ||= requestAnimationFrame(draw);
}
function up(e) {
  if (at === null || e.pointerId !== at) return; at = null;
  if (rubbing) { const b = rubbing.before; rubbing = null; if (b !== strokes) { undo.push(b); changed(); } else draw(); }
  else if (live && strokes) { undo.push(strokes); strokes = [...strokes, live]; live = null; changed(); }
  if (undo.length > 60) undo.shift();
}
