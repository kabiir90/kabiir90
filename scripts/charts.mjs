// Data-driven cards: every number here comes from the collected GitHub data.
import { T, esc, fmt, svgDoc, header, delay, smoothPath, niceMax } from './theme.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const shortDate = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
const plural = (n, w) => `${fmt(n)} ${w}${n === 1 ? '' : 's'}`;

/* ── 00 · Overview: identity, KPI tiles and the weekday radar ─────────────── */
export function overview(data, cfg) {
  const c = data.calendar;
  const synced = shortDate(data.generatedAt.slice(0, 10)) + ' ' + data.generatedAt.slice(0, 4);
  const tiles = [
    ['CONTRIBUTIONS', fmt(c.total), 'past year'],
    ['ACTIVE DAYS', fmt(c.activeDays), `of ${c.totalDays}`],
    ['PUBLIC REPOS', fmt(data.user.publicRepos), 'and counting'],
    ['CURRENT STREAK', fmt(c.current), c.current === 1 ? 'day' : 'days'],
    ['LONGEST STREAK', fmt(c.longest), c.longest === 1 ? 'day' : 'days'],
    ['BEST DAY', fmt(c.best.count), shortDate(c.best.date)],
  ];
  const tw = 156, th = 66, gx = 10, gy = 10, tx0 = 28, ty0 = 120;
  const tileSvg = tiles.map(([label, value, unit], i) => {
    const x = tx0 + (i % 3) * (tw + gx), y = ty0 + Math.floor(i / 3) * (th + gy);
    return `<g class="rise" ${delay(0.25 + i * 0.08)}>
  <rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="10" fill="${T.panel}" stroke="${T.line}"/>
  <text x="${x + 14}" y="${y + 22}" class="meta" style="font-size:10px;letter-spacing:.12em">${label}</text>
  <text x="${x + 14}" y="${y + 52}" class="sans" style="font-size:24px;font-weight:650;fill:${T.text}">${esc(value)}<tspan dx="6" class="mono" style="font-size:10.5px;font-weight:500;fill:${T.muted}">${esc(unit)}</tspan></text>
</g>`;
  }).join('\n');

  // Radar: Monday-first weekday rhythm, bars grow out of the core.
  const cx = 690, cy = 150, r0 = 34, rMax = 92;
  const order = [1, 2, 3, 4, 5, 6, 0];
  const max = Math.max(...c.weekday, 1);
  const peak = c.weekday.indexOf(Math.max(...c.weekday));
  const rings = [0.33, 0.66, 1].map((k) => `<circle cx="${cx}" cy="${cy}" r="${(r0 + (rMax - r0) * k).toFixed(1)}" fill="none" stroke="${T.grid}" stroke-dasharray="2 4"/>`).join('');
  const bars = order.map((d, i) => {
    const a = (-90 + i * (360 / 7)) * (Math.PI / 180);
    const len = (rMax - r0) * (c.weekday[d] / max);
    const x1 = cx + Math.cos(a) * (r0 + 4), y1 = cy + Math.sin(a) * (r0 + 4);
    const x2 = cx + Math.cos(a) * (r0 + 4 + Math.max(len, 1)), y2 = cy + Math.sin(a) * (r0 + 4 + Math.max(len, 1));
    const lx = cx + Math.cos(a) * (rMax + 18), ly = cy + Math.sin(a) * (rMax + 18) + 3.5;
    const hot = d === peak;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" pathLength="1" class="draw" ${delay(0.5 + i * 0.07)} stroke="${hot ? T.signal : T.accentStrong}" stroke-width="12" stroke-linecap="round"/>
<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" class="meta" style="font-size:9.5px;fill:${hot ? T.signal : T.muted}">${DAYS[d]}</text>`;
  }).join('\n');

  const css = `
    .sweep{transform-origin:${cx}px ${cy}px;animation:spin 7s linear infinite}
    @keyframes spin{to{transform:rotate(360deg)}}`;

  const body = `
<defs>
  <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${T.grid}"/></pattern>
  <linearGradient id="sweepG" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${T.signal}" stop-opacity="0"/><stop offset="1" stop-color="${T.signal}" stop-opacity=".28"/>
  </linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="${T.accentStrong}" stop-opacity=".35"/><stop offset="1" stop-color="${T.accentStrong}" stop-opacity="0"/></radialGradient>
</defs>
<rect x="540" y="1" width="299" height="278" fill="url(#dots)" opacity=".7"/>
<circle cx="${cx}" cy="${cy}" r="120" fill="url(#glow)"/>

<g class="fade">
  <circle cx="34" cy="31" r="4" fill="${T.live}"/>
  <circle cx="34" cy="31" r="4" fill="${T.live}" class="pulse"/>
  <text x="46" y="35" class="kicker" style="fill:${T.live}">LIVE TELEMETRY</text>
  <text x="172" y="35" class="meta">· @${esc(data.user.login)} · synced ${esc(synced)}</text>
</g>
<g class="rise" ${delay(0.1)}>
  <text x="28" y="80" class="sans" style="font-size:28px;font-weight:700;fill:${T.text};letter-spacing:-.01em">${esc(cfg.name)}</text>
  <text x="28" y="103" class="sub">${esc(cfg.role)} · ${esc(data.user.location ?? cfg.location)} · on GitHub since ${data.user.createdAt.slice(0, 4)}</text>
</g>
${tileSvg}

${rings}
<g class="sweep">
  <path d="M${cx},${cy} L${cx + rMax + 6},${cy} A${rMax + 6},${rMax + 6} 0 0 0 ${(cx + Math.cos(-0.7) * (rMax + 6)).toFixed(1)},${(cy + Math.sin(-0.7) * (rMax + 6)).toFixed(1)} Z" fill="url(#sweepG)"/>
  <line x1="${cx}" y1="${cy}" x2="${cx + rMax + 6}" y2="${cy}" stroke="${T.signal}" stroke-opacity=".6"/>
</g>
${bars}
<circle cx="${cx}" cy="${cy}" r="${r0 - 4}" fill="${T.bg}" stroke="${T.line}"/>
<text x="${cx}" y="${cy - 3}" text-anchor="middle" class="meta" style="font-size:8.5px;letter-spacing:.14em">PEAK</text>
<text x="${cx}" y="${cy + 13}" text-anchor="middle" class="sans" style="font-size:15px;font-weight:700;fill:${T.signal}">${DAYS[peak]}</text>
<text x="${cx}" y="268" text-anchor="middle" class="meta" style="font-size:10px">weekly rhythm · contributions by day</text>`;

  return svgDoc({
    w: 840, h: 280, css, body,
    title: `${cfg.name} — GitHub telemetry`,
    desc: `${fmt(c.total)} contributions in the last 12 months across ${c.activeDays} active days. Current streak ${plural(c.current, 'day')}, longest ${plural(c.longest, 'day')}. Most active on ${DAYS[peak]}.`,
  });
}

