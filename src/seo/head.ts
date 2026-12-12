import { absolute, type PageMeta } from './pages';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const locale = { fa: 'fa_IR', en: 'en_US' } as const;

/** The tags one page puts in its head, after its title: canonical, hreflang, link previews and structured data. */
function tags(m: PageMeta): [string, Record<string, string>][] {
  const out: [string, Record<string, string>][] = [
    ['meta', { name: 'description', content: m.description }],
  ];
  // a page kept out of search names no address of its own
  out.push(m.noindex ? ['meta', { name: 'robots', content: 'noindex' }] : ['link', { rel: 'canonical', href: absolute(m.path) }]);
  const alts = Object.entries(m.alternates);
  if (alts.length > 1) {
    for (const [lang, path] of alts) out.push(['link', { rel: 'alternate', hreflang: lang, href: absolute(path!) }]);
    out.push(['link', { rel: 'alternate', hreflang: 'x-default', href: absolute(m.alternates.fa ?? m.path) }]);
  }
  out.push(
    ['meta', { property: 'og:type', content: m.type }],
    ['meta', { property: 'og:site_name', content: 'Kamyar Kazemi' }],
    ['meta', { property: 'og:title', content: m.title }],
    ['meta', { property: 'og:description', content: m.description }],
    ['meta', { property: 'og:url', content: absolute(m.path) }],
    ['meta', { property: 'og:image', content: absolute(m.image) }],
    ['meta', { property: 'og:image:alt', content: m.imageAlt }],
    ['meta', { property: 'og:locale', content: locale[m.lang] }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  );
  if (m.published) out.push(['meta', { property: 'article:published_time', content: m.published }]);
  if (m.modified) out.push(['meta', { property: 'article:modified_time', content: m.modified }]);
  return out;
}

/** The head as HTML, for the pre-rendered pages. Every tag is marked, so a page can swap them for its own in the browser. */
export function headHtml(m: PageMeta): string {
  const lines = [`<title>${esc(m.title)}</title>`];
  for (const [tag, attrs] of tags(m)) lines.push(`<${tag} data-seo ${Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')}>`);
  for (const ld of m.jsonLd) lines.push(`<script type="application/ld+json" data-seo>${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  return lines.join('\n    ');
}

/**
 * The same head, put in place in the browser when a page is reached by a link inside the site. Returns a function that puts back
 * what was there before, for when the page is left.
 */
export function applyHead(m: PageMeta): () => void {
  const head = document.head, title = document.title;
  const old = [...head.querySelectorAll('[data-seo], meta[name="description"]')];
  old.forEach((el) => el.remove());
  document.title = m.title;
  const added: Element[] = [];
  for (const [tag, attrs] of tags(m)) {
    const el = document.createElement(tag);
    el.setAttribute('data-seo', '');
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    head.appendChild(el); added.push(el);
  }
  for (const ld of m.jsonLd) {
    const el = document.createElement('script');
    el.type = 'application/ld+json'; el.setAttribute('data-seo', ''); el.textContent = JSON.stringify(ld);
    head.appendChild(el); added.push(el);
  }
  return () => { added.forEach((el) => el.remove()); old.forEach((el) => head.appendChild(el)); document.title = title; };
}
