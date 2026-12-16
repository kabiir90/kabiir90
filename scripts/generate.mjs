// Entry point: node scripts/generate.mjs
// Collects GitHub data, writes animated SVG cards to assets/ and the dashboard
// data to docs/data.json. If collection fails, nothing is overwritten.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.mjs';
import { collect } from './data.mjs';
import { hero, analytics } from './charts.mjs';
import { stack } from './cards.mjs';
import { embedFonts } from './fonts.mjs';
import { THEMES } from './theme.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Local dev: every successful fetch is cached; `--offline` re-renders from it
// without spending API rate limit.
const CACHE = join(root, '.cache', 'profile-data.json');

async function main() {
  let data;
  if (process.argv.includes('--offline')) {
    data = JSON.parse(await readFile(CACHE, 'utf8'));
  } else {
    data = await collect(config);
    await mkdir(dirname(CACHE), { recursive: true });
    await writeFile(CACHE, JSON.stringify(data));
  }

  const fontCache = join(root, '.cache', 'fonts');
  const withFonts = (svg, families) => embedFonts(svg, families, { cacheDir: fontCache });
  const files = {};
  for (const T of Object.values(THEMES)) {
    files[`assets/hero-${T.mode}.svg`] = await withFonts(hero(data, config, T), ['sans', 'mono']);
    files[`assets/stack-${T.mode}.svg`] = await withFonts(stack(config, T), ['sans', 'mono']);
    files[`assets/analytics-${T.mode}.svg`] = await withFonts(analytics(data, T), ['sans', 'mono']);
  }

  files['docs/data.json'] = JSON.stringify({
    generatedAt: data.generatedAt,
    user: data.user,
    calendar: data.calendar,
    languages: data.languages,
  }, null, 2) + '\n';

  for (const [rel, content] of Object.entries(files)) {
    const path = join(root, rel);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
    console.log(`✓ ${rel} (${(content.length / 1024).toFixed(1)} KB)`);
  }
  const c = data.calendar;
  console.log(`\n${c.total} contributions · ${c.activeDays}/${c.totalDays} active days · streak ${c.current} (longest ${c.longest})`);
}

main().catch((err) => {
  console.error(`✗ generation failed: ${err.message}`);
  process.exit(1);
});