/* ── 01 · Activity: weekly contributions area chart ──────────────────────── */
export function activity(data) {
  const weeks = data.calendar.weeks;
  const W = 840, H = 300, L = 60, R = 812, top = 104, bot = 254;
  const vmax = niceMax(Math.max(...weeks.map((w) => w.count), 1));
  const x = (i) => L + (i * (R - L)) / Math.max(weeks.length - 1, 1);
  const y = (v) => bot - (v / vmax) * (bot - top);
  const pts = weeks.map((w, i) => [x(i), y(w.count)]);
  const line = smoothPath(pts);
  const area = `${line} L${R},${bot} L${L},${bot} Z`;
  const avg = data.calendar.total / weeks.length;
  const peakI = weeks.reduce((b, w, i) => (w.count > weeks[b].count ? i : b), 0);
  const [px, py] = pts[peakI];

  const grid = [0, 0.5, 1].map((k) => {
    const v = vmax * k, yy = y(v);
    return `<line x1="${L}" x2="${R}" y1="${yy}" y2="${yy}" stroke="${T.grid}"/><text x="${L - 10}" y="${yy + 3.5}" text-anchor="end" class="meta" style="font-size:10px">${fmt(v)}</text>`;
  }).join('');

  let lastMonth = '';
  const months = weeks.map((w, i) => {
    const m = w.start.slice(5, 7);
    if (m === lastMonth || i > weeks.length - 3) return '';
    lastMonth = m;
    return i === 0 ? '' : `<text x="${x(i)}" y="${bot + 20}" text-anchor="middle" class="meta" style="font-size:10px">${MONTHS[Number(m) - 1]}</text>`;
  }).join('');

  const labelLeft = px > R - 170;
  const right = `<g class="rise" ${delay(0.15)}>
  <text x="${R}" y="56" text-anchor="end" class="sans" style="font-size:30px;font-weight:700;fill:${T.text}">${fmt(data.calendar.total)}</text>
  <text x="${R}" y="76" text-anchor="end" class="meta">contributions · ${fmt(avg)} / week avg</text>
</g>`;

  const css = `
    .scan{animation:scan 6s 2.2s linear infinite}
    @keyframes scan{from{transform:translateX(0)}to{transform:translateX(${R - L}px)}}
    .area{animation:fade 1s .9s ease both}
    .pop{transform-box:fill-box;transform-origin:center;animation:pop .5s 1.9s cubic-bezier(.3,1.6,.5,1) both}
    @keyframes pop{from{transform:scale(0)}}`;

  const body = `
<defs>
  <linearGradient id="fillG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${T.accentStrong}" stop-opacity=".45"/><stop offset="1" stop-color="${T.accentStrong}" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="scanG" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${T.signal}" stop-opacity="0"/><stop offset="1" stop-color="${T.signal}" stop-opacity=".18"/>
  </linearGradient>
  <clipPath id="plot"><rect x="${L}" y="${top - 10}" width="${R - L}" height="${bot - top + 10}"/></clipPath>
</defs>
${header({ kicker: '01 — SIGNAL', title: 'Contribution activity', sub: 'Contributions per week over the last 12 months', right })}
${grid}
${months}
<path d="${area}" fill="url(#fillG)" class="area"/>
<path d="${line}" pathLength="1" class="draw" fill="none" stroke="${T.accent}" stroke-width="2" stroke-linejoin="round"/>
<line x1="${L}" x2="${R}" y1="${y(avg)}" y2="${y(avg)}" stroke="${T.muted}" stroke-dasharray="3 5" class="fade" ${delay(1.6)}/>
<g clip-path="url(#plot)"><rect x="${L - 60}" y="${top - 10}" width="60" height="${bot - top + 10}" fill="url(#scanG)" class="scan"/></g>
<g class="pop">
  <circle cx="${px}" cy="${py}" r="5" fill="${T.signal}" stroke="${T.bg}" stroke-width="2"/>
</g>
<g class="fade" ${delay(2)}><text x="${labelLeft ? px - 12 : px + 12}" y="${Math.max(py + 4, top + 4)}" text-anchor="${labelLeft ? 'end' : 'start'}" class="meta" style="fill:${T.text}">peak ${fmt(weeks[peakI].count)} · wk of ${shortDate(weeks[peakI].start)}</text></g>`;

  return svgDoc({
    w: W, h: H, css, body,
    title: 'Contribution activity, weekly',
    desc: `Weekly contributions from ${data.calendar.range.from} to ${data.calendar.range.to}. Average ${fmt(avg)} per week; peak ${fmt(weeks[peakI].count)} in the week of ${weeks[peakI].start}.`,
  });
}

