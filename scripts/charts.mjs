// Hero and analytics cards, laid out like oulkabir.com: mono section labels,
// tight Space Grotesk headlines, hairline fact strips, a single accent.
// Every renderer takes the theme tokens (T) so each card exists in light and dark.
import { esc, fmt, svgDoc, delay, smoothPath, niceMax, sectionLabel } from './theme.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const shortDate = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
const longDate = (iso) => `${shortDate(iso)} ${iso.slice(0, 4)}`;
const W = 840, PAD = 32, MONO_CH = 0.6;

// Hairline strip of label/value cells — the site's "CURRENTLY · STUDYING · …" row.
function factStrip(T, y, cells, d0) {
  const w = (W - PAD * 2) / cells.length, h = 64;
  const dividers = cells.slice(1).map((_, i) => {
    const x = (PAD + (i + 1) * w).toFixed(1);
    return `<line x1="${x}" x2="${x}" y1="${y}" y2="${y + h}" stroke="${T.line}"/>`;
  }).join('');
  const body = cells.map(([label, value], i) => {
    const x = PAD + i * w + (i ? 18 : 0);
    return `<g class="rise" ${delay(d0 + i * 0.07)}>
  <text x="${x.toFixed(1)}" y="${y + 26}" class="label">${esc(label)}</text>
  <text x="${x.toFixed(1)}" y="${y + 50}" class="sans" style="font-size:14px;font-weight:500;fill:${T.text}">${esc(value)}</text>
</g>`;
  }).join('\n');
  return `<line x1="${PAD}" x2="${W - PAD}" y1="${y}" y2="${y}" stroke="${T.line}"/>${dividers}\n${body}`;
}

/* ── Hero ────────────────────────────────────────────────────────────────── */
export function hero(data, cfg, T) {
  const H = 312;
  const prompt = `$ ${cfg.prompt}`;
  const chipW = Math.ceil((prompt.length + 1) * 13 * MONO_CH) + 34;
  const typeW = Math.ceil(cfg.prompt.length * 13 * MONO_CH) + 4;
  const textX = PAD + 14 + 2 * 13 * MONO_CH; // after "$ "

  const role = cfg.roleLine.map(([text, link]) =>
    link ? `<tspan fill="${T.text}" font-weight="600" text-decoration="underline">${esc(text)}</tspan>` : `<tspan>${esc(text)}</tspan>`).join('');

  const css = `
    .type{transform-box:fill-box;transform-origin:right center;transform:scaleX(0);animation:type ${(cfg.prompt.length * 0.09).toFixed(2)}s steps(${cfg.prompt.length}) .5s both}
    @keyframes type{from{transform:scaleX(1)}}`;

  const body = `
<g class="fade">
  <circle cx="${PAD + 3}" cy="${PAD + 8}" r="3" fill="${T.live}"/>
  <circle cx="${PAD + 3}" cy="${PAD + 8}" r="3" fill="${T.live}" class="pulse"/>
  <text x="${PAD + 14}" y="${PAD + 12}" class="meta" style="fill:${T.text}">${esc(cfg.location)} <tspan fill="${T.sub}">· GitHub data synced ${longDate(data.generatedAt.slice(0, 10))}</tspan></text>
</g>
<g class="fade" ${delay(0.15)}>
  <rect x="${PAD}" y="${PAD + 30}" width="${chipW}" height="32" rx="8" fill="${T.bg}" stroke="${T.line}"/>
  <text x="${PAD + 14}" y="${PAD + 51}" class="mono" style="font-size:13px"><tspan fill="${T.accent}">$</tspan><tspan dx="${(13 * MONO_CH).toFixed(1)}" fill="${T.text}">${esc(cfg.prompt)}</tspan></text>
  <rect x="${(PAD + 14 + prompt.length * 13 * MONO_CH + 4).toFixed(1)}" y="${PAD + 38}" width="7" height="16" rx="1" fill="${T.accent}" class="caret"/>
  <rect x="${textX.toFixed(1)}" y="${PAD + 36}" width="${typeW}" height="20" fill="${T.bg}" class="type"/>
</g>
<g class="rise" ${delay(0.25)}>
  <text x="${PAD - 3}" y="${PAD + 130}" class="h" style="font-size:62px">${esc(cfg.name)}</text>
</g>
<g class="rise" ${delay(0.35)}>
  <text x="${PAD}" y="${PAD + 166}" class="sans" style="font-size:15px;fill:${T.text}">${role}</text>
</g>
${factStrip(T, PAD + 200, cfg.facts, 0.45)}`;

  return svgDoc(T, {
    w: W, h: H, css, body,
    title: cfg.name,
    desc: `${cfg.roleLine.map(([t]) => t).join('')}. ${cfg.facts.map(([k, v]) => `${k.toLowerCase()}: ${v}`).join('; ')}.`,
  });
}

