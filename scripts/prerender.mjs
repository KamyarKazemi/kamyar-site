// Pre-renders every page of the built site, so a crawler or a link preview reads the real page instead of an empty one.
//
// Runs last in `npm run build`, after the site's own build and the server build (vite.ssr.config.ts). For each page it writes an
// HTML file with that page's own head (title, description, canonical, hreflang, link previews, structured data) and its markup.
// In the browser the home page is as it was: a one-line script marks the page as having JavaScript, the pre-rendered markup stays
// hidden, and the site draws itself, gate, intro, sounds and all. The pages people come to read (the case study, the blog) are on
// screen from the first paint, and the app takes over in place. Also writes 404.html, sitemap.xml and robots.txt.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const server = join(dist, '.ssr', 'entry-server.js');
const { render, pages, missing, headHtml, unpaired, SITE_URL } = await import(pathToFileURL(server).href);

// what the components look for in a browser while they render. Set after the import on purpose: the motion libraries check for a
// browser when they load, and must load as they would on a server. A returning visitor is assumed, so the home page renders the site
// itself rather than the first-visit gate.
const store = new Map([['kk-seen', '1']]);
globalThis.window ??= globalThis;
globalThis.matchMedia ??= () => ({ matches: false, media: '', addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
globalThis.localStorage ??= { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, String(v)), removeItem: (k) => void store.delete(k) };

// the notes to whoever works on the site stay in the source
const template = (await readFile(join(dist, 'index.html'), 'utf8')).replace(/\s*<!--[\s\S]*?-->/g, '');
const manifest = JSON.parse(await readFile(join(dist, '.vite', 'manifest.json'), 'utf8'));
// the pre-rendered markup is for readers without JavaScript; with it, the page is drawn by the site as it always was
const boot = '<script>document.documentElement.classList.add("kk-js")</script><style>.kk-js #root>[data-pre]{display:none}</style>';

/** The styles and code a page downloads on its own, linked from its HTML so they arrive with it: the styles before the first paint. */
function own(chunk) {
  const css = new Set(), js = new Set(), entry = Object.values(manifest).find((c) => c.isEntry);
  const had = new Set([entry.file, ...(entry.imports ?? []).map((k) => manifest[k].file)]);
  const walk = (key) => {
    const c = manifest[key];
    if (!c || js.has(c.file) || had.has(c.file)) return;
    js.add(c.file); (c.css ?? []).forEach((f) => css.add(f)); (c.imports ?? []).forEach(walk);
  };
  walk(chunk);
  if (!js.size) throw new Error(`${chunk} is not in the build's manifest`);
  return [...[...css].map((f) => `<link rel="stylesheet" crossorigin href="/${f}">`), ...[...js].map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`)].join('\n    ');
}

function page(meta, html) {
  const dir = meta.lang === 'fa' ? 'rtl' : 'ltr';
  return template
    .replace(/<html[^>]*>/, `<html lang="${meta.lang}" dir="${dir}">`)
    .replace(/\s*<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    ${boot}`)
    .replace('</head>', () => `    ${meta.chunk ? `${own(meta.chunk)}\n    ` : ''}${headHtml(meta)}\n  </head>`)
    .replace('<div id="root"></div>', () => (meta.reading ? `<div data-pre="show">${html}</div>\n    <div id="root"></div>` : `<div id="root"><div data-pre>${html}</div></div>`));
}

// with clean URLs on, Vercel serves /en/blog from en/blog.html
const fileFor = (path) => join(dist, path === '/' ? 'index.html' : `${path.slice(1)}.html`);
// every published post is there in both languages, so neither site ever shows a post in the other's language
const alone = unpaired();
if (alone.length) throw new Error(`published in one language only (add the other one in src/content/blog/posts, or mark it draft): ${alone.map((p) => `${p.lang}/${p.slug}`).join(', ')}`);

const all = pages();
for (const meta of all) {
  const file = fileFor(meta.path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, page(meta, render(meta.path)));
}

// the page for an address that does not exist, served with a real 404 status
await writeFile(join(dist, '404.html'), page(missing('fa'), render('/404')));

const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const listed = all.filter((m) => !m.noindex);
await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${listed.map((m) => {
  const alts = Object.entries(m.alternates);
  const links = alts.length > 1 ? alts.map(([l, p]) => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${xml(SITE_URL + p)}"/>`).join('') : '';
  const mod = m.modified ? `\n    <lastmod>${m.modified}</lastmod>` : '';
  return `  <url>\n    <loc>${xml(SITE_URL + m.path)}</loc>${mod}${links}\n  </url>`;
}).join('\n')}
</urlset>
`);
await writeFile(join(dist, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`);

for (const dir of ['.ssr', '.vite']) await rm(join(dist, dir), { recursive: true, force: true });
console.log(`pre-rendered ${all.length} pages and 404.html; sitemap lists ${listed.length}`);
