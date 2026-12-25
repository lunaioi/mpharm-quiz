// Make a test: pick questions in the workbook, then save them as a PDF or print them. No working out is included.
import { $, esc, md, num, plural, icon, toast } from './ui.js';
import { Q, byId, TOPIC, st, save } from './store.js';
import { picture } from './explain.js';

export const MOST = 200;                               // questions in one test
const KEYS = [['short', 'Answers only', 'On the last page'], ['full', 'With explanations', 'After the questions'], ['none', 'No answers', 'Just the questions']];
const ORDER = [['', 'Workbook order'], ['1', 'Mixed up']];
const L = 'ABCDE', place = new Map();
const spot = id => { if (!place.size) Q.forEach((q, i) => place.set(q.id, i)); return place.get(id); };

/* ---------- picking ---------- */
export const picked = id => st.test.ids.includes(id);
export function pick(ids, on) {
  const t = st.test, set = new Set(t.ids.filter(id => byId.has(id))); let left = 0;
  for (const id of ids) if (!on) set.delete(id); else if (set.size < MOST || set.has(id)) set.add(id); else left++;
  t.ids = [...set]; if (!t.mix) t.ids.sort((a, b) => spot(a) - spot(b));
  if (left) toast(`A test can have up to ${MOST} questions.`);
  save();
}
export function shuffle(a) {
  a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a;
}

/* ---------- the page ---------- */
const chips = (name, list, val) => `<div class="chips">${list.map(([v, l, s]) => `<label class="chip"><input type="radio" name="${name}" value="${v}" ${v === val ? 'checked' : ''}><span>${l}${s ? `<small>${s}</small>` : ''}</span></label>`).join('')}</div>`;
const inExam = () => st.run?.mode === 'exam' ? new Set(st.run.ids) : new Set();   // don't give away answers in an unfinished exam
const name = () => st.test.title.trim() || 'MPharm Quiz test';
const LOCKED = 'In your exam now. Finish it to see the answer.';

