// Small helpers shared by every page.
export const $ = s => document.querySelector(s);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Question text allows only **bold** and ^superscript. Everything else is escaped.
export const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\^(-?\w+)/g, '<sup>$1</sup>');
export const num = n => n.toLocaleString('en-GB');
export const plural = (n, one, many = one + 's') => `${num(n)} ${n === 1 ? one : many}`;

const ICONS = {
  lock: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>',
  tick: '<path d="M5 13l4 4 10-10"/>', cross: '<path d="M7 7l10 10M17 7L7 17"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 7.5h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', rubber: '<path d="M9 20l-5-5L14 5l6 6-9 9zM9 10l6 6M9 20h11"/>', undo: '<path d="M9 6L4 11l5 5M4 11h10a4.5 4.5 0 0 1 0 9h-2"/>',
  flag: '<path d="M6 21V4h11l-2 4 2 4H6"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
};
export const icon = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

// The streak flame: red once you've studied today, grey until then.
let flames = 0;
export const flame = lit => { const g = 'fl' + ++flames; return `<svg class="flame" viewBox="0 0 24 28" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lit ? '#ff6a3d' : '#a9b4c8'}"/><stop offset="1" stop-color="${lit ? '#d81f26' : '#8793ab'}"/></linearGradient></defs><path d="M13 1c1 5-6 8-8 13-2.200 5.500 1 13 7.500 13S22 21.500 21 16c-.6-3.200-2.500-5-3-8-1.500 1-2.300 2.400-2.500 4C15 8 15.500 4 13 1z" fill="url(#${g})"/><path d="M12.500 25c-3 0-4.500-2.300-4-4.800.4-2 2.500-3.200 3-5.700 2.500 1.700 5 4 4.700 6.800-.2 2.200-1.600 3.700-3.700 3.700z" fill="${lit ? '#ffc65c' : '#dbe2ec'}"/></svg>`; };

// A percentage that never rounds real progress down to nothing, or unfinished up to 100.
export function pct(a, b) {
  if (!b || !a) return 0;
  return a === b ? 100 : Math.min(99, Math.max(1, Math.round(100 * a / b)));
}
// Capsule-shaped progress bar.
export const bar = (p, label, big) =>
  `<div class="cap${big ? ' big' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" aria-label="${esc(label)}"><i style="width:${p}%"></i></div>`;

export function clock(ms) {
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = n => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`;
}
export function duration(ms) {
  const s = Math.max(1, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return [h && `${h} h`, m && `${m} min`, !h && s % 60 && `${s % 60} sec`].filter(Boolean).join(' ');
}

let toastTimer;
export function toast(t) {
  const el = $('#toast'); el.textContent = t; el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 4000);
}

// A short burst of falling capsules.
export function celebrate() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
  c.className = 'confetti'; c.width = W * d; c.height = H * d; x.scale(d, d); document.body.append(c);
  addEventListener('hashchange', () => c.remove(), { once: true });
  const cols = [['#14264d', '#a9d4f5'], ['#7db9e8', '#fffdf7'], ['#fffdf7', '#14264d'], ['#f2c14e', '#fffdf7']];
  const bits = Array.from({ length: 70 }, () => ({ x: W / 2 + (Math.random() - .5) * 80, y: H * .3, vx: (Math.random() - .5) * 13, vy: -Math.random() * 11 - 3, r: Math.random() * 6, vr: (Math.random() - .5) * .3, s: 5 + Math.random() * 4, c: cols[Math.random() * cols.length | 0] }));
  const t0 = performance.now(); let last = t0;
  (function f(t) {
    const k = Math.min(3, Math.max(0, (t - last) / 16.7)); last = t; x.clearRect(0, 0, W, H);
    x.globalAlpha = Math.max(0, Math.min(1, (2400 - (t - t0)) / 600));
    for (const b of bits) {
      b.vy += .32 * k; b.vx *= .99; b.x += b.vx * k; b.y += b.vy * k; b.r += b.vr * k;
      x.save(); x.translate(b.x, b.y); x.rotate(b.r);
      x.fillStyle = b.c[0]; x.beginPath(); x.arc(-b.s, 0, b.s * .75, Math.PI / 2, -Math.PI / 2); x.lineTo(0, -b.s * .75); x.lineTo(0, b.s * .75); x.fill();
      x.fillStyle = b.c[1]; x.beginPath(); x.arc(b.s, 0, b.s * .75, -Math.PI / 2, Math.PI / 2); x.lineTo(0, b.s * .75); x.lineTo(0, -b.s * .75); x.fill();
      x.restore();
    }
    if (t - t0 < 2400 && (c.isConnected || t === t0)) requestAnimationFrame(f); else c.remove();
  })(t0);
}
