// Pages, navigation, accounts and the live counter.
import { $, esc, num, plural, icon, pct, bar, toast } from './ui.js';
import * as S from './store.js';
import { modulePage, quizPage, resultsPage, resumeCard, startRun, topicRow, setStatsHandler } from './quiz.js';

const view = $('#view'), root = location.origin + location.pathname;
const REMINDERS = [['morning', 'Morning', '8am'], ['afternoon', 'Afternoon', '1pm'], ['evening', 'Evening', '6pm']];

/* ---------- home ---------- */
const DEMO = { stem: 'Which body regulates pharmacists and pharmacies in Great Britain?', ok: 1, opts: ['British Pharmaceutical Students Association', 'General Pharmaceutical Council', 'Medicines and Healthcare products Regulatory Agency', 'Pharmacy Schools Council', 'Royal Pharmaceutical Society'], why: 'The GPhC regulates pharmacists, pharmacy technicians and registered pharmacies. The MHRA regulates medicines rather than people.' };
function home() {
  const count = S.Q.length ? num(S.Q.length) : 'Nearly 3,500';
  view.innerHTML = `
    <section class="hero"><div><h1>Pharmacy revision, one question at a time</h1>
      <p>${count} exam-style questions for MPharm students, each with an explanation. Your progress is saved as you go. It's free.</p>
      <div class="acts">${S.user ? '<a class="btn" href="#/years">Start revising</a><a class="btn ghost" href="#/progress">My progress</a>'
        : '<a class="btn" href="#/signup">Create account</a><a class="btn ghost" href="#/login">Log in</a>'}</div>
      ${S.user ? '' : '<p class="alt"><a href="#/years">Try it without an account</a></p>'}</div>
      <div class="card demo"><p class="meta"><b>Try one</b></p><h2>${DEMO.stem}</h2><div class="opts" id="demo"></div><div class="fb good" aria-live="polite" hidden></div></div></section>
    ${resumeCard()}
    <h2>What's in Year 1</h2>
    <ul class="list">${MODS.map(m => `<li>${icon(m.m)}<span><b>${esc(m.name)}</b><small>${m.topics.length} topics${S.Q.length ? ` · ${plural(S.Q.filter(q => q.m === m.m).length, 'question')}` : ''}</small></span></li>`).join('')}</ul>
    <h2>How it works</h2>
    <p>Pick a module and the topics you want, choose how many questions, and go. Practice mode explains each answer straight away. Exam mode keeps the answers until the end. Come back later for the ones you got wrong, flagged or haven't tried.</p>`;
  const draw = a => {
    $('#demo').innerHTML = DEMO.opts.map((o, k) => { const c = a === undefined ? '' : k === DEMO.ok ? 'ok' : k === a ? 'bad' : 'dim';
      return `<button class="opt ${c}${c ? ' just' : ''}" data-k="${k}" ${c ? 'disabled' : ''}><b>${c === 'ok' ? icon('tick') : c === 'bad' ? icon('cross') : 'ABCDE'[k]}</b><span>${o}</span></button>`; }).join('');
    if (a === undefined) return;
    const fb = $('.demo .fb'), ok = a === DEMO.ok; fb.hidden = false; fb.className = 'fb ' + (ok ? 'good' : 'no');
    fb.innerHTML = `<h2>${ok ? 'Correct' : 'Not quite. The answer is B.'}</h2><p>${DEMO.why}</p>`;
  };
  $('#demo').onclick = e => { const b = e.target.closest('[data-k]'); if (b) draw(+b.dataset.k); };
  draw();
}

/* ---------- years and modules ---------- */
const score = (test = () => true) => { let n = 0, tried = 0, right = 0; S.Q.forEach(q => { if (test(q)) { n++; const h = S.st.a[q.id]; if (h) { tried++; right += h[0]; } } }); return { n, tried, right, p: pct(right, n) }; };
function years() {
  const s = score();
  view.innerHTML = `<h1>Choose your year</h1>${resumeCard()}<div class="grid">
    <a class="card year" href="#/year/1"><span class="n">1</span><h2>Year 1</h2><p>${MODS.length} modules · ${plural(s.n, 'question')}</p>${bar(s.p, 'Year 1 answered correctly')}<p class="pct">${s.p}% correct so far</p></a>
    ${[2, 3, 4].map(n => `<div class="card year locked"><span class="n">${n}</span><h2>Year ${n}</h2><p>${icon('lock')} Coming soon</p></div>`).join('')}</div>`;
}
function year1() {
  view.innerHTML = `<a class="back" href="#/years">All years</a><h1>Year 1</h1>${resumeCard()}<div class="grid mods">${MODS.map(m => {
    const s = score(q => q.m === m.m);
    return `<a class="card mod" href="#/module/${m.m}">${icon(m.m)}<h2>${esc(m.name)}</h2><p>${plural(s.n, 'question')} · ${m.topics.length} topics</p>${bar(s.p, m.name + ' answered correctly')}<p class="pct">${s.p}% correct so far</p></a>`; }).join('')}</div>`;
}

