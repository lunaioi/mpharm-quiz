// The explanation under an answer: the idea, why your choice was wrong, a tip, the other options and the key words.
import { esc, md } from './ui.js';
import { keyWords } from './words.js';

const L = 'ABCDE';
// A drawing goes under the question, unless it would give the answer away. Those wait for the explanation.
export const picture = (q, after) => q.pic && !!q.after === after
  ? `<figure class="pic"><img src="pics/${esc(q.pic[0])}" width="${q.pic[1]}" height="${q.pic[2]}" alt="${esc(q.pic[3])}">${after ? `<figcaption aria-hidden="true">${esc(q.pic[3]).replace(/([A-Z)])(\d)/g, '$1<sub>$2</sub>')}</figcaption>` : ''}</figure>` : '';
export const hardTag = q => q.hard ? '<span class="hard">Exam level</span>' : '';

export function explain(q, pick = null) {
  const source = q.ref ? `<small class="src">Source: ${esc(q.ref)}</small>` : '';
  if (!q.no) return `<p>${md(q.why)}</p>${source}`;
  const wrong = pick !== null && pick !== q.ok, rest = q.no.map((r, k) => [r, k]).filter(([r, k]) => r && !(wrong && k === pick));
  const words = keyWords([q.stem, q.why, q.opts[q.ok], ...q.opts, ...q.no]);
  return `<p>${md(q.why)}</p>
    ${wrong ? `<p class="mine"><b>Why not ${L[pick]}?</b> ${md(q.no[pick])}</p>` : ''}
    ${picture(q, true)}
    ${q.tip ? `<p class="tip"><b>Remember</b> ${md(q.tip)}</p>` : ''}
    <details class="more"><summary>${wrong ? 'Why not the others?' : 'Why the others are wrong'}</summary><ul>${rest.map(([r, k]) => `<li><b>${L[k]}</b><span><i>${md(q.opts[k])}</i>${md(r)}</span></li>`).join('')}</ul></details>
    ${words.length ? `<div class="words"><p>Key words <small>Tap one for its meaning</small></p><div>${words.map(([w, m]) => `<button type="button" class="kw" aria-expanded="false" data-mean="${esc(m)}">${esc(w)}</button>`).join('')}</div><p class="mean" aria-live="polite" hidden></p></div>` : ''}
    ${source}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('.kw'); if (!b) return;
  const box = b.closest('.words'), out = box.querySelector('.mean'), on = b.getAttribute('aria-expanded') !== 'true';
  box.querySelectorAll('.kw').forEach(x => x.setAttribute('aria-expanded', x === b && on));
  out.hidden = !on; out.innerHTML = on ? `<b>${esc(b.textContent)}</b> ${esc(b.dataset.mean)}` : '';
});