/* ── 02 · Calendar: the classic grid, revealed as a wave ─────────────────── */
export function heatmap(data) {
  const days = data.days;
  const cell = 11, gap = 3, step = cell + gap, L = 64, top = 118;
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const cols = Math.ceil((days.length + first) / 7);
  const W = 840, H = top + 7 * step + 46;
  const today = data.generatedAt.slice(0, 10);

  let lastMonth = '';
  const monthLabels = [];
  const rects = days.map((d, i) => {
    const k = i + first, col = Math.floor(k / 7), row = k % 7;
    const m = d.date.slice(5, 7);
    if (row === 0 && m !== lastMonth && col < cols - 2) {
      if (lastMonth) monthLabels.push(`<text x="${L + col * step}" y="${top - 10}" class="meta" style="font-size:10px">${MONTHS[Number(m) - 1]}</text>`);
      lastMonth = m;
    } else if (!lastMonth) lastMonth = m;
    const isToday = d.date === today;
    return `<rect x="${L + col * step}" y="${top + row * step}" width="${cell}" height="${cell}" rx="2.5" class="c${col}${isToday ? ' now' : ''}" fill="${T.ramp[Math.min(d.level, 4)]}"/>`;
  }).join('');

  const colCss = Array.from({ length: cols }, (_, c) => `.c${c}{animation-delay:${(0.3 + c * 0.022).toFixed(3)}s}`).join('');
  const css = `
    rect[class^="c"]{transform-box:fill-box;transform-origin:center;animation:cell .45s cubic-bezier(.3,1.4,.5,1) both}
    @keyframes cell{from{transform:scale(.2);opacity:0}}
    ${colCss}
    .now{stroke:${T.signal};stroke-width:1.5}`;

  const legendX = W - 28 - 5 * step - 70;
  const legend = `<text x="${legendX}" y="${H - 20}" class="meta" style="font-size:10px">Less</text>
${T.ramp.map((c, i) => `<rect x="${legendX + 34 + i * step}" y="${H - 29}" width="${cell}" height="${cell}" rx="2.5" fill="${c}"/>`).join('')}
<text x="${legendX + 34 + 5 * step + 4}" y="${H - 20}" class="meta" style="font-size:10px">More</text>`;

  const wd = [['Mon', 1], ['Wed', 3], ['Fri', 5]].map(([n, r]) => `<text x="${L - 10}" y="${top + r * step + 9}" text-anchor="end" class="meta" style="font-size:10px">${n}</text>`).join('');

  const right = `<g class="rise" ${delay(0.15)}>
  <text x="${W - 28}" y="56" text-anchor="end" class="sans" style="font-size:30px;font-weight:700;fill:${T.text}">${fmt(data.calendar.activeDays)}</text>
  <text x="${W - 28}" y="76" text-anchor="end" class="meta">active days of ${data.calendar.totalDays}</text>
</g>`;

  const body = `
${header({ kicker: '02 — CADENCE', title: 'Contribution calendar', sub: `Daily contributions · ${shortDate(data.calendar.range.from)} ${data.calendar.range.from.slice(0, 4)} – ${shortDate(data.calendar.range.to)} ${data.calendar.range.to.slice(0, 4)}`, right })}
${monthLabels.join('')}
${wd}
${rects}
<text x="${L}" y="${H - 20}" class="meta" style="font-size:10px">outlined cell = today</text>
${legend}`;

  return svgDoc({
    w: W, h: H, css, body,
    title: 'Contribution calendar',
    desc: `Daily contribution calendar. ${data.calendar.activeDays} active days out of ${data.calendar.totalDays}; best day ${data.calendar.best.date} with ${data.calendar.best.count}.`,
  });
}

