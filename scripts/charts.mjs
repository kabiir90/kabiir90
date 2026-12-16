// Data-driven cards: every number here comes from the collected GitHub data.
// Two cards only — hero (identity + headline numbers) and analytics (one
// dashboard panel). GitHub already renders the contribution calendar and
// pinned repos under the README, so those are deliberately not repeated.
import { T, esc, fmt, svgDoc, delay, smoothPath, niceMax } from './theme.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const shortDate = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
const W = 840, PAD = 32;
const MONO_CH = 0.6; // Geist Mono advance width, in em

const kicker = (x, y, text, extra = '') => `<text x="${x}" y="${y}" class="kicker" ${extra}>${esc(text)}</text>`;

// Brand gradient used for the name, the activity line and the hero sparkline.
const brandGradient = (id, x1 = 0, x2 = 1, units = '') =>
  `<linearGradient id="${id}" x1="${x1}" y1="0" x2="${x2}" y2="0" ${units}><stop offset="0" stop-color="${T.accent}"/><stop offset="1" stop-color="${T.signal}"/></linearGradient>`;

/* ── Hero: name, typed terminal, headline numbers ────────────────────────── */
export function hero(data, cfg) {
  const c = data.calendar;
  const H = 300;
  const synced = `${shortDate(data.generatedAt.slice(0, 10))} ${data.generatedAt.slice(0, 4)}`;
  const [first, ...rest] = cfg.name.split(' ');

  // Terminal: each line is revealed by a cover that slides right in steps.
  const termX = PAD, termY = 218, termW = 424, termH = 58, fs = 12.5;
  const lines = cfg.terminal.map(([cmd, out], i) => {
    const y = termY + 25 + i * 21;
    const text = `$ ${cmd}  ${out} _`;
    const w = Math.ceil(text.length * fs * MONO_CH) + 24;
    const last = i === cfg.terminal.length - 1;
    return `<text x="${termX + 16}" y="${y}" class="mono" style="font-size:${fs}px"><tspan fill="${T.signal}">$</tspan><tspan dx="8" fill="${T.accent}">${esc(cmd)}</tspan><tspan dx="10" fill="${T.text}">${esc(out)}</tspan></text>
${last ? `<rect x="${(termX + 16 + (text.length - 1) * fs * MONO_CH + 6).toFixed(1)}" y="${y - 10}" width="7" height="13" fill="${T.signal}" class="caret"/>` : ''}
<rect x="${termX + 14}" y="${y - 14}" width="${w}" height="19" fill="${T.panel}" class="type" style="--w:${w}px;animation-duration:${(text.length * 0.035).toFixed(2)}s;animation-delay:${(0.9 + i * 1.3).toFixed(2)}s;animation-timing-function:steps(${text.length})"/>`;
  }).join('\n');

  // Right column: one primary tile with a sparkline, three secondary tiles.
  const rx = 480, rw = W - PAD - rx;
  const big = { x: rx, y: PAD, w: rw, h: 120 };
  const weeks = c.weeks.map((w) => w.count);
  const sx0 = big.x + 172, sx1 = big.x + big.w - 18, sy0 = big.y + 30, sy1 = big.y + big.h - 22;
  const smax = Math.max(...weeks, 1);
  const spark = smoothPath(weeks.map((v, i) => [sx0 + (i * (sx1 - sx0)) / (weeks.length - 1), sy1 - (v / smax) * (sy1 - sy0)]));

  const smallW = (rw - 20) / 3, smallY = big.y + big.h + 12, smallH = H - PAD + 8 - smallY;
  const small = [
    ['ACTIVE DAYS', fmt(c.activeDays), `of ${c.totalDays}`],
    ['MAX STREAK', fmt(c.longest), c.longest === 1 ? 'day' : 'days'],
    ['REPOS', fmt(data.user.publicRepos), 'public'],
  ].map(([label, value, unit], i) => {
    const x = rx + i * (smallW + 10);
    return `<g class="rise" ${delay(0.45 + i * 0.08)}>
  <rect x="${x.toFixed(1)}" y="${smallY}" width="${smallW.toFixed(1)}" height="${smallH}" rx="14" fill="${T.panel}" stroke="${T.line}"/>
  <text x="${(x + 16).toFixed(1)}" y="${smallY + 28}" class="kicker" style="fill:${T.muted};font-size:9.5px;letter-spacing:.14em">${label}</text>
  <text x="${(x + 16).toFixed(1)}" y="${smallY + 70}" class="sans" style="font-size:30px;font-weight:600;fill:${T.text};letter-spacing:-.02em">${esc(value)}</text>
  <text x="${(x + 16).toFixed(1)}" y="${smallY + 92}" class="meta">${esc(unit)}</text>
</g>`;
  }).join('\n');

  const css = `
    .type{transform-box:fill-box;animation-name:type;animation-fill-mode:both;transform:translateX(var(--w))}
    @keyframes type{from{transform:translateX(0)}to{transform:translateX(var(--w))}}
    .caret{animation:blink 1.1s steps(1) infinite}
    @keyframes blink{50%{opacity:0}}
    .name{font-family:${T.serif};font-size:64px;font-weight:400;letter-spacing:-.01em}`;

  const body = `
<defs>
  ${brandGradient('nameG')}
  ${brandGradient('sparkG', sx0, sx1, 'gradientUnits="userSpaceOnUse"')}
  <radialGradient id="halo" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(150 120) scale(360 220)">
    <stop offset="0" stop-color="${T.accentStrong}" stop-opacity=".16"/><stop offset="1" stop-color="${T.accentStrong}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.signal}" stop-opacity=".18"/><stop offset="1" stop-color="${T.signal}" stop-opacity="0"/></linearGradient>
  <clipPath id="term"><rect x="${termX}" y="${termY}" width="${termW}" height="${termH}" rx="12"/></clipPath>
</defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="13" fill="url(#halo)"/>

<g class="fade">
  <circle cx="${PAD + 4}" cy="${PAD + 4}" r="3.5" fill="${T.live}"/>
  <circle cx="${PAD + 4}" cy="${PAD + 4}" r="3.5" fill="${T.live}" class="pulse"/>
  ${kicker(PAD + 16, PAD + 8, 'LIVE', `style="fill:${T.live}"`)}
  <text x="${PAD + 56}" y="${PAD + 8}" class="meta">synced ${esc(synced)}</text>
</g>
<g class="rise" ${delay(0.1)}>
  <text x="${PAD - 3}" y="${PAD + 80}" class="name" fill="${T.text}">${esc(first)}</text>
  <text x="${PAD - 3}" y="${PAD + 140}" class="name" font-style="italic" fill="url(#nameG)">${esc(rest.join(' '))}</text>
</g>
<g class="rise" ${delay(0.2)}>
  <text x="${PAD}" y="${PAD + 170}" class="sans" style="font-size:15px"><tspan fill="${T.text}" font-weight="500">${esc(cfg.role)}</tspan><tspan fill="${T.muted}"> — ${esc(cfg.location)}</tspan></text>
</g>

<rect x="${termX}" y="${termY}" width="${termW}" height="${termH}" rx="12" fill="${T.panel}" stroke="${T.line}"/>
<g clip-path="url(#term)">
${lines}
</g>

<g class="rise" ${delay(0.35)}>
  <rect x="${big.x}" y="${big.y}" width="${big.w}" height="${big.h}" rx="14" fill="${T.panel}" stroke="${T.line}"/>
  <text x="${big.x + 18}" y="${big.y + 30}" class="kicker" style="fill:${T.muted};font-size:9.5px;letter-spacing:.14em">CONTRIBUTIONS</text>
  <text x="${big.x + 18}" y="${big.y + 80}" class="sans" style="font-size:42px;font-weight:600;fill:${T.text};letter-spacing:-.03em">${fmt(c.total)}</text>
  <text x="${big.x + 18}" y="${big.y + 102}" class="meta">past 12 months</text>
</g>
<path d="${spark} L${sx1},${sy1} L${sx0},${sy1} Z" fill="url(#sparkFill)" class="fade" ${delay(1.2)}/>
<path d="${spark}" pathLength="1" class="draw" ${delay(0.6)} fill="none" stroke="url(#sparkG)" stroke-width="1.8" stroke-linejoin="round"/>
${small}`;

  return svgDoc({
    w: W, h: H, css, body,
    title: `${cfg.name} — ${cfg.role}`,
    desc: `${cfg.terminal.map(([k, v]) => `${k}: ${v}`).join('. ')}. ${fmt(c.total)} contributions in the past 12 months across ${c.activeDays} active days; longest streak ${c.longest} days; ${data.user.publicRepos} public repos.`,
  });
}

