// The sums behind the calculator. No eval: it reads the keys pressed one by one, the way a school scientific calculator does.
// Keys: digits . + − × ÷ ^ ʸ√ E(×10 to the power) ( ) π e Ans ² ³ ⁻¹ ! %  and functions such as "sin(".
const isDigit = k => /^[\d.]$/.test(k);
const FN = { 'sin(': Math.sin, 'cos(': Math.cos, 'tan(': Math.tan, 'sin⁻¹(': Math.asin, 'cos⁻¹(': Math.acos, 'tan⁻¹(': Math.atan, 'log(': Math.log10, 'ln(': Math.log, '√(': Math.sqrt, '∛(': Math.cbrt };
const bad = m => { throw Error(m); };
const tidy = x => Math.abs(x) < 1e-15 ? 0 : +x.toPrecision(14);
function power(a, b) {
  if (a === 0 && b <= 0) bad(b ? "Can't divide by 0" : "Can't work that out");
  return a ** b;
}
const root = (n, x) => n === 0 ? bad("Can't work that out") : x < 0 && Math.abs(n % 2) === 1 ? -power(-x, 1 / n) : power(x, 1 / n);

export function work(keys, { deg = true, ans = 0 } = {}) {
  let i = 0; const next = () => keys[i], take = k => next() === k && (i++, true);
  const starts = k => k !== undefined && (isDigit(k) || k === '(' || k in FN || ['π', 'e', 'Ans'].includes(k));
  const sum = () => { let v = product(); for (;;) if (take('+')) v += product(); else if (take('−')) v -= product(); else return v; };
  const product = () => { let v = signed(); for (;;) if (take('×')) v *= signed(); else if (take('÷')) { const d = signed(); if (d === 0) bad("Can't divide by 0"); v /= d; } else return v; };
  const signed = () => take('−') ? -signed() : take('+') ? signed() : side();
  // 2π and 3(4+1) multiply without a × key, and go before ÷, so 1÷2π is 1÷(2π).
  const side = () => { let v = powers(); while (starts(next())) v *= powers(); return v; };
  const powers = () => { const v = after(); if (take('^')) return power(v, index()); if (take('ʸ√')) return root(v, index()); return v; };
  const index = () => take('−') ? -index() : powers();
  function after() {
    let v = atom();
    for (;;) {
      if (take('²')) v = v ** 2; else if (take('³')) v = v ** 3; else if (take('%')) v /= 100;
      else if (take('⁻¹')) { if (v === 0) bad("Can't divide by 0"); v = 1 / v; }
      else if (take('!')) { if (v < 0 || v % 1 || v > 170) bad("Can't work that out"); let f = 1; for (let k = 2; k <= v; k++) f *= k; v = f; }
      else return v;
    }
  }
  function atom() {
    const k = next();
    if (isDigit(k ?? '')) {
      let t = ''; while (i < keys.length && isDigit(keys[i])) t += keys[i++];
      if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) bad('Check the numbers');
      if (take('E')) { let p = take('−') ? '-' : (take('+'), ''), d = ''; while (/^\d$/.test(next() ?? '')) d += keys[i++]; if (!d) bad('Finish the power of 10'); t += 'e' + p + d; }
      return +t;
    }
    i++;
    if (k === 'π') return Math.PI; if (k === 'e') return Math.E; if (k === 'Ans') return ans;
    if (k === '(') { const v = sum(); take(')'); return v; }
    if (k in FN) {
      let x = sum(); take(')');
      if (/^(sin|cos|tan)\($/.test(k)) {
        if (deg) x = x % 360 * Math.PI / 180;
        if (k === 'tan(' && Math.abs(Math.cos(x)) < 1e-14) bad("Can't work that out");
        return tidy(FN[k](x));
      }
      const v = FN[k](x); if (!Number.isFinite(v)) bad("Can't work that out");
      return tidy(deg && /⁻¹\($/.test(k) ? v * 180 / Math.PI : v);
    }
    bad('Check your sum');
  }
  if (!keys.length) return 0;
  const v = sum(); if (i < keys.length) bad('Check your sum');
  if (!Number.isFinite(v)) bad(Number.isNaN(v) ? "Can't work that out" : 'Too big to show');
  return v;
}
// 10 figures, switching to ×10 to the power for very big or small answers. Returns [number, power or ''].
export function show(v) {
  const r = +v.toPrecision(10), a = Math.abs(r); if (!r) return ['0', ''];
  if (a >= 1e10 || a < 1e-4) { const [m, p] = r.toExponential().split('e'); return [m.replace('-', '−'), String(+p).replace('-', '−')]; }
  let t = String(r); if (t.includes('e')) t = r.toFixed(14).replace(/0+$/, ''); return [t.replace('-', '−'), ''];
}