/* ── 03 · Languages: ranked bars, one hue (labels carry identity) ────────── */
export function languages(data) {
  const W = 410, H = 310, L = 28, R = W - 28;
  const langs = data.languages;
  const max = Math.max(...langs.map((l) => l.pct), 1);
  const rowH = (H - 118) / Math.max(langs.length, 1);
  const rows = langs.map((l, i) => {
    const y = 112 + i * rowH;
    const w = Math.max(((R - L) * l.pct) / max, 3);
    const lead = i === 0;
    return `<g class="rise" ${delay(0.2 + i * 0.08)}>
  <text x="${L}" y="${y}" class="sans" style="font-size:12.5px;font-weight:${lead ? 600 : 500};fill:${T.text}">${esc(l.name)}</text>
  <text x="${R}" y="${y}" text-anchor="end" class="meta" style="fill:${T.text}">${l.pct.toFixed(1)}%</text>
</g>
<rect x="${L}" y="${y + 8}" width="${R - L}" height="6" rx="3" fill="${T.panel}"/>
<rect x="${L}" y="${y + 8}" width="${w.toFixed(1)}" height="6" rx="3" fill="${lead ? T.signal : T.accentStrong}" class="grow" ${delay(0.35 + i * 0.08)}/>`;
  }).join('\n');

  const body = `
${header({ kicker: '03 — LANGUAGES', title: 'Code by language', sub: `Share of bytes across ${data.repos.length} public repos` })}
${rows}`;
  return svgDoc({
    w: W, h: H, body,
    title: 'Languages by share of code',
    desc: langs.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(', '),
  });
}

