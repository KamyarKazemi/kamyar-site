// Draws the share images (1200 × 630) a link preview shows, one for each page in src/seo/pages.ts, drafts included, in the site's
// look: the concrete wall, a red block, the title in Lalezar with the ink edge, a typed kicker. Commit public/og/ afterwards.
//   npm run og
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServer } from 'vite';
const { launch } = await import(pathToFileURL('C:/mydesk/Desktop/video-pipeline/video-projects/okala/scripts/_pw.mjs').href);

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { pages, drafts } = await vite.ssrLoadModule('/src/seo/pages.ts');
const all = [...pages(), ...drafts()];
await vite.close();

const file = (p) => pathToFileURL(resolve(p)).href;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const vazir = (set) => file(`node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-${set}-wght-normal.woff2`);

const card = (p) => {
  const fa = p.lang === 'fa', home = p.kicker === 'PORTFOLIO', [head, tail = ''] = p.title.split(' | ');
  // the home page's title is the name itself: under it go the services instead of the name again
  const title = p.kicker === 'BLOG' ? head.split(': ')[0] : head, size = title.length > 60 ? 54 : title.length > 34 ? 72 : title.length > 16 ? 96 : 132;
  const under = home ? esc(tail) : p.kicker === 'BLOG' ? esc(head.split(': ')[1] ?? '') : '';
  return `<!doctype html><html lang="${p.lang}" dir="${fa ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
@font-face { font-family: Lalezar; src: url('${file('public/fonts/Lalezar-Regular.woff2')}'); }
@font-face { font-family: Typed; src: url('${file('public/fonts/courier-prime-700.woff2')}'); font-weight: 700; }
@font-face { font-family: Vazir; src: url('${vazir('arabic')}'); font-weight: 100 900; }
@font-face { font-family: Vazir; src: url('${vazir('latin')}'); font-weight: 100 900; unicode-range: U+0000-00FF; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; background: #d2d1cc url('${file('public/tex/wall.webp')}') 0 0 / 1024px; font-family: Vazir; color: #181614; position: relative; }
.block { position: absolute; inset-block: 0; inset-inline-end: 0; width: 190px; background: #ce261e url('${file('public/tex/ink-red.webp')}') 0 0 / 512px; border-inline-start: 3px solid #181614; }
.in { position: absolute; inset-block: 64px; inset-inline: 76px 250px; display: flex; flex-direction: column; justify-content: center; gap: 28px; }
.k { font: 700 26px Typed; letter-spacing: .1em; color: #ce261e; }
[lang=fa] .k { font: 800 28px Vazir; letter-spacing: 0; }
h1 { font: 400 ${size}px / 1.2 Lalezar; color: #f6f3ec; -webkit-text-stroke: .1em #181614; paint-order: stroke fill; text-shadow: .045em .07em 0 #2b2420; text-wrap: balance; }
.n { font-weight: 900; font-size: 32px; line-height: 1.5; }
</style></head><body><i class="block"></i><div class="in"><p class="k">${esc(p.kicker)}</p><h1>${esc(title)}</h1><p class="n">${under || (fa ? 'کامیار کاظمی' : 'Kamyar Kazemi')}</p></div></body></html>`;
};

mkdirSync('public/og', { recursive: true });
const browser = await launch(), page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const p of all) {
  // from a file, so the card may load the site's fonts and textures from disk
  const html = join(tmpdir(), 'kk-og-card.html');
  writeFileSync(html, card(p));
  await page.goto(pathToFileURL(html).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join('public', p.image.slice(1)), type: 'jpeg', quality: 84 });
  console.log(p.image);
}
await browser.close();
process.exit(0);
