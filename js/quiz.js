// Module page (set up a quiz), the quiz itself, and the results.
import { $, esc, md, num, plural, icon, pct, bar, clock, duration, celebrate } from './ui.js';
import { Q, byId, TOPIC, st, save, uuid, recordAnswer, toggleFlag, studyPing, addTime } from './store.js';
import { mountPaper, openPage, closePaper } from './paper.js';
import { mountCalc, foldCalc } from './calc.js';
import { explain, picture, hardTag } from './explain.js';

const L = 'ABCDE';
const COUNTS = [[10, '10'], [20, '20'], [50, '50'], [100, '100'], ['all', 'All']];
const MODES = [['practice', 'Practice', 'Answer shown after each question'], ['exam', 'Exam', 'Answers at the end']];
const POOLS = [['all', 'All questions'], ['new', 'Not tried yet'], ['wrong', 'Got wrong last time'], ['flag', 'Flagged']];
const LEVELS = [['all', 'Both', 'A mix of the two'], ['warm', 'Warm-up', 'Learn the basics'], ['hard', 'Exam level', 'Harder, more thinking']];
let onStats = () => {};
export const setStatsHandler = f => onStats = f;

/* ---------- set up ---------- */
const picks = m => st.pick[m.m] ||= { topics: m.topics.map(t => t.c), count: 20, mode: 'practice', pool: 'all', level: 'all' };
function pool(m, p) {
  const sel = new Set(p.topics.map(c => m.m + ':' + c));
  return Q.filter(q => {
    if (!sel.has(q.topic) || p.level === 'warm' && q.hard || p.level === 'hard' && !q.hard) return false;
    const h = st.a[q.id];
    return p.pool === 'new' ? !h : p.pool === 'wrong' ? h && !h[0] : p.pool === 'flag' ? st.f[q.id] : true;
  }).map(q => q.id);
}
const chips = (name, list, val) => `<div class="chips">${list.map(([v, l, s]) =>
  `<label class="chip"><input type="radio" name="${name}" value="${v}" ${String(val) === String(v) ? 'checked' : ''}><span>${l}${s ? `<small>${s}</small>` : ''}</span></label>`).join('')}</div>`;

export function resumeCard() {
  const r = st.run; if (!r) return '';
  const n = r.ans.filter(a => a !== null).length;
  return `<a class="card resume" href="#/quiz"><span><b>Carry on your quiz</b><small>${n} of ${r.ids.length} answered · ${clock(r.ms)}</small></span><span class="btn small">Resume</span></a>`;
}