/* ---------- progress ---------- */
function progress() {
  const s = score(), days = S.streak(), given = Object.values(S.st.d).reduce((a, b) => a + b, 0), today = S.st.d[S.ukDay()] || 0;
  const wrong = S.Q.filter(q => S.st.a[q.id] && !S.st.a[q.id][0]).map(q => q.id), tp = {};
  S.Q.forEach(q => { const h = S.st.a[q.id]; if (h) { const t = tp[q.topic] ||= { n: 0, r: 0 }; t.n++; t.r += h[0]; } });
  const weak = Object.entries(tp).filter(([, t]) => t.n >= 5 && t.r < t.n).sort((a, b) => a[1].r / a[1].n - b[1].r / b[1].n).slice(0, 10), w = S.waiting();
  view.innerHTML = `<h1>My progress</h1>
    ${S.user ? '' : `<p class="note">These results are saved on this device only. <a href="#/signup">Create an account</a> to keep them and use them on any phone or computer.</p>`}
    ${w ? `<p class="note">${plural(w, 'change')} saved on this device, waiting to reach your account. They'll send when you're back online.</p>` : ''}
    <section class="score"><p class="pc">${s.p}%</p>${bar(s.p, 'Overall progress', true)}<p>${num(s.right)} of ${plural(s.n, 'question')} right on your latest try</p>
      <dl><div><dt>Streak</dt><dd>${plural(days, 'day')}</dd></div><div><dt>Answered today</dt><dd>${num(today)}</dd></div><div><dt>Answered in total</dt><dd>${num(given)}</dd></div></dl></section>
    <div class="acts"><button class="btn" id="drill" ${wrong.length ? '' : 'disabled'}>${wrong.length ? `Quiz me on everything I got wrong (${num(wrong.length)})` : 'Nothing to redo yet'}</button></div>
    <h2>By module</h2><ul class="rows">${MODS.map(m => { const x = score(q => q.m === m.m); return `<li><p>${esc(m.name)}<small>${num(x.right)} right · ${num(x.tried)} tried · ${plural(x.n, 'question')}</small></p>${bar(x.p, m.name)}<b>${x.p}%</b></li>`; }).join('')}</ul>
    <h2>Weakest topics</h2>${weak.length ? `<ul class="rows">${weak.map(([k, t]) => topicRow(k, t.r, t.n)).join('')}</ul>` : '<p>Topics show up here once you\'ve answered at least 5 of their questions and got some wrong.</p>'}
    ${S.user ? reminderCard() : ''}
    <div class="reset"><button class="link" id="reset">Reset progress</button><p id="sure" hidden>Clear every saved answer and flag? This can't be undone. <button class="btn small bad" id="yes">Yes, clear</button> <button class="btn small ghost" id="no">Keep</button></p></div>`;
  $('#drill').onclick = () => startRun(wrong, 'practice');
  $('#reset').onclick = () => { $('#sure').hidden = false; $('#no').focus(); };
  $('#no').onclick = () => { $('#sure').hidden = true; $('#reset').focus(); };
  $('#yes').onclick = async () => { try { await S.resetProgress(); toast('Progress cleared'); } catch { toast("Couldn't clear your progress. Check your connection and try again."); } };
  wireReminder();
}

/* ---------- accounts ---------- */
const slots = v => `<div class="chips">${REMINDERS.map(([k, l, t]) => `<label class="chip"><input type="radio" name="slot" value="${k}" ${v === k ? 'checked' : ''}><span>${l}<small>${t}</small></span></label>`).join('')}</div>`;
const reminderFields = (on, slot) => `<label class="tick"><input type="checkbox" name="remind" ${on ? 'checked' : ''}><span>Email me a daily study reminder<small>Skipped on days you've already studied. Unsubscribe any time.</small></span></label><fieldset class="slots" ${on ? '' : 'hidden'}><legend>When? (UK time)</legend>${slots(slot)}</fieldset>`;
function reminderCard() {
  const p = S.profile; return p ? `<form class="card" id="rem"><h2>Reminders</h2>${reminderFields(p.reminder_on, p.reminder_slot)}</form>` : '';
}
function wireReminder() {
  const f = $('#rem'); if (!f) return;
  f.onsubmit = e => e.preventDefault();
  f.onchange = async () => {
    const on = f.remind.checked, slot = f.slot.value; f.querySelector('.slots').hidden = !on;
    try { await S.saveReminder(on, slot); toast(on ? `Reminder on: ${REMINDERS.find(r => r[0] === slot)[2]}` : 'Reminder off'); }
    catch { toast("Couldn't save that. Check your connection and try again."); }
  };
}
const MSG = [[/invalid login/i, "That email and password don't match. Check them, or reset your password."], [/not confirmed/i, 'Confirm your email first: open the link we sent you.'],
  [/already (been )?registered/i, 'That email already has an account. Log in instead.'], [/rate limit|too many|security purposes/i, 'Too many tries. Wait a few minutes, then try again.'],
  [/different from the old/i, 'Choose a password you haven\'t used here before.'], [/password/i, 'Choose a stronger password, at least 8 characters.'],
  [/invalid.*email|email.*invalid/i, "That email address doesn't look right."], [/fetch|network/i, "Couldn't connect. Check your internet and try again."]];