export function testPage() {
  const t = st.test; t.ids = t.ids.filter(id => byId.has(id));
  const back = `<a class="back" href="#/workbook">My workbook</a><h1>Make a test</h1>`;
  if (!t.ids.length) {
    $('#view').innerHTML = `${back}<section class="card"><h2>Pick your questions first</h2><p>In your workbook, tick the questions you want or add some at random. Then come back here to save them as a PDF or print them.</p><button class="btn" id="choose">Pick questions</button></section>`;
    $('#choose').onclick = () => { t.on = 1; save(); location.hash = '#/workbook'; }; return;
  }
  $('#view').innerHTML = `${back}<form id="make">
      <label class="field">Name of the test<input name="title" maxlength="80" value="${esc(t.title)}" placeholder="MPharm Quiz test" autocomplete="off"></label>
      <fieldset><legend>Answers</legend>${chips('key', KEYS, t.key)}</fieldset>
      <fieldset><legend>Order</legend>${chips('mix', ORDER, t.mix ? '1' : '')}</fieldset>
      <div class="go"><p id="count"></p><button type="button" class="btn ghost" id="print">Print</button><button class="btn" id="pdf">Save PDF</button></div></form>
    <div class="acts"><button class="btn ghost small" id="more">Add more questions</button><button class="btn ghost small" id="empty">Remove all</button></div>
    <article id="sheetp" aria-label="Preview of the test"></article>`;
  const form = $('#make'), draw = () => { ready = null; $('#pdf').textContent = 'Save PDF'; $('#count').textContent = plural(t.ids.length, 'question'); $('#sheetp').innerHTML = sheet(); };
  form.oninput = e => {
    if (e.target.name === 'title') { t.title = form.title.value; $('#sheetp h1').textContent = name(); ready = null; $('#pdf').textContent = 'Save PDF'; save(); return; }
    t.key = form.key.value;
    if (e.target.name === 'mix') { t.mix = form.mix.value ? 1 : 0; t.ids = t.mix ? shuffle(t.ids) : t.ids.sort((a, b) => spot(a) - spot(b)); }
    save(); draw();
  };
  form.onsubmit = e => { e.preventDefault(); savePdf(); };
  $('#print').onclick = () => { const old = document.title; document.title = name(); print(); document.title = old; };
  $('#more').onclick = () => { t.on = 1; save(); location.hash = '#/workbook'; };
  $('#empty').onclick = () => { if (confirm('Remove every question from this test?')) { t.ids = []; save(); testPage(); } };
  $('#sheetp').onclick = e => { const b = e.target.closest('[data-out]'); if (!b) return; pick([b.dataset.out], false); t.ids.length ? draw() : testPage(); };
  draw();
}
function sheet() {
  const t = st.test, qs = t.ids.map(id => byId.get(id)), locked = inExam();
  const answer = (q, i) => locked.has(q.id) ? `<li><b>${i + 1}.</b><div>${LOCKED}</div></li>` : t.key === 'short' ? `<li><b>${i + 1}.</b> ${L[q.ok]}</li>`
    : `<li><b>${i + 1}.</b><div><p><b>${L[q.ok]}. ${md(q.opts[q.ok])}</b></p><p>${md(q.why)}</p>${picture(q, true)}${q.no ? q.no.map((r, k) => r ? `<p class="no"><b>${L[k]}</b> ${md(r)}</p>` : '').join('') : ''}${q.tip ? `<p><b>Remember:</b> ${md(q.tip)}</p>` : ''}</div></li>`;
  return `<h1>${esc(name())}</h1><p class="who"><span>Name</span><span>Date</span><span>Score <b>/ ${qs.length}</b></span></p>
    <ol class="tq">${qs.map((q, i) => `<li><b>${i + 1}.</b><div><h2>${md(q.stem)}</h2>${picture(q, false)}<ul>${q.opts.map((o, k) => `<li><i>${L[k]}</i><span>${md(o)}</span></li>`).join('')}</ul><button class="link" data-out="${esc(q.id)}" aria-label="Remove question ${i + 1}">Remove</button></div></li>`).join('')}</ol>
    ${t.key === 'none' ? '' : `<section class="key ${t.key}"><h1>Answers</h1><ol>${qs.map(answer).join('')}</ol></section>`}`;
}

/* ---------- saving ---------- */
let ready = null, busy = false;
async function savePdf() {
  if (busy) return; const b = $('#pdf');
  try {
    if (!ready) {
      busy = true; b.disabled = true; b.textContent = 'Making…';
      const title = name(), ids = [...st.test.ids], blob = await makePdf(title, ids.map(id => byId.get(id)), st.test.key, inExam());
      if (title !== name() || String(ids) !== String(st.test.ids)) { ready = null; return; }   // changed while it was being made
      ready = new File([blob], title.replace(/[^\p{L}\p{N}_-]+/gu, ' ').trim().slice(0, 60).trim() + '.pdf', { type: 'application/pdf' });
    }
    // Phones and tablets get the share menu, which has Save to Files and Print.
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [ready] })) {
      try { await navigator.share({ files: [ready] }); }
      catch (e) { if (e.name === 'NotAllowedError') { if (b.isConnected) b.textContent = 'Ready. Tap to save'; return; } if (e.name !== 'AbortError') download(ready); }
    } else download(ready);
    if (b.isConnected) b.textContent = 'Save PDF';
  } catch (e) { console.warn(e); toast("Couldn't make the PDF. Check your connection and try again."); }
  finally { busy = false; if (b.isConnected) { b.disabled = false; if (b.textContent === 'Making…') b.textContent = 'Save PDF'; } }
}
function download(file) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}

