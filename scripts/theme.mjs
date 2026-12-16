// Design tokens and SVG primitives shared by every card.
// Tokens mirror oulkabir.com (Tailwind/shadcn theme, OKLCH converted to hex):
// monochrome surfaces, one indigo accent, Space Grotesk + Geist Mono, hairlines.
// Every card is rendered once per theme; the README picks one per visitor.

const FONTS = {
  sans: "'Space Grotesk', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  mono: "'Geist Mono', ui-monospace, SFMono-Regular, Consolas, Menlo, monospace",
};

export const THEMES = {
  light: {
    mode: 'light', ...FONTS,
    bg: '#FFFFFF',      // --background  oklch(100% 0 0)
    card: '#F8F8F8',    // --card        oklch(98% 0 0)
    muted: '#F2F2F2',   // --muted       oklch(96% 0 0)
    line: '#E4E4E4',    // --border      oklch(92% 0 0)
    frame: '#E4E4E4',
    text: '#0B0B0B',    // --foreground  oklch(15% 0 0)
    sub: '#555555',     // --muted-foreground oklch(45% 0 0)
    accent: '#6C88EA',  // --accent      oklch(65% .15 270)
    live: '#6C88EA',
  },
  dark: {
    mode: 'dark', ...FONTS,
    bg: '#050505',      // --background  oklch(8% 0 0), lifted a touch for GitHub dark
    card: '#0B0B0B',    // --muted       oklch(15% 0 0)
    muted: '#0B0B0B',
    line: '#1C1C1C',    // --border      oklch(20% 0 0)
    frame: '#262626',   // outer edge stays visible on GitHub's #0d1117
    text: '#EEEEEE',    // --foreground  oklch(95% 0 0)
    sub: '#8F8F8F',     // --muted-foreground oklch(65% 0 0)
    accent: '#89A7FF',  // --accent      oklch(75% .15 270)
    live: '#89A7FF',
  },
};

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const fmt = (n) => Math.round(n).toLocaleString('en-US');

// Elements are visible by default; animations only run "from" a hidden state.
// So with reduced motion (animation: none) everything simply appears.
const baseCss = (T) => `
  .sans{font-family:${T.sans}} .mono{font-family:${T.mono}}
  .label{font:400 10.5px ${T.mono};letter-spacing:.14em;fill:${T.sub}}
  .meta{font:400 11px ${T.mono};fill:${T.sub}}
  .h{font-family:${T.sans};font-weight:700;fill:${T.text};letter-spacing:-.03em}
  .rise{animation:rise .7s cubic-bezier(.2,.7,.2,1) both}
  .fade{animation:fade .8s ease both}
  .draw{stroke-dasharray:1;animation:draw 1.8s cubic-bezier(.65,0,.35,1) both}
  .pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.4s ease-out infinite}
  .caret{animation:blink 1.1s steps(1) infinite}
  @keyframes rise{from{opacity:0;transform:translateY(8px)}}
  @keyframes fade{from{opacity:0}}
  @keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
  @keyframes pulse{0%{transform:scale(1);opacity:.6}100%{transform:scale(3);opacity:0}}
  @keyframes blink{50%{opacity:0}}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}
`;

export function svgDoc(T, { w, h, title, desc, css = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<style>${baseCss(T)}${css}</style>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="16" fill="${T.bg}" stroke="${T.frame}"/>
${body}
</svg>
`;
}

// "01 / ABOUT" section marker, as on the site.
export const sectionLabel = (T, x, y, n, text) =>
  `<text x="${x}" y="${y}" class="label"><tspan fill="${T.accent}">${esc(n)}</tspan> / ${esc(text.toUpperCase())}</text>`;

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
