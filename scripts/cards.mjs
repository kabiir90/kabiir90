// Curated cards: content from config.mjs, live metadata from GitHub.
import { T, esc, svgDoc, header, delay, wrap } from './theme.mjs';

// Original monoline icon set, 24×24 grid, drawn stroke-by-stroke on load.
export const ICONS = {
  api: ['M8 6 3 12l5 6', 'M16 6l5 6-5 6', 'M13.5 4l-3 16'],
  data: ['M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z', 'M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6', 'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'],
  ui: ['M3 5h18v14H3z', 'M3 9h18', 'M7 12h5v4H7z', 'M15 12h3', 'M15 15h3'],
  bolt: ['M13 2 4 14h7l-1 8 9-12h-7l1-8z'],
  layers: ['M12 2.5l9 5-9 5-9-5z', 'M3 12l9 5 9-5', 'M3 16.5l9 5 9-5'],
  loop: ['M18 9a3 3 0 1 1 0 6c-2.5 0-3.5-6-6-6s-3.5 6-6 6a3 3 0 1 1 0-6c2.5 0 3.5 6 6 6s3.5-6 6-6z'],
};

const icon = (name, x, y, d0, color = T.accent) =>
  `<g transform="translate(${x} ${y})" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
${(ICONS[name] ?? ICONS.api).map((d, i) => `<path d="${d}" pathLength="1" class="draw" ${delay(d0 + i * 0.15)}/>`).join('')}
</g>`;

/* ── Capabilities: 3×2 grid of icon tiles ───────────────────────────────── */
export function capabilities(cfg) {
  const W = 840, cols = 3, tw = 252, th = 74, gx = 16, gy = 14, x0 = 28, y0 = 96;
  const rows = Math.ceil(cfg.capabilities.length / cols);
  const H = y0 + rows * (th + gy) + 14;
  const tiles = cfg.capabilities.map((c, i) => {
    const x = x0 + (i % cols) * (tw + gx), y = y0 + Math.floor(i / cols) * (th + gy);
    const d = 0.2 + i * 0.1;
    return `<g class="rise" ${delay(d)}>
  <rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="12" fill="${T.panel}" stroke="${T.line}"/>
  <rect x="${x + 14}" y="${y + 15}" width="44" height="44" rx="10" fill="${T.bg}" stroke="${T.line}"/>
  <text x="${x + 72}" y="${y + 33}" class="sans" style="font-size:14px;font-weight:600;fill:${T.text}">${esc(c.title)}</text>
  <text x="${x + 72}" y="${y + 52}" class="sub" style="font-size:12px">${esc(c.text)}</text>
</g>
${icon(c.icon, x + 24, y + 25, d + 0.3)}`;
  }).join('\n');

  return svgDoc({
    w: W, h: H,
    title: 'What I build',
    desc: cfg.capabilities.map((c) => `${c.title}: ${c.text}`).join('. '),
    body: `${header({ kicker: '— CAPABILITIES', title: 'What I build', sub: 'From the data layer to the interface, shipped end to end' })}\n${tiles}`,
  });
}

/* ── Stack: one row per layer, chips flow left to right ─────────────────── */
export function stack(cfg) {
  const W = 840, x0 = 132, rowH = 42, y0 = 100, charW = 7.3;
  const H = y0 + cfg.stack.length * rowH + 14;
  let n = 0;
  const rows = cfg.stack.map((row, r) => {
    const y = y0 + r * rowH;
    let x = x0;
    const chips = row.items.map((item) => {
      const w = Math.round(item.length * charW + 26);
      const out = `<g class="rise" ${delay(0.25 + n++ * 0.04)}>
  <rect x="${x}" y="${y}" width="${w}" height="28" rx="14" fill="${T.panel}" stroke="${T.line}"/>
  <circle cx="${x + 13}" cy="${y + 14}" r="2.5" fill="${T.accent}"/>
  <text x="${x + 21}" y="${y + 18}" class="mono" style="font-size:12px;fill:${T.text}">${esc(item)}</text>
</g>`;
      x += w + 8;
      return out;
    }).join('');
    return `<text x="28" y="${y + 18}" class="kicker" style="fill:${T.muted};font-size:10.5px">${esc(row.layer.toUpperCase())}</text>
<line x1="28" x2="${W - 28}" y1="${y + rowH - 7}" y2="${y + rowH - 7}" stroke="${T.grid}"/>
${chips}`;
  }).join('\n');

  return svgDoc({
    w: W, h: H,
    title: 'Tech stack',
    desc: cfg.stack.map((s) => `${s.layer}: ${s.items.join(', ')}`).join('. '),
    body: `${header({ kicker: '— STACK', title: 'Tools of the trade', sub: 'Grouped by the layer they serve' })}\n${rows}`,
  });
}

/* ── Project card: one per featured repo ────────────────────────────────── */
const LANG_COLORS = {
  JavaScript: '#F1E05A', TypeScript: '#3178C6', HTML: '#E34C26', CSS: '#663399', 'C#': '#178600',
  Shell: '#89E051', Python: '#3572A5', PHP: '#4F5D95', Java: '#B07219',
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function projectCard(repo, blurb, index) {
  const W = 410, H = 136;
  const lines = wrap(blurb || repo.description || 'No description yet.', 52, 2);
  const updated = `${MONTHS[Number(repo.pushedAt.slice(5, 7)) - 1]} ${repo.pushedAt.slice(0, 4)}`;
  const lang = repo.language ?? 'Mixed';
  const body = `
<rect x="0" y="22" width="3" height="40" rx="1.5" fill="${T.signal}" class="fade"/>
<g class="rise">
  <text x="24" y="34" class="kicker" style="font-size:10px">${String(index + 1).padStart(2, '0')} — PROJECT</text>
  <text x="24" y="58" class="sans" style="font-size:16px;font-weight:650;fill:${T.text}">${esc(repo.name)}</text>
</g>
<g fill="none" stroke="${T.muted}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(${W - 42} 22)">
  <path d="M5 13 13 5M6 5h7v7"/>
</g>
${lines.map((l, i) => `<text x="24" y="${82 + i * 17}" class="sub fade" ${delay(0.2)}>${esc(l)}</text>`).join('')}
<g class="fade" ${delay(0.35)}>
  <circle cx="29" cy="${H - 20}" r="4.5" fill="${LANG_COLORS[lang] ?? T.muted}"/>
  <text x="40" y="${H - 16}" class="meta">${esc(lang)}</text>
  <text x="${W - 24}" y="${H - 16}" text-anchor="end" class="meta">${repo.stars ? `★ ${repo.stars} · ` : ''}updated ${updated}</text>
</g>`;
  return svgDoc({ w: W, h: H, body, title: repo.name, desc: `${repo.name}: ${lines.join(' ')} (${lang}, updated ${updated})` });
}
