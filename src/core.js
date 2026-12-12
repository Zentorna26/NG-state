'use strict';
/* =====================================================================
   State NG — демо-портал державних фракцій (ДВВ · реєстр адвокатів)
   Один файл, без бекенду: дані зберігаються в localStorage браузера.
   ===================================================================== */

const PAGE_W = 794, PAGE_H = 1123;
const NEON = window.VARIANT === 'neon';
const ACC = NEON ? '#46ede2' : '#f3b844';
const MIN = 60e3, DAY = 864e5;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const pad = (n, l = 2) => String(n).padStart(l, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmtD = t => { const d = new Date(t); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`; };
const fmtT = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtDT = t => `${fmtD(t)}, ${fmtT(t)}`;
const isoDay = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const parseDay = s => { if (!s) return NaN; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); };
const addMonth = t => { const d = new Date(t); const day = d.getDate(); d.setMonth(d.getMonth() + 1); if (d.getDate() < day) d.setDate(0); return d.getTime(); };
const money = n => '$' + Number(n).toLocaleString('uk-UA').replace(/\s/g, ' ');
function ago(t) {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 45) return 'щойно';
  const m = Math.round(s / 60); if (m < 60) return `${m} хв тому`;
  const h = Math.round(m / 60); if (h < 24) return `${h} год тому`;
  return fmtD(t);
}
const mmss = ms => { const neg = ms < 0; ms = Math.abs(ms); const s = Math.floor(ms / 1000); return (neg ? '−' : '') + pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
const initials = n => String(n).split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const ava = (n, size) => `<span class="ava" style="background:hsl(${hue(n)} 45% 42%)${size ? `;width:${size}px;height:${size}px;font-size:${Math.round(size / 2.8)}px` : ''}">${esc(initials(n))}</span>`;

const I = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  dvv: '<path d="M3 21h18M5 21V10m4.7 11V10m4.6 11V10M19 21V10M2 10l10-6 10 6z"/>',
  reg: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6M5 17a3 3 0 0 1 3-3"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6.5 2.5 8 2.5 8h-17S6 15.5 6 9"/><path d="M10 21h4"/>',
  pen: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  chat: '<path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-5 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  down: '<path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/>',
  print: '<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  reset: '<path d="M4 4v6h6"/><path d="M4.5 15a8 8 0 1 0 1.6-8.6L4 10"/>',
  sig: '<path d="M3 17c3-1 4-7 6-7s1 6 3 6 3-4 4-4 1 3 2 3h3"/><path d="M3 21h18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
};
const ic = (n, s) => `<svg class="i" viewBox="0 0 24 24"${s ? ` style="width:${s}px;height:${s}px"` : ''}>${I[n]}</svg>`;

function emblem({ fill = '#1b2a4a', accent = '#c9973a', stroke } = {}) {
  return `<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<path d="M50 4 L92 17 V52 C92 79 72 96 50 105 C28 96 8 79 8 52 V17 Z" fill="none" stroke="${stroke || accent}" stroke-width="4"/>
<path d="M50 13 L84 23.5 V52 C84 73 68 87 50 95 C32 87 16 73 16 52 V23.5 Z" fill="${fill}"/>
<path d="M50 25 l3.3 6.7 7.4 1.1 -5.35 5.2 1.26 7.36 -6.6-3.47 -6.6 3.47 1.26-7.36 -5.35-5.2 7.4-1.1z" fill="${accent}"/>
<text x="50" y="76" text-anchor="middle" font-family="Unbounded, Arial, sans-serif" font-weight="800" font-size="27" fill="${accent}" letter-spacing="1">NG</text></svg>`;
}

