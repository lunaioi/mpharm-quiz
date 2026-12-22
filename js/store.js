// Questions, the person's results, and saving them.
// Every answer goes into localStorage first, then to Supabase if logged in,
// so nothing is lost when the signal drops. Guests stay on localStorage only.
export const configured = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
export const sb = configured && window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

/* ---------- questions ---------- */
export let Q = [];
export const byId = new Map();
export const TOPIC = {};
MODS.forEach(m => m.topics.forEach(t => TOPIC[m.m + ':' + t.c] = { ...t, m: m.m, mod: m.name }));
let loading;
export function loadQuestions() {
  return loading ||= fetch('questions.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(rows => {
    const n = {};
    Q = rows.map(r => {
      const topic = r[0] + ':' + r[1]; n[topic] = (n[topic] || 0) + 1;
      const q = { id: topic + ':' + n[topic], m: r[0], topic, stem: r[2], opts: r[3], ok: r[4], why: r[5], ref: r[6] };
      byId.set(q.id, q); return q;
    });
  }).catch(e => { loading = null; throw e; });
}

/* ---------- state ---------- */
// a: latest answers {id: [right 1/0, time, choice]}   f: flags   d: {day: answers given}
// out / fout: answers and flags still to be sent      run / last: quiz in progress / last results
const blank = () => ({ a: {}, f: {}, d: {}, out: {}, fout: {}, run: null, last: null, pick: {} });
export let user = null, profile = null;
export let st = blank();
const KEY = () => 'mpq:' + (user ? 'u:' + user.id : 'guest');
const read = k => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return blank(); } };
export function save() { try { localStorage.setItem(KEY(), JSON.stringify(st)); } catch { /* storage full or blocked */ } }
st = read(KEY());

let listeners = [];
export const onChange = f => listeners.push(f);
const emit = () => listeners.forEach(f => f());
// Another tab changed the results: pick them up, unless a quiz is open in this one.
addEventListener('storage', e => { if (e.key === KEY() && !location.hash.startsWith('#/quiz')) { st = read(KEY()); emit(); } });

const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' });
export const ukDay = (t = Date.now()) => dayFmt.format(t);
export function streak() {
  let t = Date.parse(ukDay() + 'T12:00:00Z'), n = 0; const k = x => new Date(x).toISOString().slice(0, 10);
  if (!st.d[k(t)]) t -= 864e5;                       // today still counts as "not yet"
  while (st.d[k(t)]) { n++; t -= 864e5; }
  return n;
}
const uuid = () => crypto.randomUUID();

// slot = the attempt's own id, so changing an answer in Exam mode updates it rather than adding another.
export function recordAnswer(q, choice, mode, slot) {
  const id = slot || uuid(), now = Date.now(), right = choice === q.ok;
  st.a[q.id] = [right ? 1 : 0, now, choice];
  if (!slot) st.d[ukDay(now)] = (st.d[ukDay(now)] || 0) + 1;
  st.out[id] = { id, question_id: q.id, choice, correct: right, mode, answered_at: new Date(now).toISOString() };
  save(); queueSync(); return id;
}
export function toggleFlag(id) {
  if (st.f[id]) delete st.f[id]; else st.f[id] = 1;
  st.fout[id] = st.f[id] ? 1 : 0; save(); queueSync();
}
export const waiting = () => user ? Object.keys(st.out).length + Object.keys(st.fout).length : 0;

/* ---------- sync ---------- */
let chain = Promise.resolve(), timer;
function queueSync() { if (user) { clearTimeout(timer); timer = setTimeout(() => sync(), 700); } }
export function sync(pull) { return chain = chain.then(() => work(pull)).catch(e => { console.warn('Not synced yet:', e.message || e); return false; }); }
const must = ({ data, error }) => { if (error) throw error; return data; };

