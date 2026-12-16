// Curated card: the stack, grouped by layer, from config.mjs.
import { T, esc, svgDoc, delay } from './theme.mjs';

// Original monoline icon set, 24×24 grid, drawn stroke-by-stroke on load.
export const ICONS = {
  api: ['M8 6 3 12l5 6', 'M16 6l5 6-5 6', 'M13.5 4l-3 16'],
  data: ['M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z', 'M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6', 'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'],
  ui: ['M3 5h18v14H3z', 'M3 9h18', 'M7 12h5v4H7z', 'M15 12h3', 'M15 15h3'],
  bolt: ['M13 2 4 14h7l-1 8 9-12h-7l1-8z'],
  layers: ['M12 2.5l9 5-9 5-9-5z', 'M3 12l9 5 9-5', 'M3 16.5l9 5 9-5'],
  loop: ['M18 9a3 3 0 1 1 0 6c-2.5 0-3.5-6-6-6s-3.5 6-6 6a3 3 0 1 1 0-6c2.5 0 3.5 6 6 6s3.5-6 6-6z'],
};

const icon = (name, x, y, d0, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${T.accent}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
${(ICONS[name] ?? ICONS.api).map((d, i) => `<path d="${d}" pathLength="1" class="draw" ${delay(d0 + i * 0.12)}/>`).join('')}
</g>`;

export function stack(cfg) {
  const W = 840, PAD = 32, rowH = 46, y0 = 70, chipX = 236, charW = 7.3;
  const H = y0 + cfg.stack.length * rowH + 20;
  let n = 0;
  const rows = cfg.stack.map((row, r) => {
    const y = y0 + r * rowH;
    let x = chipX;
    const chips = row.items.map((item) => {
      const w = Math.round(item.length * charW + 24);
      const out = `<g class="rise" ${delay(0.3 + n++ * 0.035)}>
  <rect x="${x}" y="${y + 7}" width="${w}" height="28" rx="8" fill="${T.panel}" stroke="${T.line}"/>
  <text x="${x + 12}" y="${y + 25}" class="mono" style="font-size:12px;fill:${T.text}">${esc(item)}</text>
</g>`;
      x += w + 8;
      return out;
    }).join('');
    return `${r ? `<line x1="${PAD}" x2="${W - PAD}" y1="${y}" y2="${y}" stroke="${T.grid}"/>` : ''}
<rect x="${PAD}" y="${y + 7}" width="28" height="28" rx="8" fill="${T.panel}" stroke="${T.line}"/>
${icon(row.icon, PAD + 6, y + 13, 0.2 + r * 0.1, 0.667)}
<text x="${PAD + 42}" y="${y + 20}" class="sans" style="font-size:13.5px;font-weight:600;fill:${T.text}">${esc(row.layer)}</text>
<text x="${PAD + 42}" y="${y + 36}" class="meta" style="font-size:10.5px">${esc(row.note)}</text>
${chips}`;
  }).join('\n');

  return svgDoc({
    w: W, h: H,
    title: 'Tech stack',
    desc: cfg.stack.map((s) => `${s.layer} (${s.note}): ${s.items.join(', ')}`).join('. '),
    body: `<g class="rise"><text x="${PAD}" y="${PAD + 4}" class="kicker">STACK</text>
<text x="${PAD + 58}" y="${PAD + 4}" class="meta">what I build with, by layer</text></g>
${rows}`,
  });
}
