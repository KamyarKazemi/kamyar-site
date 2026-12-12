import { atarinaji } from '../content/atarinaji';
import { blogCopy } from '../content/blog/copy';
import { blogPath, postPath, posts, postsIn, translationOf, type Post } from '../content/blog';
import { copy, links, type Lang } from '../content/site';

/**
 * Where the site lives. Set VITE_SITE_URL in Vercel (Settings → Environment Variables) once the own domain is connected, and every
 * canonical address, hreflang pair, sitemap entry and link preview follows it on the next deploy.
 */
export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || 'https://portfolio-wine-rho-76.vercel.app').replace(/\/+$/, '');
export const absolute = (path: string): string => SITE_URL + (path === '/' ? '/' : path);

/** Everything the head of one page says about it, for crawlers and link previews. */
export interface PageMeta {
  path: string;
  lang: Lang;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  type: 'website' | 'article';
  /** the same page in each language that has it; hreflang pairs are only written when there is more than one */
  alternates: Partial<Record<Lang, string>>;
  /** schema.org data */
  jsonLd: Record<string, unknown>[];
  published?: string;
  modified?: string;
  /** kept out of search: an empty blog, a draft */
  noindex?: boolean;
}

const OG = '/og/kamyar.png';
const person = { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Kamyar Kazemi', alternateName: 'کامیار کاظمی', url: absolute('/'), jobTitle: 'Frontend developer, editor and motion designer', sameAs: [links.instagram, links.github, links.telegram] };
const crumbs = (items: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absolute(path) })) });
const iso = (s: number) => `PT${Math.floor(s / 60)}M${Math.round(s % 60)}S`;
const home = (lang: Lang) => (lang === 'en' ? '/en' : '/');

function homePage(lang: Lang): PageMeta {
  const t = copy[lang];
  return {
    path: home(lang), lang, title: t.meta.title, description: t.meta.description, image: OG, imageAlt: t.fullName, type: 'website',
    alternates: { fa: '/', en: '/en' },
    jsonLd: [{ '@context': 'https://schema.org', '@graph': [person, { '@type': 'WebSite', '@id': `${SITE_URL}/#site`, url: absolute('/'), name: 'Kamyar Kazemi', inLanguage: ['fa', 'en'], publisher: { '@id': `${SITE_URL}/#person` } }] }],
  };
}

function casePage(lang: Lang): PageMeta {
  const c = atarinaji[lang], path = lang === 'en' ? '/en/work/atarinaji' : '/work/atarinaji';
  return {
    path, lang, title: c.meta.title, description: c.meta.description, image: '/work/atarinaji/home.webp', imageAlt: c.shotAlt.desktop, type: 'article',
    alternates: { fa: '/work/atarinaji', en: '/en/work/atarinaji' },
    jsonLd: [{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'CreativeWork', name: c.title, headline: c.meta.title, description: c.meta.description, url: absolute(path), inLanguage: lang, image: absolute('/work/atarinaji/home.webp'), author: person, about: { '@type': 'WebSite', url: 'https://atarinaji.ir' } },
      crumbs([[copy[lang].fullName, home(lang)], [c.title, path]]),
    ] }],
  };
}

export function blogPage(lang: Lang): PageMeta {
  const b = blogCopy[lang], path = blogPath(lang);
  return {
    noindex: postsIn(lang).length === 0,
    path, lang, title: b.meta.title, description: b.meta.description, image: OG, imageAlt: copy[lang].fullName, type: 'website',
    alternates: { fa: blogPath('fa'), en: blogPath('en') },
    jsonLd: [{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'Blog', name: b.meta.title, description: b.meta.description, url: absolute(path), inLanguage: lang, author: person,
        blogPost: postsIn(lang).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: absolute(postPath(p)), datePublished: p.date })) },
      crumbs([[copy[lang].fullName, home(lang)], [b.link, path]]),
    ] }],
  };
}

export function postPage(post: Post): PageMeta {
  const path = postPath(post), other = translationOf(post);
  const alternates: Partial<Record<Lang, string>> = { [post.lang]: path };
  if (other) alternates[other.lang] = postPath(other);
  const text = post.blocks.map((b) => ('p' in b ? b.p : 'h' in b ? b.h : '')).join(' ').replace(/\*/g, '');
  return {
    path, lang: post.lang, title: `${post.title} | Kamyar Kazemi`, description: post.description, image: post.cover.src, imageAlt: post.cover.alt, type: 'article',
    alternates, published: post.date, ...(post.draft ? { noindex: true } : {}), modified: post.updated ?? post.date,
    jsonLd: [{ '@context': 'https://schema.org', '@graph': [
      {
        '@type': 'BlogPosting', headline: post.title, description: post.description, url: absolute(path), mainEntityOfPage: absolute(path), inLanguage: post.lang,
        datePublished: post.date, dateModified: post.updated ?? post.date, image: absolute(post.cover.src), author: person, publisher: person,
        articleSection: post.tag, wordCount: text.split(/\s+/).length,
        ...(post.audio ? { audio: { '@type': 'AudioObject', contentUrl: post.audio.src, encodingFormat: 'audio/mpeg', duration: iso(post.audio.duration), transcript: text, inLanguage: post.lang } } : {}),
      },
      crumbs([[copy[post.lang].fullName, home(post.lang)], [blogCopy[post.lang].link, blogPath(post.lang)], [post.title, path]]),
    ] }],
  };
}

/** Every page that should be found, in both languages. Drafts are never in it. */
export function pages(): PageMeta[] {
  const langs: Lang[] = ['fa', 'en'];
  return [
    ...langs.map(homePage),
    ...langs.map(casePage),
    ...langs.map(blogPage),
    ...posts.filter((p) => !p.draft).map(postPage),
  ];
}
