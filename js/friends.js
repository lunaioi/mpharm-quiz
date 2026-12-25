// Friends: a private group with a league table, and challenges between two people.
import { $, esc, num, plural, icon, toast, flame } from './ui.js';
import { Q, st, user, sb, sync, ukDay, streak } from './store.js';
import { startRun } from './quiz.js';

let data = null, state = 'wait', whose = null, tab = 'week', form = null, onNews = () => {};
export const setFriendsHandler = f => onNews = f;
const SHORT = { skills: 'Skills', physiology: 'Physiology', wellbeing: 'Wellbeing', law: 'Law', chemistry: 'Chemistry' };
const LEVEL = { all: '', warm: 'Warm-up', hard: 'Exam level' };
const MOST = 1200, LONGEST = 30;

/* ---------- talking to the database ---------- */
const OOPS = {
  name: 'Pick a nickname of up to 20 letters.', taken: 'Someone in the group already has that nickname.', code: "That code didn't work. Check it with your friend.",
  full: 'That group is full.', already: "You're already in a group.", open: 'You already have a challenge with them. Finish that one first.',
  gone: 'That challenge has changed. Here\'s the latest.', friend: "They're not in your group any more.", terms: "Those numbers don't work. Try again.", owner: 'Only the person who looks after the group can do that.',
};
function take(d) {
  const before = new Set(asks().map(c => c.id)); data = d; state = d ? 'in' : 'out';
  const fresh = asks().filter(c => !before.has(c.id)); onNews();
  if (fresh.length && !location.hash.startsWith('#/friends')) toast(`${name(them(fresh[0]))} wants to compete with you. Open Friends to answer.`);
}
async function call(fn, args) {
  const me = user?.id, { data: d, error } = await sb.rpc(fn, args); if (me !== user?.id) return; if (error) throw error; take(d);
}
export async function loadFriends() {
  if (whose !== (user?.id || null)) { data = null; state = 'wait'; whose = user?.id || null; onNews(); }
  if (!user || !sb) return;
  try { await call('friends'); } catch (e) { if (/PGRST202|42883/.test(e.code)) state = 'off'; else if (!data) state = 'lost'; }
}
// Do something, then show the page again. Returns false if it didn't work.
async function act(fn, args, btn) {
  if (btn) btn.disabled = true;
  try { await call(fn, args); return true; }
  catch (e) {
    toast(OOPS[e.message] || "Couldn't do that. Check your connection and try again."); if (btn?.isConnected) btn.disabled = false;
    if (/gone|friend|open/.test(e.message)) { await loadFriends(); if (location.hash !== '#/friends') location.hash = '#/friends'; else friendsPage(true); }
    return false;
  }
}

/* ---------- small parts ---------- */
const member = id => data?.members.find(m => m.id === id), name = id => member(id)?.name || 'Someone', mine = id => id === data?.me;
const them = c => mine(c.from) ? c.to : c.from, open = s => (data?.challenges || []).filter(c => c.status === s);
const asks = () => open('asked').filter(c => mine(c.turn));
export const waitingAsks = () => asks().length;
const time = s => { const m = Math.round(s / 60), h = Math.floor(m / 60); return h ? `${h}h ${m % 60}m` : `${m}m`; };
const left = s => { s = Math.max(0, s); const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60; return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : m ? `${m} min` : 'Under a minute'; };
const sizes = {};                                    // topic -> [all its questions, how many are Warm-up]
const size = t => { if (!Object.keys(sizes).length) Q.forEach(q => { const s = sizes[q.topic] ||= [0, 0]; s[0]++; if (!q.hard) s[1]++; }); return sizes[t] || [0, 0]; };
const hardMod = m => Q.some(q => q.m === m && q.hard);
// Exam level questions come after the Warm-up ones in each topic, so a level is just a range of numbers.
const range = (t, level) => { const [n, w] = size(t); return level === 'warm' && w < n ? [1, w] : level === 'hard' && w < n ? [w + 1, n] : [1, n]; };
const scopeOf = (topics, level) => topics.map(t => { const [a, b] = range(t, level); return { t, a, b }; });
const poolOf = scope => scope.reduce((s, x) => s + x.b - x.a + 1, 0);
function what(topics, level) {
  const parts = MODS.map(m => { const n = m.topics.filter(t => topics.includes(m.m + ':' + t.c)).length; return n && [m, n]; }).filter(Boolean);
  const label = LEVEL[level] && parts.some(([m]) => hardMod(m.m)) ? LEVEL[level] : '';
  if (parts.length === MODS.length && parts.every(([m, n]) => n === m.topics.length)) return 'All modules' + (label ? ` (${label} chemistry)` : '');
  return parts.map(([m, n]) => (label && hardMod(m.m) ? label + ' ' : '') + SHORT[m.m] + (n < m.topics.length ? ` (${plural(n, 'topic')})` : '')).join(', ');
}
const about = c => what(c.scope.map(x => x.t), c.level);
const daily = (n, d) => `${plural(Math.ceil(n / d), 'right answer')} a day`;