const explain = e => (MSG.find(([r]) => r.test(e.message || '')) || [0, 'Something went wrong. Please try again.'])[1];
const field = (n, label, type, auto, extra = '') => `<label class="field">${label}<input name="${n}" type="${type}" autocomplete="${auto}" required ${extra}></label>`;
const PW = 'minlength="8"';

function form(title, body, button, act, foot = '') {
  view.innerHTML = `<section class="card auth"><h1>${title}</h1>${S.sb ? `<form id="f">${body}<p class="err" role="alert" hidden></p><button class="btn">${button}</button></form>${foot}`
    : '<p>Accounts aren\'t open yet. You can use every quiz now, and your results are saved on this device.</p><a class="btn" href="#/years">Start revising</a>'}</section>`;
  const f = $('#f'); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault(); const b = f.querySelector('button'), err = f.querySelector('.err'); b.disabled = true; err.hidden = true;
    try { await act(f); } catch (x) { err.textContent = explain(x); err.hidden = false; } finally { b.disabled = false; }
  };
}
const ok = r => { if (r.error) throw r.error; return r.data; };
const said = (t, p) => view.innerHTML = `<section class="card auth"><h1>${t}</h1><p>${p}</p></section>`;
const signup = () => {
  form('Create account', field('email', 'Email', 'email', 'email') + field('password', 'Password (at least 8 characters)', 'password', 'new-password', PW) + reminderFields(false, 'evening'), 'Create account', async f => {
    const email = f.email.value.trim();
    const d = ok(await S.sb.auth.signUp({ email, password: f.password.value, options: { emailRedirectTo: root, data: { reminder_on: f.remind.checked, reminder_slot: f.slot.value } } }));
    if (d.session) return void (location.hash = '#/years');
    if (d.user && !d.user.identities?.length) throw Error('already registered');
    said('Check your email', `We've sent a link to ${esc(email)}. Open it to finish creating your account.`);
  }, '<p>Already have an account? <a href="#/login">Log in</a></p><p class="small">We store your email address and your quiz results. Only you can see your results.</p>');
  const f = $('#f'); if (f) f.remind.onchange = () => f.querySelector('.slots').hidden = !f.remind.checked;
};
const login = () => form('Log in', field('email', 'Email', 'email', 'username') + field('password', 'Password', 'password', 'current-password'), 'Log in', async f => {
  ok(await S.sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value })); location.hash = '#/years';
}, '<p><a href="#/forgot">Forgot password?</a></p><p>New here? <a href="#/signup">Create account</a></p>');
const forgot = note => form('Reset your password', `<p>${note || "Enter your email and we'll send you a link to choose a new one."}</p>` + field('email', 'Email', 'email', 'username'), 'Send link', async f => {
  const email = f.email.value.trim(); ok(await S.sb.auth.resetPasswordForEmail(email, { redirectTo: root }));
  said('Check your email', `If ${esc(email)} has an account, a reset link is on its way. Look in your junk folder too.`);
}, '<p><a href="#/login">Back to log in</a></p>');
const newPassword = () => form('Choose a new password', field('password', 'New password (at least 8 characters)', 'password', 'new-password', PW), 'Save password', async f => {
  ok(await S.sb.auth.updateUser({ password: f.password.value })); S.doneRecovering(); toast('Password changed'); location.hash = '#/years';
});
function account() {
  if (!S.user) return location.replace('#/login');
  view.innerHTML = `<h1>Account</h1><section class="card"><p>Logged in as <b>${esc(S.user.email)}</b></p><button class="btn ghost" id="out">Log out</button></section>${reminderCard()}`;
  $('#out').onclick = async e => { e.target.disabled = true; try { await S.logOut(); location.hash = '#/'; } catch { e.target.disabled = false; toast("Couldn't log out. Please try again."); } };
  wireReminder();
}
function unsubscribe(token) {
  view.innerHTML = '<section class="card auth"><h1>Turn off reminders?</h1><p>You won\'t get any more daily study emails.</p><button class="btn" id="stop">Turn off reminders</button></section>';
  $('#stop').onclick = async () => {
    try { const done = ok(await S.sb.rpc('unsubscribe', { token })); history.replaceState(null, '', root);
      said(done ? 'Reminders are off' : 'That link didn\'t work', done ? 'You can turn them back on from your Progress page.' : 'Log in and turn reminders off from your Progress page.');
    } catch { toast("Couldn't connect. Please try again."); }
  };
}

