// Small helpers shared by every page.
export const $ = s => document.querySelector(s);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Question text allows only **bold** and ^superscript. Everything else is escaped.
export const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\^(-?\w+)/g, '<sup>$1</sup>');
export const num = n => n.toLocaleString('en-GB');
export const plural = (n, one, many = one + 's') => `${num(n)} ${n === 1 ? one : many}`;

const ICONS = {
  skills: '<path d="M7 3h10v18H7zM10 7h4M10 12h.01M14 12h.01M10 16h.01M14 16h.01"/>',
  physiology: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
  wellbeing: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  law: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5z"/>',
  chemistry: '<path d="M10 3h4M11 3v6l-5.5 9.5A1.7 1.7 0 0 0 7 21h10a1.7 1.7 0 0 0 1.5-2.5L13 9V3M8.5 15h7"/>',
  lock: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>',
  tick: '<path d="M5 13l4 4 10-10"/>', cross: '<path d="M7 7l10 10M17 7L7 17"/>',
  flag: '<path d="M6 21V4h11l-2 4 2 4H6"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
};
export const icon = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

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
