// Stack card: mirrors the "$ ls ~/stack" panel on oulkabir.com —
// a terminal bar, one row per directory, chips that wrap.
import { esc, svgDoc, delay, sectionLabel } from './theme.mjs';

const W = 840, PAD = 32, MONO_CH = 0.6;

export function stack(cfg, T) {
  const panelX = PAD, panelW = W - PAD * 2, barH = 36;
  const chipX0 = panelX + 168, chipX1 = panelX + panelW - 18, chipH = 26, gap = 8, fs = 11.5;
  const panelY = 112;

  let y = panelY + barH, n = 0;
  const rows = cfg.stack.map((row, r) => {
    // Lay chips out left to right, wrapping inside the row.
    const chips = [];
    let x = chipX0, line = 0;
    for (const item of row.items) {
      const w = Math.ceil(item.length * fs * MONO_CH) + 22;
      if (x + w > chipX1 && x > chipX0) { x = chipX0; line++; }
      chips.push({ item, x, line, w });
      x += w + gap;
    }
    const rowH = 18 * 2 + (line + 1) * chipH + line * gap;
    const top = y;
    y += rowH;
    const chipSvg = chips.map((ch) => {
      const cy = top + 18 + ch.line * (chipH + gap);
      return `<g class="rise" ${delay(0.3 + n++ * 0.025)}>
  <rect x="${ch.x}" y="${cy}" width="${ch.w}" height="${chipH}" rx="6" fill="${T.bg}" stroke="${T.line}"/>
  <text x="${ch.x + 11}" y="${cy + 17}" class="mono" style="font-size:${fs}px;fill:${T.text}">${esc(ch.item)}</text>
</g>`;
    }).join('');
    return `${r ? `<line x1="${panelX}" x2="${panelX + panelW}" y1="${top}" y2="${top}" stroke="${T.line}"/>` : ''}
<text x="${panelX + 18}" y="${top + 35}" class="mono" style="font-size:12px;fill:${T.text}">${esc(row.dir)}/ <tspan fill="${T.sub}">${row.items.length}</tspan></text>
${row.note ? `<text x="${panelX + 18}" y="${top + 53}" class="label" style="font-size:9.5px;fill:${T.accent}">${esc(row.note.toUpperCase())}</text>` : ''}
${chipSvg}`;
  }).join('\n');

  const panelH = y - panelY;
  const H = panelY + panelH + PAD;
  const total = cfg.stack.reduce((s, r) => s + r.items.length, 0);

  const body = `
<defs><clipPath id="panel"><rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="12"/></clipPath></defs>
<g class="rise">
  ${sectionLabel(T, PAD, PAD + 12, '01', 'Stack')}
  <text x="${PAD - 2}" y="${PAD + 58}" class="h" style="font-size:32px">The tools I build with.</text>
</g>
<g clip-path="url(#panel)">
  <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" fill="${T.card}"/>
  <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${barH}" fill="${T.muted}"/>
  <line x1="${panelX}" x2="${panelX + panelW}" y1="${panelY + barH}" y2="${panelY + barH}" stroke="${T.line}"/>
  <text x="${panelX + 18}" y="${panelY + 23}" class="mono" style="font-size:12px;fill:${T.sub}"><tspan fill="${T.accent}">$</tspan> ls ~/stack <tspan dx="6">· ${total} tools</tspan></text>
${rows}
</g>
<rect x="${panelX + 0.5}" y="${panelY + 0.5}" width="${panelW - 1}" height="${panelH - 1}" rx="12" fill="none" stroke="${T.line}"/>`;

  return svgDoc(T, {
    w: W, h: H, body,
    title: 'The tools I build with',
    desc: cfg.stack.map((s) => `${s.dir}: ${s.items.join(', ')}`).join('. '),
  });
}