/* ---------- the page ---------- */
let turn = 0;
export async function friendsPage(refresh) {
  const [, , part, arg] = location.hash.split('/'), mineTurn = ++turn, here = location.hash;
  if (part === 'join' && arg) { try { localStorage.mpqJoin = arg.slice(0, 20); } catch { /* storage blocked */ } history.replaceState(null, '', '#/friends'); return friendsPage(refresh); }
  if (part === 'new' && data) return challengeForm(arg, refresh);
  if (whose !== (user?.id || null)) { data = null; state = 'wait'; }
  draw(); if (/wants to compete/.test($('#toast').textContent)) $('#toast').classList.remove('on');
  if (!user) return;
  if (user && navigator.onLine) await sync();        // send my own answers first, so my score is up to date
  await loadFriends(); if (mineTurn !== turn || location.hash !== here) return;
  if (part === 'new') { if (data) challengeForm(arg); else draw(); return; }
  if (!busyTyping()) draw();
}
const busyTyping = () => $('#view').contains(document.activeElement) && document.activeElement.matches('input:not([type=checkbox]):not([type=radio]),select');
export function pollFriends() {
  if (!user || document.hidden || state === 'off' || location.hash === '#/quiz') return;
  if (location.hash === '#/friends') friendsPage(true); else loadFriends();
}