/* ── 04 · Consistency: share of active days + supporting numbers ─────────── */
export function consistency(data) {
  const c = data.calendar;
  const W = 410, H = 310, cx = 104, cy = 196, r = 62;
  const pct = c.totalDays ? (c.activeDays / c.totalDays) * 100 : 0;
  const busiestMonth = c.months.reduce((b, m) => (m.count > b.count ? m : b), c.months[0]);
  const thisMonth = c.months[c.months.length - 1];
  const facts = [
    ['Avg / active day', fmt(c.avgPerActiveDay)],
    ['Busiest month', `${MONTHS[Number(busiestMonth.month.slice(5)) - 1]} · ${fmt(busiestMonth.count)}`],
    ['This month', fmt(thisMonth.count)],
    ['Longest run ended', c.longestEnd ? shortDate(c.longestEnd) : '—'],
  ];
  const factSvg = facts.map(([k, v], i) => `<g class="rise" ${delay(0.5 + i * 0.08)}>
  <text x="206" y="${150 + i * 34}" class="meta" style="font-size:10px;letter-spacing:.1em">${esc(k.toUpperCase())}</text>
  <text x="206" y="${167 + i * 34}" class="sans" style="font-size:14px;font-weight:600;fill:${T.text}">${esc(v)}</text>
</g>`).join('\n');

  const body = `
${header({ kicker: '04 — CONSISTENCY', title: 'Showing up', sub: 'Days with at least one contribution' })}
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${T.panel}" stroke-width="12"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${T.signal}" stroke-width="12" stroke-linecap="round"
  pathLength="100" stroke-dasharray="${pct.toFixed(1)} 100" transform="rotate(-90 ${cx} ${cy})" class="ring"/>
<g class="fade" ${delay(0.6)}><text x="${cx}" y="${cy + 6}" text-anchor="middle" class="sans" style="font-size:26px;font-weight:700;fill:${T.text}">${Math.round(pct)}%</text></g>
<g class="fade" ${delay(0.7)}><text x="${cx}" y="${cy + 24}" text-anchor="middle" class="meta" style="font-size:10px">${c.activeDays} / ${c.totalDays} days</text></g>
${factSvg}`;
  const css = `.ring{animation:ring 1.6s .3s cubic-bezier(.65,0,.35,1) both}@keyframes ring{from{stroke-dasharray:0 100}}`;
  return svgDoc({
    w: W, h: H, body, css,
    title: 'Consistency',
    desc: `Active on ${Math.round(pct)}% of days (${c.activeDays} of ${c.totalDays}). Average ${fmt(c.avgPerActiveDay)} contributions per active day.`,
  });
}