/* ---------- the PDF ---------- */
let kit;
const load = () => kit ||= Promise.all([
  window.jspdf || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/jspdf.js'; s.onload = ok; s.onerror = () => { s.remove(); no(Error('jspdf')); }; document.head.append(s); }),
  ...['print-regular', 'print-bold', 'signs-regular', 'signs-bold'].map(async f => {
    const r = await fetch(`fonts/${f}.ttf`); if (!r.ok) throw Error(f);
    const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return [f, btoa(s)];
  })]).then(([, ...fonts]) => fonts).catch(e => { kit = null; throw e; });
// Greek letters, small raised and lowered numbers, arrows and maths signs come from the second font.
const SIGNS = /([\u0370-\u03ff\u2032\u2033\u00b9\u00b2\u00b3\u2070-\u209c\u2190-\u22ff\u25b2\u25bc]+)/;
const drawing = q => new Promise((ok, no) => {
  const im = new Image(); im.onerror = () => no(Error(q.pic[0]));
  im.onload = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = q.pic[1] * 3; c.height = q.pic[2] * 3; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .92)); };
  im.src = 'pics/' + q.pic[0];
});

export async function makePdf(title, qs, key, locked = new Set()) {
  const fonts = await load(), pics = new Map();
  for (const q of qs) if (q.pic && (!q.after || key === 'full' && !locked.has(q.id))) pics.set(q.id, await drawing(q));
  const W = 595.28, H = 841.89, M = 48, IN = 24, FOOT = H - 54, d = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4', compress: true });
  for (const [f, b] of fonts) { const [fam, w] = f.split('-'); d.addFileToVFS(f + '.ttf', b); d.addFont(f + '.ttf', fam, w === 'bold' ? 'bold' : 'normal'); }
  d.setProperties({ title, creator: 'MPharm Quiz' }); d.setTextColor(17, 32, 63); d.setLineWidth(.8); d.setDrawColor(17, 32, 63);

  const setFont = p => { d.setFont(p.fam, p.bold ? 'bold' : 'normal'); d.setFontSize(p.size); };
  // Text (with **bold** and ^superscript) -> lines of pieces, each with its place along the line.
  const wrap = (s, width, size, bold = false) => {
    const words = [[]], push = (t, b, sup) => t.split(/( )/).forEach(w => {
      if (w === ' ') { words.push([]); return; }
      w.split(SIGNS).forEach((x, i) => { if (!x) return; const p = { t: x, fam: i % 2 ? 'signs' : 'print', bold: b, size: (sup ? .68 : 1) * size * (i % 2 ? .94 : 1), up: sup ? size * .36 : 0 }; setFont(p); p.w = d.getTextWidth(x); words.at(-1).push(p); });
    });
    s.replace(/\s+/g, ' ').split(/\*\*(.+?)\*\*/).forEach((x, i) => x.split(/\^(-?\w+)/).forEach((y, k) => push(y, bold || i % 2 === 1, k % 2 === 1)));
    setFont({ fam: 'print', bold, size }); const gap = d.getTextWidth(' '), lines = [[]]; let x = 0;
    for (const w of words) {
      const len = w.reduce((a, p) => a + p.w, 0);
      if (x && x + gap + len > width) { lines.push([]); x = 0; } else if (x) x += gap;
      for (const p of w) {
        if (len <= width) { lines.at(-1).push({ ...p, x }); x += p.w; continue; }
        for (const c of p.t) { setFont(p); const cw = d.getTextWidth(c); if (x + cw > width) { lines.push([]); x = 0; } lines.at(-1).push({ ...p, t: c, w: cw, x }); x += cw; }   // too long for one line
      }
    }
    return { lines, h: size * 1.38, size, wide: lines.length > 1 ? width : x };
  };
  const write = (line, x, y) => line.forEach(p => { setFont(p); d.text(p.t, x + p.x, y - p.up); });

  let y = M;
  const room = h => { if (y + h > FOOT) { d.addPage(); y = M; } };
  const text = (t, x) => t.lines.forEach(l => { room(t.h); write(l, x, y + t.size); y += t.h; });
  const picSize = q => { const k = Math.min(.78, 300 / q.pic[1], 220 / q.pic[2]); return [q.pic[1] * k, q.pic[2] * k]; };
  const pic = q => { const [w, h] = picSize(q); room(h + 12); d.addImage(pics.get(q.id), 'JPEG', M + IN, y + 4, w, h); y += h + 12; };
  const head = s => { const t = wrap(s, W - 2 * M, 21, true); text(t, M); y += 10; };

  head(title);
  d.setFont('print', 'normal'); d.setFontSize(11); y += 14;
  [['Name', M, 210], ['Date', M + 226, 120], ['Score', M + 362, 100]].forEach(([s, x, w]) => { d.text(s, x, y); d.line(x + 36, y + 2, x + (s === 'Score' ? w : w), y + 2); }); d.text(`/ ${qs.length}`, M + 466, y); y += 26;

  qs.forEach((q, i) => {
    const w = W - 2 * M - IN, stem = wrap(q.stem, w, 11.5, true), half = w / 2 - 6;
    let opts = q.opts.map(o => wrap(o, half - 24, 11)), two = opts.every(o => o.lines.length === 1); if (!two) opts = q.opts.map(o => wrap(o, w - 24, 11));
    const rows = two ? [[0, 1], [2, 3], [4]] : [[0], [1], [2], [3], [4]], rowH = r => Math.max(...r.map(k => opts[k].lines.length * opts[k].h)) + 6;
    const own = q.pic && !q.after, all = stem.lines.length * stem.h + 5 + (own ? picSize(q)[1] + 12 : 0) + rows.reduce((a, r) => a + rowH(r), 0);
    room(Math.min(all, FOOT - M));                      // keep a question on one page
    room(stem.h); d.setFont('print', 'bold'); d.setFontSize(11.5); d.text(`${i + 1}.`, M, y + stem.size);
    text(stem, M + IN); y += 5; if (own) pic(q);
    rows.forEach(r => { const h = rowH(r); room(h); r.forEach((k, c) => {
      const x = M + IN + c * (half + 12); d.circle(x + 7.5, y + 7.5, 7.5); d.setFont('print', 'normal'); d.setFontSize(9); d.text(L[k], x + 7.5, y + 10.7, { align: 'center' });
      opts[k].lines.forEach((l, n) => write(l, x + 24, y + 11.3 + n * opts[k].h)); }); y += h; });
    y += 14;
  });

  if (key !== 'none') {
    d.addPage(); y = M; head('Answers');
    if (key === 'short' && !qs.some(q => locked.has(q.id))) {
      const cols = 5, cw = (W - 2 * M) / cols;
      qs.forEach((q, i) => { const c = i % cols; if (!c) room(22); d.setFont('print', 'normal'); d.setFontSize(12); d.text(`${i + 1}.`, M + c * cw, y + 14); d.setFont('print', 'bold'); d.text(L[q.ok], M + c * cw + 30, y + 14); if (c === cols - 1) y += 22; });
    } else qs.forEach((q, i) => {
      const w = W - 2 * M - IN, hide = locked.has(q.id), first = wrap(hide ? LOCKED : key === 'short' ? L[q.ok] : `${L[q.ok]}. ${q.opts[q.ok]}`, w, 11, !hide);
      const full = key === 'full' && !hide, why = full && wrap(q.why, w, 10.5), tip = full && q.tip && wrap(`**Remember:** ${q.tip}`, w, 10.5), no = full && q.no ? q.no.map(r => r && wrap(r, w - 16, 9.5)) : [];
      const tall = t => t ? t.lines.length * t.h : 0, all = [first, why, tip, ...no].reduce((a, t) => a + tall(t), 8) + (full && q.pic && q.after ? picSize(q)[1] + 12 : 0);
      room(Math.min(all, FOOT - M)); d.setFont('print', 'bold'); d.setFontSize(11); d.text(`${i + 1}.`, M, y + 11); text(first, M + IN);
      if (full) {
        y += 2; text(why, M + IN); if (q.pic && q.after) pic(q);
        if (q.no) { y += 3; no.forEach((t, k) => { if (t) { room(t.h); d.setFont('print', 'bold'); d.setFontSize(9.5); d.text(L[k], M + IN, y + 9.5); text(t, M + IN + 16); } }); }
        if (tip) { y += 3; text(tip, M + IN); }
        y += 12;
      } else y += 5;
    });
  }
  const pages = d.getNumberOfPages(); d.setTextColor(86, 97, 124);
  for (let p = 1; p <= pages; p++) { d.setPage(p); d.setFont('print', 'normal'); d.setFontSize(9); d.text('MPharm Quiz', M, H - 30); d.text(`Page ${p} of ${pages}`, W - M, H - 30, { align: 'right' }); }
  return d.output('blob');
}