export function modulePage(m) {
  const p = picks(m), tot = {}, right = {}, levels = Q.some(q => q.m === m.m && q.hard); p.level ||= 'all';
  Q.forEach(q => { if (q.m === m.m) { tot[q.topic] = (tot[q.topic] || 0) + 1; if (st.a[q.id]?.[0]) right[q.topic] = (right[q.topic] || 0) + 1; } });
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0), T = sum(tot), R = sum(right);
  const groups = []; m.topics.forEach(t => { const g = t.s || 'All topics'; if (groups.at(-1)?.[0] !== g) groups.push([g, []]); groups.at(-1)[1].push(t); });
  const open = [...document.querySelectorAll('.sec[open]')].map(d => d.dataset.g);

  $('#view').innerHTML = `
    <a class="back" href="#/year/1">Year 1</a>
    <h1>${esc(m.name)}</h1>
    <div class="meter">${bar(pct(R, T), 'Questions answered correctly', true)}<p><b>${pct(R, T)}%</b> correct so far · ${num(R)} of ${num(T)} questions</p></div>
    ${resumeCard()}
    <form id="setup">
      <h2>1. Topics</h2>
      <div class="row"><button type="button" class="link" data-all="1">Select all</button><button type="button" class="link" data-all="">Clear</button></div>
      ${groups.map(([g, ts], i) => `<details class="sec" data-g="${i}" ${groups.length === 1 || open.includes(String(i)) ? 'open' : ''}>
        <summary><input type="checkbox" data-sec="${i}" aria-label="All of ${esc(g)}"><span><b>${esc(g)}</b><small data-n="${i}"></small></span></summary>
        <ul>${ts.map(t => { const k = m.m + ':' + t.c, a = right[k] || 0, b = tot[k] || 0;
          return `<li><label><input type="checkbox" data-t="${t.c}" data-in="${i}" ${p.topics.includes(t.c) ? 'checked' : ''}><span>${t.n}. ${esc(t.t)}</span></label>${bar(pct(a, b), `${t.t}: ${a} of ${b} correct`)}</li>`; }).join('')}</ul>
      </details>`).join('')}
      <fieldset><legend>2. How many questions</legend>${chips('count', COUNTS, p.count)}</fieldset>
      <fieldset><legend>3. Mode</legend>${chips('mode', MODES, p.mode)}</fieldset>
      ${levels ? `<fieldset><legend>4. Level</legend>${chips('level', LEVELS, p.level)}</fieldset>` : ''}
      <fieldset><legend>${levels ? 5 : 4}. Which questions</legend>${chips('pool', POOLS, p.pool)}</fieldset>
      <div class="go"><p id="avail" aria-live="polite"></p><button class="btn" id="start">Start quiz</button></div>
    </form>`;

  const form = $('#setup'), boxes = [...form.querySelectorAll('[data-t]')];
  const update = () => {
    p.topics = boxes.filter(b => b.checked).map(b => b.dataset.t);
    p.count = form.count.value === 'all' ? 'all' : +form.count.value; p.mode = form.mode.value; p.pool = form.pool.value; if (levels) p.level = form.level.value; save();
    groups.forEach(([, ts], i) => {
      const n = boxes.filter(b => b.dataset.in === String(i) && b.checked).length, box = form.querySelector(`[data-sec="${i}"]`);
      box.checked = n === ts.length; box.indeterminate = n > 0 && n < ts.length;
      form.querySelector(`[data-n="${i}"]`).textContent = `${n} of ${plural(ts.length, 'topic')} picked`;
    });
    const n = pool(m, p).length;
    $('#avail').textContent = !p.topics.length ? 'Pick at least one topic.' : n
      ? `${plural(n, 'question')} ${n === 1 ? 'matches' : 'match'}. You'll get ${num(p.count === 'all' ? n : Math.min(n, p.count))}.`
      : `No questions match. Try another option in step ${levels ? '4 or 5' : 4}.`;
    $('#start').disabled = !n;
  };
  form.onchange = e => {
    const s = e.target.dataset.sec;
    if (s !== undefined) boxes.forEach(b => { if (b.dataset.in === s) b.checked = e.target.checked; });
    update();
  };
  form.onclick = e => { const b = e.target.closest('[data-all]'); if (b) { boxes.forEach(x => x.checked = !!b.dataset.all); update(); } };
  form.onsubmit = e => { e.preventDefault(); startRun(pool(m, p), p.mode, p.count, m.m); };
  update();
}

/* ---------- running a quiz ---------- */
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function startRun(ids, mode, count = 'all', from = '') {
  ids = shuffle(ids.slice()); if (count !== 'all') ids = ids.slice(0, count);   // questions are shuffled, options never are
  if (!ids.length) return;
  st.run = { ids, ans: ids.map(() => null), slots: ids.map(() => null), pages: ids.map(uuid), i: 0, mode, ms: 0, from };
  save(); fresh = true;
  if (location.hash === '#/quiz') quizPage(); else location.hash = '#/quiz';
}

