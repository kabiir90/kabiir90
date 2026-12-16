// Renders docs/data.json (written by scripts/generate.mjs) with Chart.js.
(() => {
  'use strict';

  const css = getComputedStyle(document.documentElement);
  const v = (name) => css.getPropertyValue(name).trim();
  const C = {
    text: v('--text'), muted: v('--muted'), grid: v('--grid'), line: v('--line'), bg: v('--bg'),
    accent: v('--accent'), accentStrong: v('--accent-strong'), signal: v('--signal'),
  };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const nf = new Intl.NumberFormat('en-US');
  const fmt = (n) => nf.format(Math.round(n));
  const shortDate = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
  const $ = (id) => document.getElementById(id);
  const charts = {}; // live Chart instances, destroyed before a re-render
  let weeklySlice = [];

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, val] of Object.entries(attrs)) node.setAttribute(k, val);
    for (const c of children) node.append(c);
    return node;
  }

  function table(target, headers, rows) {
    const thead = el('thead', {}, el('tr', {}, ...headers.map((h) => el('th', { scope: 'col' }, h))));
    const tbody = el('tbody', {}, ...rows.map((r) => el('tr', {}, ...r.map((c) => el('td', {}, String(c))))));
    $(target).replaceChildren(el('table', {}, thead, tbody));
  }

  function baseOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 900, easing: 'easeOutQuart' },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: C.bg, borderColor: C.line, borderWidth: 1, titleColor: C.text, bodyColor: C.text,
          padding: 10, displayColors: false, titleFont: { family: 'ui-monospace, Consolas, monospace' },
        },
      },
      scales: {
        x: { grid: { display: false }, border: { color: C.line }, ticks: { color: C.muted, maxRotation: 0, autoSkipPadding: 16 } },
        y: { beginAtZero: true, grid: { color: C.grid }, border: { display: false }, ticks: { color: C.muted, maxTicksLimit: 5 } },
      },
    };
  }

  function renderKpis(d) {
    const c = d.calendar;
    const items = [
      ['Contributions', fmt(c.total), 'past year'],
      ['Active days', fmt(c.activeDays), `of ${c.totalDays}`],
      ['Current streak', fmt(c.current), c.current === 1 ? 'day' : 'days'],
      ['Longest streak', fmt(c.longest), c.longest === 1 ? 'day' : 'days'],
      ['Best day', fmt(c.best.count), shortDate(c.best.date)],
      ['Public repos', fmt(d.user.publicRepos), ''],
    ];
    const kpis = $('kpis');
    kpis.replaceChildren(...items.map(([k, val, unit]) => el('div', { class: 'kpi' }, el('dt', {}, k), el('dd', {}, val, el('span', {}, unit)))));
    kpis.setAttribute('aria-busy', 'false');
  }

  function renderWeekly(weeks) {
    const ctx = $('c-weekly').getContext('2d');
    const fill = ctx.createLinearGradient(0, 0, 0, 300);
    fill.addColorStop(0, `${C.accent}38`); // accent at ~22% alpha
    fill.addColorStop(1, `${C.accent}00`);
    const opts = baseOptions();
    opts.plugins.tooltip.callbacks = {
      title: (items) => `Week of ${shortDate(weeklySlice[items[0].dataIndex].start)}`,
      label: (item) => `${fmt(item.parsed.y)} contributions`,
    };
    weeklySlice = weeks;
    charts.weekly = new Chart(ctx, {
      type: 'line',
      data: {
        labels: weeks.map((w) => `${MONTHS[Number(w.start.slice(5, 7)) - 1]} ${Number(w.start.slice(8, 10))}`),
        datasets: [{
          data: weeks.map((w) => w.count), borderColor: C.accent, backgroundColor: fill, fill: true, borderWidth: 2,
          cubicInterpolationMode: 'monotone', pointRadius: 0, pointHoverRadius: 5,
          pointHoverBackgroundColor: C.signal, pointHoverBorderColor: C.bg, pointHoverBorderWidth: 2,
        }],
      },
      options: opts,
    });
    table('t-weekly', ['Week starting', 'Contributions'], weeks.map((w) => [w.start, fmt(w.count)]));
    charts.allWeeks = weeks;
    document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.range === 'all')));
  }

  // Bound once; reads whatever data the last render stored.
  const rangeButtons = document.querySelectorAll('.seg button');
  rangeButtons.forEach((btn) => btn.addEventListener('click', () => {
    const chart = charts.weekly, weeks = charts.allWeeks;
    if (!chart || !weeks) return;
    const n = btn.dataset.range === 'all' ? weeks.length : Number(btn.dataset.range);
    weeklySlice = weeks.slice(-n);
    chart.data.labels = weeklySlice.map((w) => `${MONTHS[Number(w.start.slice(5, 7)) - 1]} ${Number(w.start.slice(8, 10))}`);
    chart.data.datasets[0].data = weeklySlice.map((w) => w.count);
    chart.update();
    rangeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  }));

  function bar(canvasId, labels, values, { horizontal = false, highlightMax = true, unit = 'contributions', suffix = '' } = {}) {
    const max = Math.max(...values);
    const opts = baseOptions();
    if (horizontal) {
      opts.indexAxis = 'y';
      opts.scales = { x: { ...opts.scales.y, ticks: { color: C.muted, callback: (v) => `${v}${suffix}` } }, y: { ...opts.scales.x, grid: { display: false }, ticks: { color: C.muted, autoSkip: false } } };
    }
    opts.plugins.tooltip.callbacks = { label: (item) => `${horizontal ? item.parsed.x.toFixed(1) : fmt(item.parsed.y)}${suffix} ${unit}` };
    return new Chart($(canvasId), {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: values.map((x) => (highlightMax && x === max ? C.signal : C.accentStrong)),
          borderRadius: 4, borderSkipped: 'start', maxBarThickness: 28, categoryPercentage: 0.8, barPercentage: 0.9,
        }],
      },
      options: opts,
    });
  }

  function render(d) {
    const c = d.calendar;
    $('synced').textContent = `Synced ${shortDate(d.generatedAt.slice(0, 10))} · covers ${shortDate(c.range.from)} – ${shortDate(c.range.to)}`;
    renderKpis(d);
    renderWeekly(c.weeks);

    const order = [1, 2, 3, 4, 5, 6, 0];
    charts.weekday = bar('c-weekday', order.map((i) => DAYS[i]), order.map((i) => c.weekday[i]));
    table('t-weekday', ['Day', 'Contributions'], order.map((i) => [DAYS[i], fmt(c.weekday[i])]));

    const monthLabel = (m) => `${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(2, 4)}`;
    charts.months = bar('c-months', c.months.map((m) => monthLabel(m.month)), c.months.map((m) => m.count));
    table('t-months', ['Month', 'Contributions'], c.months.map((m) => [monthLabel(m.month), fmt(m.count)]));

    charts.langs = bar('c-langs', d.languages.map((l) => l.name), d.languages.map((l) => +l.pct.toFixed(1)), { horizontal: true, unit: 'of code', suffix: '%' });
    table('t-langs', ['Language', 'Share'], d.languages.map((l) => [l.name, `${l.pct.toFixed(1)}%`]));
  }

  async function load() {
    $('error').hidden = true;
    $('synced').textContent = 'Loading data…';
    try {
      if (typeof Chart === 'undefined') throw new Error('The chart library did not load. Check your connection or content blockers.');
      const res = await fetch('data.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`Server answered ${res.status}.`);
      const data = await res.json();
      for (const ch of Object.values(charts)) if (ch instanceof Chart) ch.destroy();
      Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
      Chart.defaults.color = C.muted;
      render(data);
    } catch (err) {
      $('synced').textContent = '';
      $('error-msg').textContent = err.message;
      $('error').hidden = false;
    }
  }

  $('retry').addEventListener('click', load);
  load();
})();
