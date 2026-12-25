// My workbook: every question in order, filling in with answers and working out as they're done.
import { $, esc, md, num, plural, icon, pct, bar } from './ui.js';
import { Q, st, user, topicHistory, inkOff } from './store.js';
import { svg } from './ink.js';
import { startRun } from './quiz.js';
import { explain, picture, hardTag } from './explain.js';
import { startPicking, pickBox, pickTools, pickBar, wirePicking } from './test.js';

const L = 'ABCDE', day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: '2-digit', month: '2-digit', year: 'numeric' });
let cache = null, turn = 0, jumped = '';

export function bookPage() {
  const [, , mod, code, at] = location.hash.split('/');
  const m = MODS.find(x => x.m === mod) || MODS.find(x => x.m === st.book?.[0]) || MODS[0];
  const i = Math.max(0, m.topics.findIndex(t => t.c === (mod ? code : st.book?.[1]))), t = m.topics[i], key = m.m + ':' + t.c;
  st.book = [m.m, t.c];
  const n = {}, done = {}; Q.forEach(q => { if (q.m === m.m) { n[q.topic] = (n[q.topic] || 0) + 1; if (st.a[q.id]) done[q.topic] = (done[q.topic] || 0) + 1; } });
  const full = c => pct(done[m.m + ':' + c] || 0, n[m.m + ':' + c]), link = x => `#/workbook/${m.m}/${x.c}`;
  const qs = Q.filter(q => q.topic === key), blank = qs.filter(q => !st.a[q.id]), prev = m.topics[i - 1], next = m.topics[i + 1];
  const keep = $('.toc')?.scrollTop;
  $('#view').innerHTML = `<h1>My workbook</h1>
    <div class="tabs">${MODS.map(x => `<a href="#/workbook/${x.m}" ${x === m ? 'aria-current="page"' : ''}>${esc(x.name)}</a>`).join('')}</div>
    <div class="book"><nav class="toc" aria-label="Topics">${m.topics.map((x, k) => `${x.s && x.s !== m.topics[k - 1]?.s ? `<h3>${esc(x.s)}</h3>` : ''}<a href="${link(x)}" ${x === t ? 'aria-current="true"' : ''}><span>${x.n}. ${esc(x.t)}</span><small>${full(x.c)}%</small>${bar(full(x.c), x.t + ' filled in')}</a>`).join('')}</nav>
    <div class="pages"><label class="jump">Topic<select>${m.topics.map(x => `<option value="${x.c}" ${x === t ? 'selected' : ''}>${x.n}. ${esc(x.t)} (${full(x.c)}%)</option>`).join('')}</select></label>
      <h2>${t.n}. ${esc(t.t)}</h2><p class="filled">${num(qs.length - blank.length)} of ${plural(qs.length, 'question')} filled in</p>
      <div class="acts">${blank.length && !st.test.on ? `<button class="btn small" id="fill">Answer the blank ones</button>` : ''}${st.test.on ? '' : startPicking()}</div>
      ${pickTools(m, t)}
      <div id="qs"></div>
      <div class="acts">${prev ? `<a class="btn ghost" href="${link(prev)}">Previous topic</a>` : ''}${next ? `<a class="btn ghost" href="${link(next)}">Next topic</a>` : ''}</div>${pickBar()}</div></div>`;
  const toc = $('.toc'), on = toc.querySelector('[aria-current]');
  toc.scrollTop = keep ?? on.offsetTop - 80;
  $('.jump select').onchange = e => location.hash = `#/workbook/${m.m}/${e.target.value}`;
  const tab = $('.tabs [aria-current]'); $('.tabs').scrollLeft = tab.offsetLeft - ($('.tabs').clientWidth - tab.offsetWidth) / 2;
  wirePicking(m, t, bookPage);
  if ($('#fill')) $('#fill').onclick = () => startRun(blank.map(q => q.id), 'practice', 'all', m.m);

  const mine = ++turn, who = (user?.id || '') + key, jump = () => { if (at) $('#q' + CSS.escape(at))?.scrollIntoView({ block: 'start' }); };
  if (cache?.who === who) fill(qs, cache.h); else fill(qs, null);
  topicHistory(key).then(h => { if (mine !== turn || !$('#qs')) return; cache = { who, h }; fill(qs, h); if (jumped !== location.hash) { jumped = location.hash; jump(); } });
}

function fill(qs, h) {
  const exam = st.run?.mode === 'exam' ? new Set(st.run.ids) : new Set();   // don't give away answers in an unfinished exam
  $('#qs').innerHTML = (h?.offline ? '<p class="note">You\'re offline, so older attempts and pages may be missing. They\'ll be back when you reconnect.</p>' : user && inkOff ? '<p class="note">New working out is saved on this device for now.</p>' : '') + qs.map((q, i) => {
    const got = h?.tries.get(q.id) || [], done = got.some(x => x.choice !== undefined) || st.a[q.id]; let n = 0;
    const tries = exam.has(q.id) ? '' : got.map(x => { const a = x.choice !== undefined, ok = x.choice === q.ok;
      return `<div class="try"><p><b>${day.format(x.at)}</b> <span>${a ? `Attempt ${++n}` : 'Not answered'}</span>${a ? `<em class="${ok ? 'c' : 'y'}">${icon(ok ? 'tick' : 'cross')}You put ${L[x.choice]}</em>` : ''}</p>${x.ink ? svg(x.ink) : ''}</div>`; }).join('');
    const body = exam.has(q.id) ? '<p class="todo">In your exam now. It fills in when you finish.</p>'
      : done ? `<p class="c">Answer: ${L[q.ok]}. ${md(q.opts[q.ok])}</p>${explain(q, st.a[q.id]?.[2] ?? null)}${tries}`
      : `<ul class="blank">${q.opts.map((o, k) => `<li>${L[k]}. ${md(o)}</li>`).join('')}</ul>${tries}<p class="todo">Not answered yet</p>`;
    return `<section class="ques" id="q${i + 1}"><b>${i + 1}</b><div><h3>${md(q.stem)}</h3>${hardTag(q)}${picture(q, false)}${pickBox(q)}${body}</div></section>`;
  }).join('');
}