/* ── Analytics ───────────────────────────────────────────────────────────── */
export function analytics(data, T) {
  const c = data.calendar;
  const H = 424;
  const weeks = c.weeks;
  const avg = c.total / weeks.length;
  const peakDay = c.weekday.indexOf(Math.max(...c.weekday));
  const lang = data.languages.find((l) => l.name !== 'Other');

  const L = 64, R = W - PAD, top = 262, bot = 372;
  const vmax = niceMax(Math.max(...weeks.map((w) => w.count), 1));
  const x = (i) => L + (i * (R - L)) / Math.max(weeks.length - 1, 1);
  const y = (v) => bot - (v / vmax) * (bot - top);
  const pts = weeks.map((w, i) => [x(i), y(w.count)]);
  const line = smoothPath(pts);
  const peakI = weeks.reduce((b, w, i) => (w.count > weeks[b].count ? i : b), 0);
  const [px, py] = pts[peakI];
  const [nx, ny] = pts.at(-1);

  const grid = [0, 0.5, 1].map((k) => {
    const v = vmax * k, yy = y(v).toFixed(1);
    return `<line x1="${L}" x2="${R}" y1="${yy}" y2="${yy}" stroke="${T.line}"/><text x="${L - 14}" y="${(+yy + 4).toFixed(1)}" text-anchor="end" class="meta">${fmt(v)}</text>`;
  }).join('');
  let lastM = weeks[0].start.slice(5, 7);
  const months = weeks.map((w, i) => {
    const m = w.start.slice(5, 7);
    if (m === lastM || i > weeks.length - 3) return '';
    lastM = m;
    return `<text x="${x(i).toFixed(1)}" y="${bot + 22}" text-anchor="middle" class="meta">${MONTHS[Number(m) - 1]}</text>`;
  }).join('');

  const callout = `peak ${fmt(weeks[peakI].count)} · week of ${shortDate(weeks[peakI].start)}`;
  const pillW = Math.ceil(callout.length * 11 * MONO_CH) + 24, pillH = 24;
  const flip = px + 16 + pillW > R;
  const pillX = flip ? px - 16 - pillW : px + 16;
  const pillY = Math.max(py - pillH / 2, top - 26);

  const css = `
    .area{animation:fade 1s .9s ease both}
    .pop{transform-box:fill-box;transform-origin:center;animation:pop .5s 1.9s cubic-bezier(.3,1.6,.5,1) both}
    @keyframes pop{from{transform:scale(0)}}`;

  const body = `
<defs>
  <linearGradient id="fillG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${T.accent}" stop-opacity="${T.mode === 'dark' ? 0.22 : 0.16}"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/>
  </linearGradient>
</defs>
<g class="rise">
  ${sectionLabel(T, PAD, PAD + 12, '02', 'GitHub activity')}
  <text x="${R}" y="${PAD + 12}" text-anchor="end" class="label">PAST 12 MONTHS</text>
</g>
<g class="rise" ${delay(0.1)}>
  <text x="${PAD - 2}" y="${PAD + 58}" class="h" style="font-size:32px">${fmt(c.total)} contributions in a year.</text>
  <text x="${PAD}" y="${PAD + 86}" class="sans" style="font-size:15px;fill:${T.sub}">Public GitHub activity, refreshed daily — about ${fmt(avg)} a week, every week.</text>
</g>
${factStrip(T, PAD + 110, [
    ['ACTIVE DAYS', `${fmt(c.activeDays)} of ${c.totalDays}`],
    ['LONGEST STREAK', `${fmt(c.longest)} days`],
    ['BUSIEST DAY', DAY_NAMES[peakDay]],
    ['TOP LANGUAGE', lang ? `${lang.name} · ${lang.pct.toFixed(0)}%` : '—'],
  ], 0.2)}
<line x1="${PAD}" x2="${W - PAD}" y1="${PAD + 174}" y2="${PAD + 174}" stroke="${T.line}"/>
${grid}
${months}
<path d="${line} L${R},${bot} L${L},${bot} Z" fill="url(#fillG)" class="area"/>
<path d="${line}" pathLength="1" class="draw" fill="none" stroke="${T.accent}" stroke-width="2" stroke-linejoin="round"/>
<g class="fade" ${delay(1.6)}>
  <line x1="${L}" x2="${R}" y1="${y(avg).toFixed(1)}" y2="${y(avg).toFixed(1)}" stroke="${T.sub}" stroke-opacity=".6" stroke-dasharray="2 5"/>
  <text x="${L + 6}" y="${(y(avg) - 7).toFixed(1)}" class="meta">avg ${fmt(avg)} / week</text>
</g>
<g class="pop"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="${T.accent}" stroke="${T.bg}" stroke-width="2"/></g>
<g class="fade" ${delay(2)}>
  <rect x="${pillX.toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW}" height="${pillH}" rx="8" fill="${T.bg}" stroke="${T.line}"/>
  <text x="${(pillX + 12).toFixed(1)}" y="${(pillY + 16).toFixed(1)}" class="meta" style="fill:${T.text}">${esc(callout)}</text>
</g>
<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="3" fill="${T.accent}"/>
<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="3" fill="${T.accent}" class="pulse"/>`;

  return svgDoc(T, {
    w: W, h: H, css, body,
    title: 'GitHub activity, past 12 months',
    desc: `${fmt(c.total)} contributions in the past year, about ${fmt(avg)} a week; ${c.activeDays} of ${c.totalDays} days active; longest streak ${c.longest} days; busiest on ${DAY_NAMES[peakDay]}s; peak ${fmt(weeks[peakI].count)} in the week of ${weeks[peakI].start}.${lang ? ` Top language ${lang.name} at ${lang.pct.toFixed(0)}%.` : ''}`,
  });
}
