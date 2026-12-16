// Entry point: node scripts/generate.mjs
// Collects GitHub data, writes animated SVG cards to assets/ and the dashboard
// data to docs/data.json. If collection fails, nothing is overwritten.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.mjs';
import { collect } from './data.mjs';
import { overview, activity, heatmap, languages, consistency } from './charts.mjs';
import { capabilities, stack, projectCard } from './cards.mjs';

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

  const files = {
    'assets/overview.svg': overview(data, config),
    'assets/activity.svg': activity(data),
    'assets/calendar.svg': heatmap(data),
    'assets/languages.svg': languages(data),
    'assets/consistency.svg': consistency(data),
    'assets/capabilities.svg': capabilities(config),
    'assets/stack.svg': stack(config),
  };

  config.featured.forEach(({ repo, blurb }, i) => {
    const r = data.repos.find((x) => x.name === repo);
    if (!r) return console.warn(`! featured repo not found or not public: ${repo}`);
    files[`assets/projects/${repo.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.svg`] = projectCard(r, blurb, i);
  });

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