async function work(pull) {
  if (!user || !sb) return false;
  const me = user.id, mine = () => user && user.id === me;
  const rows = Object.values(st.out);
  for (let i = 0; i < rows.length; i += 400) {
    const part = rows.slice(i, i + 400);
    must(await sb.from('attempts').upsert(part.map(r => ({ ...r, user_id: me })), { onConflict: 'id' }));
    if (!mine()) return false;
    part.forEach(r => { if (st.out[r.id] === r) delete st.out[r.id]; });
    save();
  }
  const flags = Object.entries(st.fout), on = flags.filter(f => f[1]), off = flags.filter(f => !f[1]);
  if (on.length) must(await sb.from('flags').upsert(on.map(f => ({ user_id: me, question_id: f[0] })), { onConflict: 'user_id,question_id' }));
  for (let i = 0; i < off.length; i += 100) must(await sb.from('flags').delete().in('question_id', off.slice(i, i + 100).map(f => f[0])));
  if (!mine()) return false;
  flags.forEach(([k, v]) => { if (st.fout[k] === v) delete st.fout[k]; });
  save();
  if (!pull) return true;

  const all = async (table, cols, order) => {
    const got = [];
    for (let i = 0; ; i += 1000) {
      const part = must(await sb.from(table).select(cols).order(order).range(i, i + 999));
      got.push(...part); if (part.length < 1000) return got;
    }
  };
  const [ans, fl, days, prof] = await Promise.all([
    all('answers', 'question_id,choice,correct,answered_at', 'question_id'), all('flags', 'question_id', 'question_id'),
    all('study_days', 'day,answered', 'day'), sb.from('profiles').select('reminder_on,reminder_slot').maybeSingle().then(must)]);
  if (!mine()) return false;
  profile = prof;
  st.a = Object.fromEntries(ans.map(r => [r.question_id, [r.correct ? 1 : 0, Date.parse(r.answered_at), r.choice]]));
  st.f = Object.fromEntries(fl.map(r => [r.question_id, 1]));
  st.d = Object.fromEntries(days.map(r => [r.day, r.answered]));
  for (const r of Object.values(st.out)) {           // answered while this was loading
    const t = Date.parse(r.answered_at); st.a[r.question_id] = [r.correct ? 1 : 0, t, r.choice]; st.d[ukDay(t)] = (st.d[ukDay(t)] || 0) + 1;
  }
  for (const [k, v] of Object.entries(st.fout)) if (v) st.f[k] = 1; else delete st.f[k];
  save(); emit(); return true;
}
addEventListener('online', () => sync());
document.addEventListener('visibilitychange', () => { if (document.hidden && user && waiting()) sync(); });

/* ---------- accounts ---------- */
export let recovering = /type=recovery/.test(location.hash);
export const doneRecovering = () => recovering = false;

let moved = 0;
function setUser(u) {
  if ((u && u.id) === (user && user.id)) { user = u; return; }
  save();
  const guest = !user && u ? st : null;
  user = u; profile = null; st = read(KEY());
  if (guest) {                                        // move this device's guest results into the account
    const n = Object.keys(guest.out).length;
    Object.assign(st.out, guest.out); Object.assign(st.f, guest.f); for (const k in guest.f) st.fout[k] = 1;
    for (const [k, v] of Object.entries(guest.a)) if (!st.a[k] || st.a[k][1] < v[1]) st.a[k] = v;
    for (const [k, v] of Object.entries(guest.d)) st.d[k] = (st.d[k] || 0) + v;
    st.run = guest.run || st.run; st.last = guest.last || st.last;
    localStorage.removeItem('mpq:guest'); save();
    moved = n;
  }
  emit(); if (user) sync(true);
}
export const takeMoved = () => { const n = moved; moved = 0; return n; };

export async function initAuth(onRecovery) {
  if (!sb) return;
  sb.auth.onAuthStateChange((ev, session) => setTimeout(() => {   // never call Supabase inside this callback
    setUser(session ? session.user : null);
    if (ev === 'PASSWORD_RECOVERY') { recovering = true; onRecovery(); }
  }));
  const s = await Promise.race([sb.auth.getSession(), new Promise(r => setTimeout(r, 4000))]);
  if (s && s.data.session) setUser(s.data.session.user);
}
export async function logOut() {
  await sync();
  const key = KEY(), clean = !waiting();
  must(await sb.auth.signOut({ scope: 'local' }));
  setUser(null);
  if (clean) localStorage.removeItem(key);            // unsent answers stay for the next log in
}
export async function saveReminder(on, slot) {
  must(await sb.from('profiles').update({ reminder_on: on, reminder_slot: slot }).eq('user_id', user.id));
  profile = { reminder_on: on, reminder_slot: slot };
}
export async function resetProgress() {
  clearTimeout(timer);
  if (user) { await sync(); must(await sb.rpc('reset_progress')); }
  st = blank(); save(); emit();
}

/* ---------- live counter ---------- */
const device = (() => { try { return localStorage.mpqDevice ||= uuid(); } catch { return uuid(); } })();
export async function siteStats() { return sb ? must(await sb.rpc('site_stats')) : null; }
export async function studyPing() { return sb ? must(await sb.rpc('study_ping', { device })) : null; }