function draw() {
  const v = $('#view'); let code = ''; try { code = localStorage.mpqJoin || ''; } catch { /* storage blocked */ }
  if (!user) {
    v.innerHTML = `<h1>Friends</h1><section class="card"><h2>${code ? 'You\'ve been invited to a group' : 'Compete with your friends'}</h2><p>See who's done the most questions, keep your streaks going and set each other challenges. You need a free account so your friends can see your score.</p><div class="acts"><a class="btn" href="#/signup">Create free account</a><a class="btn ghost" href="#/login">Log in</a></div></section>${streakCard()}`;
    return;
  }
  if (state === 'wait') { v.innerHTML = '<h1>Friends</h1><p class="loading">Loading…</p>'; return; }
  if (state === 'off' || state === 'lost') {
    v.innerHTML = `<h1>Friends</h1><section class="card">${state === 'off' ? '<h2>Not switched on yet</h2><p>Friends needs one last step in the site\'s database. Everything else works as normal.</p>' : '<h2>Couldn\'t load your friends</h2><p>Check your connection and try again.</p>'}<button class="btn" id="again">Try again</button></section>${streakCard()}`;
    $('#again').onclick = () => friendsPage(); return;
  }
  if (state === 'out') return drawJoin(code);
  const rows = [...data.members].sort((a, b) => b[tab] - a[tab] || b[tab + '_secs'] - a[tab + '_secs']), me = member(data.me), at = rows.indexOf(me), next = rows.slice(0, at).reverse().find(m => m[tab] > me[tab]), alone = rows.length < 2;
  const live = open('live'), sent = open('asked').filter(c => !mine(c.turn)), past = data.challenges.filter(c => c.status === 'done' || c.status === 'no'), was = $('#group')?.open;
  v.innerHTML = `<h1>Friends</h1>
    ${asks().map(ask).join('')}${live.map(liveCard).join('')}
    ${alone ? `<section class="card"><h2>Invite your friends</h2><p>Send them this code. Only people with it can join, and only your group can see your name and scores.</p>${codeBox()}</section>` : ''}
    <div class="chips two-tabs" role="group" aria-label="Which scores">${[['week', 'This week'], ['all', 'All time']].map(([k, l]) => `<label class="chip"><input type="radio" name="when" value="${k}" ${k === tab ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
    <div class="card league"><table><thead><tr><th><span class="sr">Place</span></th><th>Name</th><th>Done</th><th>Time</th><th>Streak</th></tr></thead><tbody>${rows.map(m => { const p = 1 + rows.filter(x => x[tab] > m[tab]).length;
      return `<tr ${mine(m.id) ? 'class="me"' : ''}><td>${p}</td><th scope="row">${esc(m.name)}${mine(m.id) ? '<small> (you)</small>' : ''}</th><td><b>${num(m[tab])}</b></td><td>${time(m[tab + '_secs'])}</td><td><span class="fire" title="${m.today ? 'Studied today' : 'Not yet today'}">${flame(m.today)}${m.streak}<span class="sr"> days${m.today ? ', studied today' : ''}</span></span></td></tr>`; }).join('')}</tbody></table></div>
    ${next ? `<p class="note"><b>${plural(next[tab] - me[tab] + 1, 'more question')}</b> and you pass ${esc(next.name)}${tab === 'week' ? ' this week' : ''}.</p>` : !alone && me[tab] ? `<p class="note">You're top${tab === 'week' ? ' this week' : ''}. Keep going!</p>` : ''}
    ${alone ? '' : '<div class="acts"><a class="btn" href="#/friends/new">Challenge a friend</a></div>'}
    ${sent.map(c => `<section class="card wait"><div><h2>Waiting for ${esc(name(them(c)))}</h2><p>${plural(c.target, 'question')} in ${plural(c.days, 'day')} · ${esc(about(c))}</p></div><button class="btn ghost small" data-do="cancel" data-id="${c.id}">Cancel</button></section>`).join('')}
    ${streakCard()}
    ${past.length ? `<h2>Past challenges</h2><ul class="past">${past.slice(0, 10).map(c => { const you = mine(c.from) ? c.from_score : c.to_score, other = mine(c.from) ? c.to_score : c.from_score, n = esc(name(them(c)));
      return `<li><span><b>${c.status === 'no' ? (mine(c.turn) ? `You said no to ${n}` : `${n} said no thanks`) : !c.winner ? `You drew with ${n}` : mine(c.winner) ? `You beat ${n}` : `${n} beat you`}</b><small>${plural(c.target, 'question')} in ${plural(c.days, 'day')}</small></span>${c.status === 'done' ? `<b>${num(you)}–${num(other)}</b>` : ''}</li>`; }).join('')}</ul>` : ''}
    <details class="sec" id="group" ${was ? 'open' : ''}><summary><span><b>Your group</b><small>Invite code, nickname, leave</small></span></summary><div class="in">
      ${alone ? '' : `<h3>Invite code</h3>${codeBox()}`}
      <form id="nick"><label class="field">Your nickname<input name="nick" maxlength="20" value="${esc(me.name)}" autocomplete="off" required></label><button class="btn small">Save</button></form>
      ${mine(data.owner) && !alone ? `<h3>Remove someone</h3><p>The invite code changes too, so they can't come back with the old one.</p><div class="acts">${data.members.filter(m => !mine(m.id)).map(m => `<button class="btn ghost small" data-kick="${m.id}">${esc(m.name)}</button>`).join('')}</div>` : ''}
      <button class="link" id="leave">Leave this group</button></div></details>`;
  v.querySelectorAll('[name=when]').forEach(r => r.onchange = () => { tab = r.value; draw(); $(`[name=when][value=${tab}]`).focus(); });
  v.querySelectorAll('[data-do]').forEach(b => b.onclick = async () => {
    const c = data.challenges.find(x => x.id === b.dataset.id), go = b.dataset.do; if (!c) return;
    if (go === 'play') return play(c);
    if (go === 'stop' && !confirm(`Give up? ${name(them(c))} will win.`)) return;
    if (await act('challenge_reply', { challenge: c.id, answer: go }, b)) { draw(); if (go === 'yes') { toast('Challenge on. Good luck!'); scrollTo(0, 0); } }
  });
  v.querySelectorAll('[data-code]').forEach(b => b.onclick = share);
  v.querySelectorAll('[data-kick]').forEach(b => b.onclick = async () => { if (confirm(`Remove ${b.textContent} from the group? Your group's challenges with them are deleted.`) && await act('friends_leave', { member: b.dataset.kick }, b)) draw(); });
  $('#nick').onsubmit = async e => { e.preventDefault(); if (await act('friends_rename', { nickname: e.target.nick.value }, e.submitter)) { draw(); toast('Nickname saved'); } };
  $('#leave').onclick = async e => { if (confirm('Leave this group? Your challenges are deleted. Your quiz results stay.') && await act('friends_leave', {}, e.target)) { draw(); scrollTo(0, 0); } };
}
const pretty = c => c.slice(0, 4) + '-' + c.slice(4);
const codeBox = () => `<div class="code"><b>${pretty(data.code)}</b><button class="btn small" data-code>${navigator.share ? 'Share' : 'Copy'}</button></div>`;
async function share() {
  const url = `${location.origin}${location.pathname}#/friends/join/${data.code}`, text = `Join my group on MPharm Quiz. The code is ${pretty(data.code)}`;
  if (navigator.share) { try { await navigator.share({ text, url }); } catch { /* closed the menu */ } return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('Invite copied. Paste it to your friends.'); } catch { toast(`Your code is ${pretty(data.code)}`); }
}
function streakCard() {
  const n = streak(), today = ukDay(), t = Date.parse(today + 'T12:00:00Z'), dow = (new Date(t).getUTCDay() + 6) % 7, lit = !!st.d[today];
  return `<section class="card streak"><h2>${flame(lit)}Your streak: ${plural(n, 'day')}</h2><ul class="week">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => { const on = !!st.d[new Date(t + (i - dow) * 864e5).toISOString().slice(0, 10)]; return `<li class="${on ? 'on' : ''}${i === dow ? ' now' : ''}"><span aria-hidden="true">${d[0]}</span><span class="sr">${d}${on ? ', studied' : ''}</span></li>`; }).join('')}</ul><p>${lit ? "You've studied today. See you tomorrow!" : `Do one question today to ${n ? 'keep it going' : 'start a streak'}.`}</p></section>`;
}
function drawJoin(code) {
  $('#view').innerHTML = `<h1>Friends</h1><form class="card" id="join"><h2>${code ? 'Join your friends' : 'Compete with your friends'}</h2><p>Your group sees your nickname, how much you've done, your time and your streak. Nobody sees your email.</p>
      <label class="field">Your nickname<input name="nick" maxlength="20" autocomplete="nickname" required></label>
      <label class="field">Friend's code<input name="code" maxlength="12" value="${esc(code)}" placeholder="Leave empty to start a new group" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
      <button class="btn" id="joinb"></button></form>${streakCard()}`;
  const f = $('#join'), label = () => $('#joinb').textContent = f.code.value.trim() ? 'Join group' : 'Start a group'; f.code.oninput = label; label();
  f.onsubmit = async e => {
    e.preventDefault(); if (await act('friends_join', { nickname: f.nick.value, join_code: f.code.value.trim() || null }, $('#joinb'))) { try { localStorage.removeItem('mpqJoin'); } catch { /* storage blocked */ } draw(); scrollTo(0, 0); }
  };
}

/* ---------- challenge cards ---------- */
const ask = c => `<section class="card asked"><small>New challenge</small><h2>${esc(name(them(c)))} wants to compete with you</h2><div class="big"><p><b>${num(c.target)}</b>${c.target === 1 ? 'question' : 'questions'}</p><p><b>${c.days}</b>${c.days === 1 ? 'day' : 'days'}</p></div>
  <p>${esc(about(c))}. That's ${daily(c.target, c.days)}. The clock starts when you accept.</p><button class="btn light" data-do="yes" data-id="${c.id}">Accept</button><a class="btn glass" href="#/friends/new/${c.id}">Change it</a><button class="btn glass" data-do="no" data-id="${c.id}">No thanks</button></section>`;
function liveCard(c) {
  const you = mine(c.from) ? c.from_score : c.to_score, other = mine(c.from) ? c.to_score : c.from_score, n = esc(name(them(c)));
  const lane = (who, s, me) => `<div class="lane ${me ? 'me' : ''}"><p><b>${who}</b><span>${num(s)} of ${num(c.target)}</span></p><div class="cap big" role="progressbar" aria-valuemin="0" aria-valuemax="${c.target}" aria-valuenow="${s}" aria-label="${who}"><i style="width:${s ? Math.max(4, 100 * s / c.target) : 0}%"></i></div></div>`;
  return `<section class="card live"><div class="left-time"><h2>You and ${n}</h2><p class="tl">${left(c.left)}</p><p>left · first to ${plural(c.target, 'right answer')} wins</p></div>${lane('You', you, 1)}${lane(n, other)}
    <p class="note">${you > other ? `You're <b>${num(you - other)} ahead</b>.` : you < other ? `${n} is <b>${num(other - you)} ahead</b>.` : "It's level."} ${num(c.target - you)} more to win.</p><p class="scope">${esc(about(c))}. Each question counts once.</p>
    <div class="acts"><button class="btn" data-do="play" data-id="${c.id}">Do some questions</button><button class="link" data-do="stop" data-id="${c.id}">Give up</button></div></section>`;
}
// Questions that count and that I haven't got right since it started.
function play(c) {
  const s = Object.fromEntries(c.scope.map(x => [x.t, x])), since = Date.parse(c.started);
  const ids = Q.filter(q => { const x = s[q.topic], n = +q.id.split(':')[2], h = st.a[q.id]; return x && n >= x.a && n <= x.b && !(h && h[0] && h[1] >= since); }).map(q => q.id);
  if (ids.length) startRun(ids, 'practice', 20); else toast('You\'ve got every one of these right already.');
}

/* ---------- setting a challenge ---------- */
function challengeForm(arg, refresh) {
  if (refresh && $('#chal')) return;
  const change = asks().find(c => c.id === arg), others = data.members.filter(m => !mine(m.id)), busy = new Set(data.challenges.filter(c => c.status === 'asked' || c.status === 'live').map(them));
  const free = change ? others.filter(m => m.id === them(change)) : others.filter(m => !busy.has(m.id));
  if (!free.length) {
    $('#view').innerHTML = `<a class="back" href="#/friends">Friends</a><h1>New challenge</h1><section class="card"><p>${others.length ? 'You already have a challenge with everyone in your group. Finish one first.' : 'Nobody else is in your group yet. Share your code first.'}</p><a class="btn" href="#/friends">Back to Friends</a></section>`; return;
  }
  const f = form = change ? { to: free[0].id, target: change.target, days: change.days, topics: new Set(change.scope.map(x => x.t)), level: change.level }
    : { target: 50, days: 3, level: 'all', topics: new Set(Object.keys(MODS.reduce((o, m) => { m.topics.forEach(t => o[m.m + ':' + t.c] = 1); return o; }, {}))), ...form, to: free.some(m => m.id === form?.to) ? form.to : free.length === 1 ? free[0].id : null };
  const slider = (k, label, lo, hi) => `<div class="slide"><div><label for="${k}n">${label}</label><span class="step"><button type="button" data-step="-1" data-for="${k}" aria-label="Fewer ${label.toLowerCase()}">−</button><input id="${k}n" type="text" inputmode="numeric" maxlength="4" autocomplete="off"><button type="button" data-step="1" data-for="${k}" aria-label="More ${label.toLowerCase()}">+</button></span></div><input type="range" id="${k}" min="${lo}" max="${hi}" step="1" aria-label="${label}"><p><span id="${k}lo">${lo}</span><span id="${k}hi">${hi}</span></p></div>`;
  $('#view').innerHTML = `<a class="back" href="#/friends">Friends</a><h1>${change ? 'Change the challenge' : 'New challenge'}</h1><form id="chal">
    <fieldset><legend>Who with?</legend><div class="chips">${free.map(m => `<label class="chip"><input type="radio" name="to" value="${m.id}" ${m.id === f.to ? 'checked' : ''}><span>${esc(m.name)}</span></label>`).join('')}</div></fieldset>
    <div class="card sliders">${slider('target', 'Questions', 10, MOST)}${slider('days', 'Days', 1, LONGEST)}</div>
    <h2>Modules and topics</h2><div class="row"><button type="button" class="link" data-all="1">Select all</button><button type="button" class="link" data-all="">Clear</button></div>
    ${MODS.map(m => `<details class="sec"><summary><input type="checkbox" data-mod="${m.m}" aria-label="All of ${esc(m.name)}"><span><b>${esc(m.name)}</b><small data-n="${m.m}"></small></span></summary><ul>${m.topics.map(t => `<li><label><input type="checkbox" data-t="${m.m}:${t.c}"><span>${t.n}. ${esc(t.t)}</span></label></li>`).join('')}</ul></details>`).join('')}
    <fieldset id="lev"><legend>Chemistry level</legend><div class="chips">${[['all', 'Both'], ['warm', 'Warm-up'], ['hard', 'Exam level']].map(([v, l]) => `<label class="chip"><input type="radio" name="level" value="${v}" ${v === f.level ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
    <p class="note" id="sum" aria-live="polite"></p><button class="btn wide" id="send"></button></form>`;
  const el = $('#chal'), boxes = [...el.querySelectorAll('[data-t]')], lim = { target: [10, MOST], days: [1, LONGEST] };
  const fit = (k, v) => Math.min(lim[k][1], Math.max(lim[k][0], Math.round(v) || lim[k][0]));
  const show = k => { const r = $('#' + k), [lo, hi] = lim[k], v = fit(k, f[k]); f[k] = v; r.min = lo; r.max = hi; r.value = v; r.style.setProperty('--at', hi > lo ? (v - lo) / (hi - lo) : 1); $(`#${k}n`).value = v; $(`#${k}lo`).textContent = num(lo); $(`#${k}hi`).textContent = num(hi); };
  const update = () => {
    boxes.forEach(b => b.checked = f.topics.has(b.dataset.t));
    MODS.forEach(m => { const n = m.topics.filter(t => f.topics.has(m.m + ':' + t.c)).length, b = el.querySelector(`[data-mod="${m.m}"]`); b.checked = n === m.topics.length; b.indeterminate = n > 0 && n < m.topics.length; el.querySelector(`[data-n="${m.m}"]`).textContent = n === m.topics.length ? `All ${n} topics` : n ? `${n} of ${m.topics.length} topics` : 'Not included'; });
    $('#lev').hidden = ![...f.topics].some(t => hardMod(t.split(':')[0]));
    const pool = poolOf(scopeOf([...f.topics], f.level)), top = Math.min(MOST, pool); lim.target = top ? [Math.min(10, top), top] : [10, MOST];
    if (top) show('target'); show('days');
    const per = Math.ceil(f.target / f.days);
    $('#sum').innerHTML = !pool ? 'Pick at least one topic.' : `First to <b>${plural(f.target, 'right answer')}</b> in <b>${plural(f.days, 'day')}</b> wins. That's about ${num(per)} a day${per > 100 ? ', which is a tough one' : ''}. ${num(pool)} questions count.`;
    $('#send').disabled = !pool || !f.to; $('#send').textContent = f.to ? `${change ? 'Send it back to' : 'Send to'} ${name(f.to)}` : 'Pick a friend first';
  };
  // Dragging moves in tens, because a thumb can't land on an exact number. The buttons and typing go one at a time.
  el.querySelectorAll('[type=range]').forEach(r => { let key = false; r.onkeydown = () => { key = true; }; r.onpointerdown = () => { key = false; }; r.oninput = () => { const k = r.id, v = +r.value; f[k] = k === 'target' && !key && v < lim.target[1] - 4 && lim.target[1] > 60 ? Math.max(lim.target[0], Math.round(v / 10) * 10) : v; update(); }; });
  el.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { f[b.dataset.for] = fit(b.dataset.for, f[b.dataset.for] + +b.dataset.step); update(); });
  for (const k of ['target', 'days']) { const i = $(`#${k}n`); i.onfocus = () => i.select(); i.onchange = () => { f[k] = fit(k, +i.value.replace(/\D/g, '')); update(); }; i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); i.blur(); } }; }
  el.onchange = e => {
    const d = e.target.dataset; if (d.t) f.topics[e.target.checked ? 'add' : 'delete'](d.t);
    else if (d.mod) MODS.find(m => m.m === d.mod).topics.forEach(t => f.topics[e.target.checked ? 'add' : 'delete'](d.mod + ':' + t.c));
    else if (e.target.name === 'to') f.to = e.target.value; else if (e.target.name === 'level') f.level = e.target.value; else return;
    update();
  };
  el.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { f.topics = new Set(b.dataset.all ? boxes.map(x => x.dataset.t) : []); update(); });
  el.onsubmit = async e => {
    e.preventDefault(); const who = name(f.to);
    const topics = boxes.map(b => b.dataset.t).filter(t => f.topics.has(t)), level = $('#lev').hidden ? 'all' : f.level;
    if (await act('challenge_send', { friend: f.to, target: f.target, days: f.days, scope: scopeOf(topics, level), level, change: change?.id || null }, $('#send'))) { form = null; location.hash = '#/friends'; toast(`Sent to ${who}. It starts when they accept.`); }
  };
  update();
}
