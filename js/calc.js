// The scientific calculator beside a question.
import { $ } from './ui.js';
import { work, show } from './sums.js';

// [label, key, label with Shift, key with Shift, spoken name, spoken name with Shift]
const TOP = [['Shift', '#shift'], ['DEG', '#deg'], ['(', '('], [')', ')'], ['⌫', '#del', , , 'Delete'],
  ['sin', 'sin(', 'sin⁻¹', 'sin⁻¹('], ['cos', 'cos(', 'cos⁻¹', 'cos⁻¹('], ['tan', 'tan(', 'tan⁻¹', 'tan⁻¹('], ['log', 'log(', '10<sup>x</sup>', '10^', , '10 to the power'], ['ln', 'ln(', 'e<sup>x</sup>', 'e^', , 'e to the power'],
  ['x²', '²', 'x³', '³', 'Squared', 'Cubed'], ['x<sup>y</sup>', '^', '<sup>y</sup>√x', 'ʸ√', 'To the power', 'Root'], ['√', '√(', '∛', '∛(', 'Square root', 'Cube root'], ['x⁻¹', '⁻¹', 'n!', '!', 'One over', 'Factorial'], ['×10<sup>x</sup>', 'E', , , 'Times 10 to the power']];
const PAD = [['7'], ['8'], ['9'], ['π', 'π', 'e', 'e', 'Pi', 'e'], ['AC', '#ac', , , 'Clear all'], ['4'], ['5'], ['6'], ['×', '×', , , 'Times'], ['÷', '÷', , , 'Divide'],
  ['1'], ['2'], ['3'], ['+', '+', , , 'Plus'], ['−', '−', , , 'Minus'], ['0'], ['.', '.', , , 'Point'], ['%', '%', , , 'Per cent'], ['Ans', 'Ans', , , 'Last answer'], ['=', '=', , , 'Equals']];
let keys = [], at = null, ans = 0, deg = true, shift = false, note = '';   // at = the answer on show; kept while moving between questions

const cls = ([l, k]) => k === '=' ? 'eq' : k === '#ac' || k === '#del' ? 'del' : /^[\d.]$/.test(l) ? 'n' : /^[+−×÷]$/.test(l) ? 'op' : 'fn';
const pad = (list, name) => `<div class="${name}">${list.map((b, i) => `<button type="button" class="${cls(b)}" data-c="${name}${i}"></button>`).join('')}</div>`;

export function mountCalc(el, onClose) {
  el.innerHTML = `<div class="read"><div class="sum" aria-hidden="true"></div><output aria-live="polite"></output><button type="button" class="word" id="cfold"></button><button type="button" class="word" id="cshut">Close</button></div><div class="keys">${pad(TOP, 'top')}${pad(PAD, 'pad')}</div>`;
  el.tabIndex = -1; $('#cshut').onclick = onClose; $('#cfold').onclick = () => foldCalc(!el.classList.contains('folded')); foldCalc(false);
  el.onclick = e => { const b = e.target.closest('[data-c]'); if (b) { const k = find(b); press(shift && k[3] || k[1] || k[0]); } el.focus({ preventScroll: true }); };
  // Typing goes to the calculator while it's in use, so 1 to 5 don't answer the question.
  el.onkeydown = e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; e.stopPropagation();
    if (e.key === 'Escape') return onClose();
    if (e.key === 'Tab' || (e.target.closest('button') && (e.key === 'Enter' || e.key === ' '))) return;
    const k = { '*': '×', x: '×', '/': '÷', '-': '−', Enter: '=', Backspace: '#del', Delete: '#ac', ',': '.' }[e.key] || (/^[\d.+()^!%=]$/.test(e.key) ? e.key : null);
    if (k) { e.preventDefault(); press(k); }
  };
  draw();
}
// On a phone with the paper open, the keys fold away to leave room to write.
export function foldCalc(on) { const el = $('#calc'), b = $('#cfold'); el.classList.toggle('folded', on); b.textContent = on ? 'Keys' : 'Hide'; b.setAttribute('aria-label', on ? 'Show the calculator keys' : 'Hide the calculator keys'); }
const find = b => { const [, n, i] = b.dataset.c.match(/^(\D+)(\d+)$/); return (n === 'top' ? TOP : PAD)[i]; };

function press(k) {
  if (k === '#shift') { shift = !shift; return draw(); }
  shift = false; note = '';
  if (k === '#deg') { deg = !deg; if (at !== null) equals(); }
  else if (k === '#ac') { keys = []; at = null; }
  else if (k === '#del') { if (at !== null) at = null; else keys.pop(); }
  else if (k === '=') equals();
  else if (keys.length < 80) {
    if (at !== null) { keys = /^([+−×÷^²³!%E]|⁻¹|ʸ√)$/.test(k) ? ['Ans'] : []; at = null; }   // carry on from the answer, or start a new sum
    if (k === 'E' && !/^[\d.]$/.test(keys.at(-1) || '')) { if (keys.length && !/^([+−×÷^(]|.*\()$/.test(keys.at(-1))) keys.push('×'); keys.push('1', '0', '^'); }
    else if (k === '10^') { if (/^[\d.]$/.test(keys.at(-1) || '')) keys.push('×'); keys.push('1', '0', '^'); }
    else if (k === 'e^') keys.push('e', '^');
    else keys.push(k);
  }
  draw();
}
let used = 0;                                        // the Ans that the sum on show was worked out with
function equals() {
  if (!keys.length) return;
  try { if (at === null) used = ans; at = work(keys, { deg, ans: used }); ans = at; } catch (e) { at = null; note = e.message; }
}
// Powers of ten are written small and raised, as on paper.
function sumText() {
  let h = '', up = false;
  for (const [i, k] of keys.entries()) {
    if (up && !(/^\d$/.test(k) || (/^[+−]$/.test(k) && keys[i - 1] === 'E'))) { h += '</sup>'; up = false; }
    if (k === 'E') { h += '×10<sup>'; up = true; } else h += k === '^' ? '^' : /^[+−×÷]$/.test(k) ? `<i>${k}</i>` : k;
  }
  return h + (up ? '</sup>' : '');
}
function draw() {
  const el = $('#calc'); if (!el?.firstChild) return;
  const s = el.querySelector('.sum'), [n, p] = at === null ? ['', ''] : show(at);
  s.innerHTML = sumText() || '0'; s.classList.toggle('done', at !== null); s.scrollLeft = s.scrollWidth;
  el.querySelector('output').innerHTML = note ? `<em>${note}</em>` : at === null ? '' : `= ${n}${p ? `×10<sup>${p}</sup>` : ''}`;
  el.querySelectorAll('[data-c]').forEach(b => {
    const k = find(b), alt = shift && k[2]; b.innerHTML = k[1] === '#deg' ? (deg ? 'DEG' : 'RAD') : alt ? k[2] : k[0];
    const say = alt ? k[5] : k[4]; if (k[1] === '#deg') b.setAttribute('aria-label', deg ? 'Degrees. Switch to radians' : 'Radians. Switch to degrees'); else if (say) b.setAttribute('aria-label', say); else b.removeAttribute('aria-label');
    if (k[1] === '#shift') b.setAttribute('aria-pressed', shift); b.classList.toggle('alt', !!alt);
  });
}
