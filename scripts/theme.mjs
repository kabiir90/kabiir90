// Design tokens and SVG primitives shared by every card.
// One source of truth: change a color here and every card follows.

export const T = {
  bg: '#0B1120',
  panel: '#0F172A',
  line: '#1E293B',
  grid: '#1A2540',
  text: '#E2E8F0',
  muted: '#94A3B8',
  accent: '#818CF8',
  accentStrong: '#6366F1',
  signal: '#22D3EE',
  live: '#34D399',
  // Heatmap: level 0 (empty) + ordinal ramp validated on the dark surface.
  ramp: ['#161E33', '#4338CA', '#6366F1', '#A5B4FC', '#E0E7FF'],
  sans: "'Segoe UI', -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif",
  mono: "ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace",
};

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const fmt = (n) => Math.round(n).toLocaleString('en-US');

// Elements are visible by default; animations only run "from" a hidden state.
// So with reduced motion (animation: none) everything simply appears.
const BASE_CSS = `
  .sans{font-family:${T.sans}} .mono{font-family:${T.mono}}
  .kicker{font:600 11px ${T.mono};letter-spacing:.14em;fill:${T.accent}}
  .title{font:600 19px ${T.sans};fill:${T.text}}
  .sub{font:400 12.5px ${T.sans};fill:${T.muted}}
  .meta{font:500 11px ${T.mono};fill:${T.muted};letter-spacing:.04em}
  .rise{animation:rise .7s cubic-bezier(.2,.7,.2,1) both}
  .fade{animation:fade .8s ease both}
  .draw{stroke-dasharray:1;animation:draw 1.8s cubic-bezier(.65,0,.35,1) both}
  .grow{transform-box:fill-box;transform-origin:left center;animation:grow 1.1s cubic-bezier(.2,.7,.2,1) both}
  .pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.4s ease-out infinite}
  @keyframes rise{from{opacity:0;transform:translateY(8px)}}
  @keyframes fade{from{opacity:0}}
  @keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
  @keyframes grow{from{transform:scaleX(0)}}
  @keyframes pulse{0%{transform:scale(1);opacity:.7}100%{transform:scale(3.2);opacity:0}}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}
`;

export function svgDoc({ w, h, title, desc, css = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<style>${BASE_CSS}${css}</style>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="14" fill="${T.bg}" stroke="${T.line}"/>
${body}
</svg>
`;
}

// Kicker + title + subtitle block used at the top of every card.
export function header({ x = 28, y = 34, kicker, title, sub, right }) {
  return `<g class="rise">
  <text x="${x}" y="${y}" class="kicker">${esc(kicker)}</text>
  <text x="${x}" y="${y + 26}" class="title">${esc(title)}</text>
  ${sub ? `<text x="${x}" y="${y + 46}" class="sub">${esc(sub)}</text>` : ''}
</g>${right ?? ''}`;
}

export const delay = (s) => `style="animation-delay:${s.toFixed(2)}s"`;

// Monotone cubic interpolation (Fritsch–Carlson): smooth, never overshoots below zero.
export function smoothPath(pts) {
  const n = pts.length;
  if (n < 2) return '';
  const dx = [], m = [], t = new Array(n);
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${(pts[i][0] + h).toFixed(1)},${(pts[i][1] + t[i] * h).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)},${(pts[i + 1][1] - t[i + 1] * h).toFixed(1)} ${pts[i + 1][0].toFixed(1)},${pts[i + 1][1].toFixed(1)}`;
  }
  return d;
}

export function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= v);
}

export function wrap(text, maxChars, maxLines) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxChars) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].slice(0, maxChars - 1).replace(/\s+\S*$/, '') + '…';
    return kept;
  }
  return lines;
}