/* ---------- navigation ---------- */
const PAGES = { '': ['', home], years: ['Choose your year', years, 1], year: ['Year 1', year1, 1], quiz: ['Quiz', quizPage, 1], results: ['Results', resultsPage, 1], progress: ['My progress', progress, 1],
  login: ['Log in', login], signup: ['Create account', signup], forgot: ['Reset password', () => forgot()], 'new-password': ['New password', newPassword], account: ['Account', account] };
let shown = null;
async function route(refresh) {
  const hash = location.hash, [, name = '', arg = ''] = hash.split('/');
  const token = new URLSearchParams(location.search).get('unsubscribe');
  if (token && S.sb && !hash) return unsubscribe(token);
  let page = PAGES[name], m;
  if (name === 'module') { m = MODS.find(x => x.m === arg); page = m && [m.name, () => modulePage(m), 1]; }
  if (!page || (name === 'year' && arg !== '1')) return location.replace('#/');
  document.body.classList.toggle('quizzing', name === 'quiz'); nav(name);
  document.title = (page[0] ? page[0] + ' · ' : '') + 'MPharm Quiz';
  if (page[2] && !S.Q.length) {
    if (!refresh) view.innerHTML = '<p class="loading">Loading questions…</p>';
    try { await S.loadQuestions(); } catch {
      view.innerHTML = '<p>Couldn\'t load the questions. Check your connection.</p><button class="btn" id="again">Try again</button>'; $('#again').onclick = () => route(); return;
    }
    if (location.hash !== hash) return;
  }
  page[1]();
  if (!refresh && shown !== null) { scrollTo(0, 0); view.focus({ preventScroll: true }); }
  shown = hash;
}
function nav(name) {
  const here = { login: 'account', signup: 'account', forgot: 'account', account: 'account', progress: 'progress', years: 'study', year: 'study', module: 'study', quiz: 'study', results: 'study' }[name];
  $('#nav').innerHTML = [['study', 'years', 'Study'], ['progress', 'progress', 'Progress'], ['account', S.user ? 'account' : 'login', S.user ? 'Account' : 'Log in']]
    .map(([k, h, l]) => `<a href="#/${h}" ${k === here ? 'aria-current="page"' : ''}>${l}</a>`).join('');
}
addEventListener('hashchange', () => { if (!/access_token|error=/.test(location.hash)) route(); });
$('.skip').onclick = e => { e.preventDefault(); view.focus(); };

// Results arrived from the account: refresh the page being looked at, but never one being typed in.
S.onChange(() => {
  const n = S.takeMoved(); if (n) toast(`${plural(n, 'answer')} from this device added to your account`);
  const name = location.hash.split('/')[1] || '';
  if (name === 'quiz') { nav(name); if (!S.st.run) location.replace('#/years'); return; }
  if (['', 'years', 'year', 'module', 'progress', 'account'].includes(name)) route(true); else nav(name);
});

/* ---------- live counter ---------- */
function showStats(s) {
  if (!s) return;
  $('#live').innerHTML = `<span class="dot"></span><b>${num(s.live)}</b> studying now <span><b>${num(s.week)}</b> this week</span> <span><b>${num(s.today)}</b> today</span>`;
  $('#live').hidden = false;
}
setStatsHandler(showStats);
const poll = () => { if (!document.hidden) S.siteStats().then(showStats).catch(() => {}); };

/* ---------- start ---------- */
const landed = new URLSearchParams(location.hash.slice(1));
await S.initAuth(() => location.hash = '#/new-password');
if (S.recovering) { history.replaceState(null, '', '#/new-password'); await route(); }
else if (landed.get('error')) { history.replaceState(null, '', '#/forgot'); nav('forgot'); forgot('That link has expired or was already used. Enter your email to get a new one.'); shown = ''; }
else { if (landed.get('access_token')) history.replaceState(null, '', '#/years'); await route(); }
if (S.sb) { poll(); setInterval(poll, 60000); document.addEventListener('visibilitychange', poll); }
S.loadQuestions().then(() => { if (!location.hash.split('/')[1] && !new URLSearchParams(location.search).has('unsubscribe') && !document.querySelector('.demo .ok')) route(true); }).catch(() => {});