/* ── Analytics: activity chart + three insight panels in one card ────────── */
export function analytics(data) {
  const c = data.calendar;
  const H = 460;
  const weeks = c.weeks;

  // Area chart
  const L = 64, R = W - PAD, top = 116, bot = 252;
  const vmax = niceMax(Math.max(...weeks.map((w) => w.count), 1));
  const x = (i) => L + (i * (R - L)) / Math.max(weeks.length - 1, 1);
  const y = (v) => bot - (v / vmax) * (bot - top);
  const pts = weeks.map((w, i) => [x(i), y(w.count)]);
  const line = smoothPath(pts);
  const avg = c.total / weeks.length;
  const peakI = weeks.reduce((b, w, i) => (w.count > weeks[b].count ? i : b), 0);
  const [px, py] = pts[peakI];
  const [nx, ny] = pts.at(-1);

  const grid = [0, 0.5, 1].map((k) => {
    const v = vmax * k, yy = y(v).toFixed(1);
    return `<line x1="${L}" x2="${R}" y1="${yy}" y2="${yy}" stroke="${T.grid}"/><text x="${L - 14}" y="${(+yy + 4).toFixed(1)}" text-anchor="end" class="meta">${fmt(v)}</text>`;
  }).join('');
  let lastM = weeks[0].start.slice(5, 7);
  const months = weeks.map((w, i) => {
    const m = w.start.slice(5, 7);
    if (m === lastM || i > weeks.length - 3) return '';
    lastM = m;
    return `<text x="${x(i).toFixed(1)}" y="${bot + 22}" text-anchor="middle" class="meta">${MONTHS[Number(m) - 1]}</text>`;
  }).join('');

  // Peak callout: a pill with a short leader, flipped near the right edge.
  const callout = `${fmt(weeks[peakI].count)} · week of ${shortDate(weeks[peakI].start)}`;
  const pillW = Math.ceil(callout.length * 11 * MONO_CH) + 26, pillH = 24;
  const flip = px + 18 + pillW > R;
  const pillX = flip ? px - 18 - pillW : px + 18;
  const pillY = Math.max(py - pillH / 2, top - 30);
  const peakSvg = `<g class="fade" ${delay(2)}>
  <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(flip ? pillX + pillW : pillX).toFixed(1)}" y2="${(pillY + pillH / 2).toFixed(1)}" stroke="${T.signal}" stroke-opacity=".6"/>
  <rect x="${pillX.toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW}" height="${pillH}" rx="12" fill="${T.panel}" stroke="${T.line}"/>
  <text x="${(pillX + 13).toFixed(1)}" y="${(pillY + 16).toFixed(1)}" class="meta" style="fill:${T.text}"><tspan fill="${T.signal}">peak</tspan> ${esc(callout)}</text>
</g>`;

  // Insight panels: kicker, one-line takeaway, then the evidence.
  const rowY = 324, colW = (W - PAD * 2 - 2 * 32) / 3;
  const colX = [0, 1, 2].map((i) => PAD + i * (colW + 32));
  const insight = (i, label, sentence) => `<g class="rise" ${delay(0.8 + i * 0.1)}>
  ${kicker(colX[i], rowY, label, `style="fill:${T.muted}"`)}
  <text x="${colX[i]}" y="${rowY + 26}" class="sans" style="font-size:15px;font-weight:600;fill:${T.text};letter-spacing:-.01em">${esc(sentence)}</text>
</g>`;

  // 1. Weekly rhythm (Monday first)
  const order = [1, 2, 3, 4, 5, 6, 0];
  const wmax = Math.max(...c.weekday, 1);
  const peakDay = c.weekday.indexOf(Math.max(...c.weekday));
  const bw = 22, bgap = (colW - 7 * bw) / 6, barTop = rowY + 46, barBot = rowY + 98;
  const rhythm = order.map((d, i) => {
    const h = Math.max(((barBot - barTop) * c.weekday[d]) / wmax, 3);
    const bx = colX[0] + i * (bw + bgap);
    const hot = d === peakDay;
    return `<rect x="${bx.toFixed(1)}" y="${(barBot - h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="5" fill="${hot ? 'url(#hotBar)' : 'url(#bar)'}" class="up" ${delay(1 + i * 0.06)}/>
<text x="${(bx + bw / 2).toFixed(1)}" y="${barBot + 18}" text-anchor="middle" class="meta" style="${hot ? `fill:${T.text}` : ''}">${DAYS[d]}</text>`;
  }).join('\n');

  // 2. Languages: top three, ranked bars, one hue
  const langs = data.languages.filter((l) => l.name !== 'Other').slice(0, 3);
  const lmax = Math.max(...langs.map((l) => l.pct), 1);
  const langSvg = langs.map((l, i) => {
    const ly = rowY + 54 + i * 25;
    const track = colW;
    const w = Math.max((track * l.pct) / lmax, 4);
    return `<text x="${colX[1]}" y="${ly}" class="sans" style="font-size:12.5px;fill:${T.text}">${esc(l.name)}</text>
<text x="${colX[1] + colW}" y="${ly}" text-anchor="end" class="meta" style="fill:${T.text}">${l.pct.toFixed(0)}%</text>
<rect x="${colX[1]}" y="${ly + 7}" width="${track.toFixed(1)}" height="4" rx="2" fill="${T.panel}"/>
<rect x="${colX[1]}" y="${ly + 7}" width="${w.toFixed(1)}" height="4" rx="2" fill="${i === 0 ? 'url(#langG)' : T.accentStrong}" class="grow" ${delay(1.1 + i * 0.08)}/>`;
  }).join('\n');

  // 3. Consistency ring
  const pct = c.totalDays ? (c.activeDays / c.totalDays) * 100 : 0;
  const rr = 29, rcx = colX[2] + rr + 4, rcy = rowY + 74;
  const consistency = `<circle cx="${rcx}" cy="${rcy}" r="${rr}" fill="none" stroke="${T.panel}" stroke-width="7"/>
<circle cx="${rcx}" cy="${rcy}" r="${rr}" fill="none" stroke="url(#ringG)" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="${pct.toFixed(1)} 100" transform="rotate(-90 ${rcx} ${rcy})" class="ring"/>
<text x="${rcx}" y="${rcy + 5}" text-anchor="middle" class="sans" style="font-size:15px;font-weight:600;fill:${T.text}">${Math.round(pct)}%</text>
<g class="fade" ${delay(1.2)}>
  <text x="${rcx + rr + 20}" y="${rcy - 12}" class="meta">of ${c.totalDays} days tracked</text>
  <text x="${rcx + rr + 20}" y="${rcy + 6}" class="meta">${fmt(c.avgPerActiveDay)} per active day</text>
  <text x="${rcx + rr + 20}" y="${rcy + 24}" class="meta">best day ${fmt(c.best.count)} · ${shortDate(c.best.date)}</text>
</g>`;

  const css = `
    .area{animation:fade 1s .9s ease both}
    .up{transform-box:fill-box;transform-origin:bottom;animation:up .6s cubic-bezier(.2,.7,.2,1) both}
    @keyframes up{from{transform:scaleY(0)}}
    .ring{animation:ring 1.4s 1.1s cubic-bezier(.65,0,.35,1) both}
    @keyframes ring{from{stroke-dasharray:0 100}}
    .pop{transform-box:fill-box;transform-origin:center;animation:pop .5s 1.9s cubic-bezier(.3,1.6,.5,1) both}
    @keyframes pop{from{transform:scale(0)}}`;

  const body = `
<defs>
  ${brandGradient('lineG', L, R, 'gradientUnits="userSpaceOnUse"')}
  ${brandGradient('langG', colX[1], colX[1] + colW, 'gradientUnits="userSpaceOnUse"')}
  <linearGradient id="ringG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.accent}"/><stop offset="1" stop-color="${T.signal}"/></linearGradient>
  <linearGradient id="fillG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${T.accentStrong}" stop-opacity=".38"/><stop offset="1" stop-color="${T.accentStrong}" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="bar" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${T.accentStrong}" stop-opacity=".55"/><stop offset="1" stop-color="${T.accentStrong}"/></linearGradient>
  <linearGradient id="hotBar" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${T.accent}"/><stop offset="1" stop-color="${T.signal}"/></linearGradient>
  <filter id="glow" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>
<g class="rise">
  ${kicker(PAD, PAD + 8, 'ANALYTICS · PAST 12 MONTHS')}
  <text x="${PAD}" y="${PAD + 38}" class="title">Contribution activity</text>
</g>
<g class="rise" ${delay(0.1)}>
  <text x="${R}" y="${PAD + 26}" text-anchor="end" class="sans" style="font-size:34px;font-weight:600;fill:${T.text};letter-spacing:-.03em">${fmt(c.total)}</text>
  <text x="${R}" y="${PAD + 46}" text-anchor="end" class="meta">contributions · ${fmt(avg)} / week avg</text>
</g>
${grid}
${months}
<path d="${line} L${R},${bot} L${L},${bot} Z" fill="url(#fillG)" class="area"/>
<path d="${line}" pathLength="1" class="draw" fill="none" stroke="url(#lineG)" stroke-width="5" stroke-opacity=".45" filter="url(#glow)"/>
<path d="${line}" pathLength="1" class="draw" fill="none" stroke="url(#lineG)" stroke-width="2" stroke-linejoin="round"/>
<g class="fade" ${delay(1.6)}>
  <line x1="${L}" x2="${R}" y1="${y(avg).toFixed(1)}" y2="${y(avg).toFixed(1)}" stroke="${T.muted}" stroke-opacity=".55" stroke-dasharray="2 5"/>
  <text x="${L + 6}" y="${(y(avg) - 7).toFixed(1)}" class="meta">avg ${fmt(avg)} / week</text>
</g>
<g class="pop"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${T.signal}" stroke="${T.bg}" stroke-width="2"/></g>
${peakSvg}
<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="3.5" fill="${T.signal}" class="fade" ${delay(1.9)}/>
<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="3.5" fill="${T.signal}" class="pulse"/>

<line x1="${PAD}" x2="${W - PAD}" y1="${rowY - 30}" y2="${rowY - 30}" stroke="${T.line}"/>
${insight(0, 'WEEKLY RHYTHM', `Busiest on ${DAY_NAMES[peakDay]}s`)}
${insight(1, 'TOP LANGUAGES', `${langs[0]?.name ?? '—'} leads at ${langs[0] ? langs[0].pct.toFixed(0) : 0}%`)}
${insight(2, 'CONSISTENCY', `${fmt(c.activeDays)} active days`)}
${rhythm}
${langSvg}
${consistency}`;

  return svgDoc({
    w: W, h: H, css, body,
    title: 'Contribution analytics, past 12 months',
    desc: `${fmt(c.total)} contributions, ${fmt(avg)} per week on average; peak ${fmt(weeks[peakI].count)} in the week of ${weeks[peakI].start}. Busiest on ${DAY_NAMES[peakDay]}s. Top languages: ${langs.map((l) => `${l.name} ${l.pct.toFixed(0)}%`).join(', ')}. Active on ${Math.round(pct)}% of days.`,
  });
}
