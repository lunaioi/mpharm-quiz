// Handwritten pages: how a page is stored, and how it is drawn.
// A page is a list of strokes, [pen, x, y, dx, dy, dx, dy, ...], on paper W wide and H tall.
export const W = 1000, H = 1200, LINE = 60;
export const PENS = [['Black pen', '#11203f', 5], ['Blue pen', '#2563c9', 5], ['Red pen', '#c23b3b', 5], ['Highlighter', '#ffdf6b', 34]];
export const MAX = 190000;                          // longest page the database accepts, with a little room

export const pack = strokes => strokes.length ? JSON.stringify(strokes.map(s => {
  const o = [s.pen, s.p[0], s.p[1]]; for (let i = 2; i < s.p.length; i++) o.push(s.p[i] - s.p[i - 2]); return o;
})) : '';
export function unpack(text) {
  try {
    return JSON.parse(text || '[]').filter(a => Array.isArray(a) && PENS[a[0]] && a.length > 2 && a.every(Number.isFinite)).map(a => {
      const p = a.slice(1); for (let i = 2; i < p.length; i++) p[i] += p[i - 2]; return { pen: a[0], p };
    });
  } catch { return []; }
}
// Smooth line through the points, as an SVG path (canvas understands it too).
export function path(p) {
  if (p.length < 4) return `M${p[0]} ${p[1]}l.1 0`;
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`;
  return d + `L${p.at(-2)} ${p.at(-1)}`;
}
const order = strokes => [...strokes.filter(s => s.pen === 3), ...strokes.filter(s => s.pen !== 3)];   // highlighter goes under the ink
export function paint(ctx, strokes) {
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const s of order(strokes)) { ctx.strokeStyle = PENS[s.pen][1]; ctx.lineWidth = PENS[s.pen][2]; ctx.stroke(new Path2D(path(s.p))); }
}
export function lines(ctx) {
  ctx.strokeStyle = '#cfe3f4'; ctx.lineWidth = 2; ctx.beginPath();
  for (let y = LINE; y < H; y += LINE) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
}
// A finished page as a picture, cut off below the last thing written.
export function svg(text) {
  const st = unpack(text); let low = 0; st.forEach(s => { for (let i = 1; i < s.p.length; i += 2) low = Math.max(low, s.p[i]); });
  const h = Math.min(H, Math.max(3, Math.ceil((low + 25) / LINE)) * LINE); let rule = '';
  for (let y = LINE; y < h; y += LINE) rule += `M0 ${y}H${W}`;
  return `<svg class="page" viewBox="0 0 ${W} ${h}" role="img" aria-label="Your working out"><path d="${rule}" stroke="#cfe3f4" stroke-width="2"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${order(st).map(s => `<path d="${path(s.p)}" stroke="${PENS[s.pen][1]}" stroke-width="${PENS[s.pen][2]}"/>`).join('')}</g></svg>`;
}
// Rub out everything within r of the line from a to b. A stroke rubbed in the middle becomes two.
export function rub(strokes, a, b, r) {
  const far = (x, y, R) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) > R; };
  let hit = false; const out = [];
  for (const s of strokes) {
    const R = r + PENS[s.pen][2] / 2, p = [s.p[0], s.p[1]];
    for (let i = 2; i < s.p.length; i += 2) {        // fill long gaps so a straight line can be cut anywhere
      const x = s.p[i - 2], y = s.p[i - 1], X = s.p[i], Y = s.p[i + 1], n = Math.ceil(Math.hypot(X - x, Y - y) / 10);
      for (let k = 1; k <= n; k++) p.push(Math.round(x + (X - x) * k / n), Math.round(y + (Y - y) * k / n));
    }
    const parts = [[]]; let cut = false;
    for (let i = 0; i < p.length; i += 2) if (far(p[i], p[i + 1], R)) parts.at(-1).push(p[i], p[i + 1]); else { cut = true; if (parts.at(-1).length) parts.push([]); }
    if (!cut) out.push(s); else { hit = true; parts.forEach(q => q.length > 2 && out.push({ pen: s.pen, p: q })); }
  }
  return hit ? out : strokes;
}

/* ---------- pages on this device ---------- */
// IndexedDB, because handwriting is too big for localStorage. If it's blocked, pages last until the tab closes.
// { k: owner|id, owner, id, qid, at, ink, dirty }  dirty = not in the account yet
const spare = new Map();
const db = new Promise(ok => {
  try {
    const r = indexedDB.open('mpq', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('pages', { keyPath: 'k' }).createIndex('owner', 'owner');
    r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null);
  } catch { ok(null); }
});
const run = async (mode, f) => {
  const d = await db; if (!d) return;
  return new Promise((ok, no) => { const t = d.transaction('pages', mode), r = f(t.objectStore('pages')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); });
};
const K = (owner, id) => owner + '|' + id;
export const getPage = async (owner, id) => await run('readonly', s => s.get(K(owner, id))).catch(() => 0) || spare.get(K(owner, id));
export async function putPage(p) {
  p.k = K(p.owner, p.id);
  try { if (!await db) throw 0; await run('readwrite', s => s.put(p)); spare.delete(p.k); } catch { spare.set(p.k, p); }
}
export const delPage = async p => { spare.delete(p.k); await run('readwrite', s => s.delete(p.k)).catch(() => {}); };
export async function pagesOf(owner) {
  const kept = await run('readonly', s => s.index('owner').getAll(owner)).catch(() => []) || [];
  return [...kept, ...[...spare.values()].filter(p => p.owner === owner && !kept.some(k => k.k === p.k))];
}
export async function movePages(from, to) { for (const p of await pagesOf(from)) { const old = { ...p }; await putPage({ ...p, owner: to, dirty: 1 }); await delPage(old); } }
export async function clearPages(owner, keepUnsent) { for (const p of await pagesOf(owner)) if (!(keepUnsent && p.dirty)) await delPage(p); }