/* ---------- picking in the workbook ---------- */
export const startPicking = () => `<button class="btn ghost small" id="tpick">${st.test.ids.length ? `Your test (${num(st.test.ids.length)})` : 'Make a test'}</button>`;
export const pickBox = q => st.test.on ? `<label class="add"><input type="checkbox" data-pick="${esc(q.id)}" ${picked(q.id) ? 'checked' : ''}>In my test</label>` : '';
export const pickTools = (m, t) => !st.test.on ? '' : `<form class="adder" id="adder"><b>Add at random</b>
    <select name="n" aria-label="How many">${['5', '10', '20', '50'].map(n => `<option ${n === '10' ? 'selected' : ''}>${n}</option>`).join('')}<option value="all">All</option></select>
    <select name="from" aria-label="From"><option value="t">from this topic</option><option value="m">from ${esc(m.name)}</option></select>
    ${Q.some(q => q.m === m.m && q.hard) ? '<select name="level" aria-label="Level"><option value="">any level</option><option value="warm">Warm-up</option><option value="hard">Exam level</option></select>' : ''}
    <button class="btn small">Add</button></form>`;
export const pickBar = () => !st.test.on ? '' : '<div class="go" id="tbar"><p aria-live="polite"></p><button class="btn ghost" id="tdone">Close</button><button class="btn" id="tmake">Make test</button></div>';
export function wirePicking(m, t, redraw) {
  const show = added => { const n = st.test.ids.length; if ($('#tbar')) { $('#tbar p').textContent = n ? `${num(n)} picked${added ? ` (+${num(added)})` : ''}` : 'Tick the questions you want'; $('#tmake').disabled = !n; } };
  const b = $('#tpick'); if (b) b.onclick = () => { if (st.test.ids.length && !st.test.on) location.hash = '#/test'; else { st.test.on = 1; save(); redraw(); } };
  if (!st.test.on) return;
  $('#qs').onchange = e => { const id = e.target.dataset.pick; if (!id) return; pick([id], e.target.checked); e.target.checked = picked(id); show(); };
  $('#tdone').onclick = () => { st.test.on = 0; save(); redraw(); };
  $('#tmake').onclick = () => { st.test.on = 0; save(); location.hash = '#/test'; };
  $('#adder').onsubmit = e => {
    e.preventDefault(); const f = e.target, level = f.level?.value;
    const from = Q.filter(q => (f.from.value === 't' ? q.topic === m.m + ':' + t.c : q.m === m.m) && !picked(q.id) && (!level || (level === 'hard') === !!q.hard)).map(q => q.id);
    const got = shuffle(from).slice(0, f.n.value === 'all' ? undefined : +f.n.value), before = st.test.ids.length;
    pick(got, true); const added = st.test.ids.length - before; if (!from.length) toast('They\'re all in your test already.');
    document.querySelectorAll('[data-pick]').forEach(x => x.checked = picked(x.dataset.pick)); show(added);
  };
  show();
}
