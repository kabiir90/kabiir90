// Embeds web fonts into an SVG so they render inside GitHub's <img> sandbox,
// which blocks external font URLs. Each family is requested from Google Fonts
// subset to only the characters the card uses, so a face costs a few KB.
// Fonts: Geist, Geist Mono, Instrument Serif — all SIL Open Font License 1.1.
// On any failure the card keeps its system-font fallbacks; nothing breaks.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const FAMILIES = {
  sans: { name: 'Geist', query: 'Geist:wght@400;500;600;700' },
  mono: { name: 'Geist Mono', query: 'Geist+Mono:wght@400;500;600' },
  serif: { name: 'Instrument Serif', query: 'Instrument+Serif:ital@0;1' },
};

// A modern UA makes Google Fonts answer with woff2.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };

export function textOf(svg) {
  const chars = new Set();
  for (const [, inner] of svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)) {
    const plain = inner.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ENTITIES[e]);
    for (const ch of plain) if (ch.trim()) chars.add(ch);
  }
  return [...chars].sort().join('');
}

async function cached(cacheDir, key, produce) {
  const file = join(cacheDir, `${createHash('sha1').update(key).digest('hex')}.txt`);
  try { return await readFile(file, 'utf8'); } catch { /* not cached yet */ }
  const value = await produce();
  await mkdir(cacheDir, { recursive: true });
  await writeFile(file, value);
  return value;
}

async function faceCss(family, text, cacheDir) {
  const url = `https://fonts.googleapis.com/css2?family=${family.query}&text=${encodeURIComponent(text)}&display=block`;
  return cached(cacheDir, url, async () => {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`fonts ${res.status}`);
    const css = await res.text();

    // Variable fonts list one URL per weight; merge them into one weight range.
    const faces = new Map();
    for (const block of css.split('@font-face').slice(1)) {
      const src = block.match(/url\((https:[^)]+)\)/)?.[1];
      const style = block.match(/font-style:\s*(\w+)/)?.[1] ?? 'normal';
      const weight = Number(block.match(/font-weight:\s*(\d+)/)?.[1] ?? 400);
      if (!src) continue;
      const f = faces.get(src) ?? { style, min: weight, max: weight };
      f.min = Math.min(f.min, weight); f.max = Math.max(f.max, weight);
      faces.set(src, f);
    }
    const out = [];
    for (const [src, f] of faces) {
      const r = await fetch(src, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15_000) });
      if (!r.ok) throw new Error(`font file ${r.status}`);
      const b64 = Buffer.from(await r.arrayBuffer()).toString('base64');
      out.push(`@font-face{font-family:'${family.name}';font-style:${f.style};font-weight:${f.min === f.max ? f.min : `${f.min} ${f.max}`};src:url(data:font/woff2;base64,${b64}) format('woff2')}`);
    }
    return out.join('');
  });
}

export async function embedFonts(svg, families, { cacheDir }) {
  const text = textOf(svg);
  if (!text) return svg;
  try {
    const css = (await Promise.all(families.map((k) => faceCss(FAMILIES[k], text, cacheDir)))).join('');
    return svg.replace('<style>', `<style>${css}`);
  } catch (err) {
    console.warn(`! fonts not embedded (${err.message}); using system fallbacks`);
    return svg;
  }
}