let last = 0, lastPing = 0, lastAct = 0, fresh = false;
const inQuiz = () => location.hash === '#/quiz' && st.run;
// The timer only counts while the quiz is on screen, so a locked phone doesn't add hours.
function tick() {
  const now = performance.now();
  if (inQuiz() && !document.hidden) {
    if (last) count(now - last);
    const el = $('#clock'); if (el) el.textContent = clock(st.run.ms);
    if (st.run.ans.some(a => a !== null) && now - lastPing > 60000 && now - lastAct < 300000) ping();
  }
  last = now;
}
setInterval(tick, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { tick0(); if (st.run) save(); } last = performance.now(); });
function tick0() { if (inQuiz() && last) count(performance.now() - last); }
// Study time for the league table also stops after five minutes without touching anything.
let used = 0; for (const e of ['pointerdown', 'pointermove', 'keydown', 'scroll']) addEventListener(e, () => used = performance.now(), { passive: true, capture: true });
function count(ms) { ms = Math.min(ms, 3000); st.run.ms += ms; if (performance.now() - used < 300000) addTime(ms); }
addEventListener('pagehide', () => { if (st.run) save(); });
addEventListener('hashchange', () => { if (location.hash !== '#/quiz') { document.body.classList.remove('tooled', 'both', 'sheeted'); closePaper(); } });
function ping() { lastPing = performance.now(); studyPing().then(s => s && onStats(s)).catch(() => {}); }

