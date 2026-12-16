// Fetches public GitHub data and turns it into the stats every card uses.
// Sources: the public contribution calendar (no token needed) and the REST API
// (GITHUB_TOKEN is used when present for a higher rate limit).

const UA = 'profile-analytics-generator';

async function request(url, { json = true, attempts = 3 } = {}) {
  const headers = { 'User-Agent': UA };
  if (json) {
    headers.Accept = 'application/vnd.github+json';
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
      return json ? res.json() : res.text();
    } catch (err) {
      lastErr = err;
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, 1000 * 2 ** i));
    }
  }
  throw lastErr;
}

const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];

export function parseCalendar(html) {
  const cells = new Map();
  for (const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]*"[^>]*>/g)) {
    cells.set(attr(tag, 'id'), { date: attr(tag, 'data-date'), level: Number(attr(tag, 'data-level') ?? 0), count: 0 });
  }
  for (const [, forId, label] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const cell = cells.get(forId);
    const n = label.match(/^([\d,]+) contributions?/);
    if (cell && n) cell.count = Number(n[1].replace(/,/g, ''));
  }
  const days = [...cells.values()].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date ?? ''));
  days.sort((a, b) => a.date.localeCompare(b.date));
  if (days.length < 300) throw new Error(`Calendar parse looks wrong: only ${days.length} days found. GitHub may have changed its markup.`);
  return days;
}

const dayOfWeek = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay(); // 0 = Sunday

function streaks(days, today) {
  // Today does not break the current streak until it is over.
  const upto = days.filter((d) => d.date <= today);
  let i = upto.length - 1;
  if (i >= 0 && upto[i].date === today && upto[i].count === 0) i--;
  let current = 0;
  for (; i >= 0 && upto[i].count > 0; i--) current++;

  let longest = 0, run = 0, end = null, bestEnd = null;
  for (const d of upto) {
    if (d.count > 0) { run++; end = d.date; if (run > longest) { longest = run; bestEnd = end; } } else run = 0;
  }
  return { current, longest, longestEnd: bestEnd };
}

export function computeCalendarStats(days, today) {
  const total = days.reduce((s, d) => s + d.count, 0);
  const active = days.filter((d) => d.count > 0);
  const best = days.reduce((b, d) => (d.count > b.count ? d : b), days[0]);

  // Weeks follow GitHub's calendar columns (Sunday start).
  const weeks = [];
  for (const d of days) {
    if (!weeks.length || dayOfWeek(d.date) === 0) weeks.push({ start: d.date, count: 0, days: [] });
    const w = weeks[weeks.length - 1];
    w.count += d.count;
    w.days.push(d);
  }

  const weekday = Array(7).fill(0);
  for (const d of days) weekday[dayOfWeek(d.date)] += d.count;

  const monthMap = new Map();
  for (const d of days) monthMap.set(d.date.slice(0, 7), (monthMap.get(d.date.slice(0, 7)) ?? 0) + d.count);
  const months = [...monthMap].map(([month, count]) => ({ month, count }));

  return {
    total,
    activeDays: active.length,
    totalDays: days.length,
    avgPerActiveDay: active.length ? total / active.length : 0,
    best: { date: best.date, count: best.count },
    ...streaks(days, today),
    weeks: weeks.map(({ start, count }) => ({ start, count })),
    weekday, // index 0 = Sunday
    months,
    range: { from: days[0].date, to: days[days.length - 1].date },
  };
}

export function computeLanguages(langMaps, { exclude = [], max = 6 } = {}) {
  const totals = new Map();
  for (const m of langMaps) for (const [k, v] of Object.entries(m)) if (!exclude.includes(k)) totals.set(k, (totals.get(k) ?? 0) + v);
  const sum = [...totals.values()].reduce((a, b) => a + b, 0) || 1;
  const sorted = [...totals].sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, max).map(([name, bytes]) => ({ name, bytes, pct: (bytes / sum) * 100 }));
  const rest = sorted.slice(max).reduce((s, [, b]) => s + b, 0);
  if (rest > 0) top.push({ name: 'Other', bytes: rest, pct: (rest / sum) * 100 });
  return top;
}

export async function collect({ username, excludeLanguages, maxLanguages }) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  const [html, user, reposAll] = await Promise.all([
    request(`https://github.com/users/${username}/contributions`, { json: false }),
    request(`https://api.github.com/users/${username}`),
    request(`https://api.github.com/users/${username}/repos?per_page=100&type=owner&sort=pushed`),
  ]);

  const repos = reposAll.filter((r) => !r.fork);
  const langMaps = await Promise.all(repos.map((r) => request(r.languages_url).catch(() => ({}))));
  const days = parseCalendar(html);

  return {
    generatedAt: now.toISOString(),
    user: {
      login: user.login,
      name: user.name,
      location: user.location,
      publicRepos: user.public_repos,
      followers: user.followers,
      createdAt: user.created_at,
    },
    calendar: computeCalendarStats(days, today),
    days: days.map(({ date, count, level }) => ({ date, count, level })),
    languages: computeLanguages(langMaps, { exclude: excludeLanguages, max: maxLanguages }),
    repos: repos.map((r) => ({
      name: r.name,
      url: r.html_url,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count,
      pushedAt: r.pushed_at,
    })),
    stars: repos.reduce((s, r) => s + r.stargazers_count, 0),
  };
}
