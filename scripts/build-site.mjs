// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme, plus blank-<theme>.html
//   site/shots/<theme>-1.jpg and -2.jpg   pages 1 and 2 of the showcase character per theme
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheet, renderBlank } from '../skills/charsheet-md/scripts/lib/render.mjs';
import { validate } from '../skills/charsheet-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/charsheet-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/charsheet-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderSheet(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
for (const theme of THEME_IDS) {
  const out = path.join(exDir, `blank-${theme}.html`);
  writeFileSync(out, renderBlank({}, { theme }));
  pages.push({ out, name: 'blank', theme });
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  const showcase = 'wren-ashdown';
  await withBrowser(async ({ page, open }) => {
    for (const p of pages.filter((x) => x.name === showcase)) {
      await open(p.out);
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${p.out}: the text does not fit the page`);
      const sheets = await page.$$('.page');
      for (let i = 0; i < sheets.length; i++) {
        await sheets[i].screenshot({ path: path.join(shotDir, `${p.theme}-${i + 1}.jpg`), type: 'jpeg', quality: 84 });
      }
      console.log(`shot site/shots/${p.theme}-1.jpg and -2.jpg`);
    }
  }, { viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
}