export function quizPage() {
  const r = st.run;
  if (!r || r.ids.some(id => !byId.has(id))) { st.run = null; save(); location.replace('#/year/1'); return; }
  r.pages ||= r.slots.map(s => s || uuid());
  if (fresh) { last = performance.now(); fresh = false; }
  $('#view').innerHTML = `
    <div id="duo"><div class="left"><div class="qhead"><div class="qtop"><p id="where"></p><button class="btn small" id="work" aria-expanded="false" aria-controls="sheet">${icon('pen')}<span>Working out</span></button><button class="btn small" id="sums" aria-label="Calculator" aria-expanded="false" aria-controls="calc">${icon('calc')}<span>Calculator</span></button><p class="timer" aria-label="Time so far">${icon('clock')}<span id="clock">${clock(r.ms)}</span></p></div>
    <div id="pbar"></div></div>
    <article id="q"></article>
    <div class="ctl">
      <button class="btn ghost" id="prev">Back</button>
      <button class="btn ghost" id="flag" aria-pressed="false"></button>
      <button class="btn ghost" id="end">Finish</button>
      <button class="btn" id="next"></button>
    </div>
    <p class="kb">Keyboard: A to E or 1 to 5 to answer, Enter for next, left arrow to go back.</p></div><div class="side"><section id="calc" aria-label="Calculator" hidden></section><section id="sheet" aria-label="Working out" hidden></section></div></div>`;
  const shut = name => () => { tool(name, false); $(TOOLS[name][0]).focus({ preventScroll: true }); };
  mountPaper($('#sheet'), shut('paper')); mountCalc($('#calc'), shut('calc'));
  $('#sheet').addEventListener('click', () => { if (st.run?.calc) foldCalc(true); });
  $('#work').onclick = () => tool('paper', !st.run.paper, true); $('#sums').onclick = () => tool('calc', !st.run.calc, true);
  $('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1); $('#end').onclick = finish;
  $('#flag').onclick = e => { toggleFlag(st.run.ids[st.run.i]); drawFlag(); if (e.detail) $('#flag').blur(); };   // so Enter still means Next after a mouse click
  $('#q').onclick = e => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) answer(+b.dataset.k); };
  draw(); tool('paper', !!r.paper); tool('calc', !!r.calc);
}
// Show or hide the paper ('paper') or calculator ('calc'). They stay open from one question to the next, and the paper gets a new page each time.
const TOOLS = { paper: ['#work', '#sheet'], calc: ['#sums', '#calc'] };
const narrow = () => !matchMedia('(min-width:900px)').matches;
function tool(name, on, tapped) {
  const r = st.run, [button, panel] = TOOLS[name]; r[name] = on; save();
  $(panel).hidden = !on; $(button).setAttribute('aria-expanded', on);
  document.body.classList.toggle('tooled', !!(r.paper || r.calc)); document.body.classList.toggle('both', !!(r.paper && r.calc)); document.body.classList.toggle('sheeted', !!r.paper);
  if (on) foldCalc(name === 'paper');
  $('#duo').style.setProperty('--head', $('.qhead').offsetHeight + 'px'); $('#duo').style.setProperty('--ctl', $('.ctl').offsetHeight + 'px');
  if (name === 'paper') { if (on) openPage(r.pages[r.i], r.ids[r.i]); else closePaper(); }
  else if (on && tapped) $('#calc').focus({ preventScroll: true });
  if (on && tapped && narrow()) scrollBy({ top: $('.qhead').getBoundingClientRect().top, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
function drawFlag() {
  const on = !!st.f[st.run.ids[st.run.i]], b = $('#flag');
  b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = icon('flag') + `<span>${on ? 'Flagged' : 'Flag'}</span>`;
}
function draw(just) {
  const r = st.run, q = byId.get(r.ids[r.i]), t = TOPIC[q.topic], a = r.ans[r.i], show = a !== null && r.mode === 'practice', ok = a === q.ok;
  $('#where').innerHTML = `<span>Question </span>${r.i + 1} of ${r.ids.length}`;
  $('#pbar').innerHTML = bar(Math.round(100 * (r.i + 1) / r.ids.length), 'Quiz progress');
  let run = 0; if (show && ok) for (let i = r.i; i >= 0 && r.ans[i] === byId.get(r.ids[i]).ok; i--) run++;
  $('#q').innerHTML = `
    <p class="meta">${hardTag(q)}<b>${esc(t.mod)}</b> ${esc(t.t)}</p>
    <h1 class="stem">${md(q.stem)}</h1>${picture(q, false)}
    <div class="opts${q.opts.every(o => o.length < 7) ? ' tiny' : ''}">${q.opts.map((o, k) => {
      const c = show ? (k === q.ok ? 'ok' : k === a ? 'bad' : 'dim') : k === a ? 'pick' : '';
      return `<button class="opt ${c}${just ? ' just' : ''}" data-k="${k}" ${show ? 'disabled' : `aria-pressed="${k === a}"`}><b>${c === 'ok' ? icon('tick') : c === 'bad' ? icon('cross') : L[k]}</b><span>${md(o)}${c === 'ok' ? '<i class="sr">, correct answer</i>' : c === 'bad' ? '<i class="sr">, your answer</i>' : ''}</span></button>`;
    }).join('')}</div>
    <div class="fb ${ok ? 'good' : 'no'}" aria-live="polite">${show ? `<h2>${ok ? 'Correct' : `Not quite. The answer is ${L[q.ok]}.`}${run >= 3 ? `<span class="run">${run} in a row</span>` : ''}</h2>${explain(q, a)}` : ''}</div>`;
  $('.fb').hidden = !show;
  $('#prev').disabled = r.i === 0;
  $('#next').textContent = r.i === r.ids.length - 1 ? 'See results' : 'Next';
  $('#next').disabled = r.mode === 'practice' && a === null;
  drawFlag(); if (r.paper && $('#paper')) openPage(r.pages[r.i], q.id);
}
function answer(k) {
  const r = st.run; if (!r || k > 4 || (r.mode === 'practice' && r.ans[r.i] !== null)) return;
  const q = byId.get(r.ids[r.i]);
  r.ans[r.i] = k; r.slots[r.i] = recordAnswer(q, k, r.mode, r.slots[r.i], r.pages[r.i]); save();
  lastAct = performance.now(); if (lastAct - lastPing > 45000 || !lastPing) ping();
  draw(true);
  const f = r.mode === 'practice' ? $('#next') : $(`[data-k="${k}"]`); f.focus({ preventScroll: true });
  if (r.mode === 'practice') {                        // bring the explanation into view above the button bar
    const over = $('.fb').getBoundingClientRect().bottom - ($(r.calc && narrow() ? '#calc' : '.ctl').getBoundingClientRect().top - 12);
    if (over > 0) scrollBy({ top: Math.min(over, $('.opts').getBoundingClientRect().top - 72), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
}
function go(d) {
  const r = st.run; if (!r || r.i + d < 0) return;
  if (r.i + d >= r.ids.length) return finish();
  r.i += d; save(); draw(); scrollTo(0, 0);
}
addEventListener('keydown', e => {
  if (!inQuiz() || !$('#q') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  let i = e.key.length === 1 ? L.indexOf(e.key.toUpperCase()) : -1;
  if (i < 0 && /^[1-5]$/.test(e.key)) i = +e.key - 1;
  if (i >= 0) { answer(i); e.preventDefault(); }
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key === 'Enter' && !$('#next').disabled && (!e.target.closest('button,a,summary') || e.target.dataset.k)) { go(1); e.preventDefault(); }
});

/* ---------- results ---------- */
async function finish() {
  const run = st.run; if (run?.paper) await closePaper(); if (!run || st.run !== run) return;
  tick0(); last = performance.now();
  const r = st.run; st.last = { ids: r.ids, ans: r.ans, ms: r.ms, mode: r.mode, from: r.from }; st.run = null; save();
  party = r.ans.some(a => a !== null);
  location.replace('#/results');
}
let party = false;
export const topicRow = (k, right, n, note = '') => {
  const t = TOPIC[k], p = Math.round(100 * right / n);
  return `<li><p>${esc(t.t)}<small>${esc(t.mod)} · ${right} of ${n} right${note}</small></p>${bar(p, `${t.t}: ${right} of ${n} right`)}<b>${p}%</b></li>`;
};
export function resultsPage() {
  const r = st.last;
  if (!r || r.ids.some(id => !byId.has(id))) { location.replace('#/year/1'); return; }
  const all = r.ids.map((id, i) => ({ q: byId.get(id), a: r.ans[i] })), done = all.filter(x => x.a !== null);
  const right = done.filter(x => x.a === x.q.ok).length, p = done.length ? Math.round(100 * right / done.length) : 0, skipped = all.length - done.length;
  const by = {}; done.forEach(x => { const g = by[x.q.topic] ||= { n: 0, r: 0 }; g.n++; if (x.a === x.q.ok) g.r++; });
  const wrong = all.filter(x => x.a !== x.q.ok);
  const say = !done.length ? 'No answers this time' : p === 100 ? 'Every one right' : p >= 70 ? 'Strong work' : p >= 40 ? 'Good progress' : 'A good place to start';
  $('#view').innerHTML = `
    <section class="score"><h1>${say}</h1>
      <p class="pc">${p}%</p>${bar(p, 'Score', true)}
      <dl><div><dt>Right</dt><dd>${right} of ${done.length}</dd></div><div><dt>Time taken</dt><dd>${duration(r.ms)}</dd></div>
      ${done.length ? `<div><dt>Per question</dt><dd>${duration(r.ms / done.length)}</dd></div>` : ''}${skipped ? `<div><dt>Skipped</dt><dd>${skipped}</dd></div>` : ''}</dl></section>
    <div class="acts">${wrong.length ? '<button class="btn" id="retry">Retry the ones I got wrong</button>' : ''}<a class="btn ${wrong.length ? 'ghost' : ''}" href="#/${r.from ? 'module/' + r.from : 'year/1'}">New quiz</a></div>
    ${done.length ? `<h2>By topic</h2><ul class="rows">${Object.entries(by).sort((a, b) => a[1].r / a[1].n - b[1].r / b[1].n).map(([k, g]) => topicRow(k, g.r, g.n)).join('')}</ul>` : ''}
    <h2>Questions to look at again</h2>
    ${wrong.length ? wrong.map(({ q, a }) => `<article class="card rev"><p class="meta">${hardTag(q)}${esc(TOPIC[q.topic].t)}</p><h3>${md(q.stem)}</h3>${picture(q, false)}
      <p class="y">${a === null ? 'Skipped' : `Your answer: ${L[a]}. ${md(q.opts[a])}`}</p><p class="c">Correct: ${L[q.ok]}. ${md(q.opts[q.ok])}</p>
      ${explain(q, a)}<a class="see" href="#/workbook/${q.id.replaceAll(':', '/')}">See it in my workbook</a></article>`).join('') : '<p>None. Every answer was right.</p>'}`;
  if (wrong.length) $('#retry').onclick = () => startRun(wrong.map(x => x.q.id), r.mode, 'all', r.from);
  if (party) { party = false; celebrate(); }
}
