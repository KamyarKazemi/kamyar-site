import { atarinaji } from '../content/atarinaji';
import { blogCopy } from '../content/blog/copy';
import { blogPath, findPost, postPath, posts, postsIn, translationOf, type Post } from '../content/blog';
import { copy, links, type Lang } from '../content/site';
import { wordCount } from '../blog/words';

/**
 * Where the site lives. Set VITE_SITE_URL in Vercel (Settings → Environment Variables) once the own domain is connected, and every
 * canonical address, hreflang pair, sitemap entry and link preview follows it on the next deploy.
 */
export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || 'https://portfolio-wine-rho-76.vercel.app').replace(/\/+$/, '');
export const absolute = (path: string): string => SITE_URL + path;

/** Everything the head of one page says about it, for crawlers and link previews. */
export interface PageMeta {
  path: string;
  lang: Lang;
  title: string;
  description: string;
  /** the share image, 1200 × 630, drawn by scripts/og.mjs */
  image: string;
  imageAlt: string;
  type: 'website' | 'article' | 'profile';
  /** the same page in each language that has it; hreflang pairs are only written when there is more than one */
  alternates: Partial<Record<Lang, string>>;
  /** schema.org data */
  jsonLd: Record<string, unknown>[];
  /** the typed label on the share image */
  kicker: string;
  published?: string;
  modified?: string;
  /** kept out of search: an empty blog, a draft, a missing page */
  noindex?: boolean;
  /** its text is what people come for, so the pre-rendered copy is on screen until the app has drawn the page */
  reading?: boolean;
  /** the source file of the page's own chunk, so its styles and code start loading with the page */
  chunk?: string;
}

const og = (name: string) => `/og/${name}.jpg`;
const person = {
  '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Kamyar Kazemi', alternateName: 'کامیار کاظمی', url: absolute('/'),
  jobTitle: ['Video editor', 'Motion designer', 'Front-end developer'], knowsLanguage: ['fa', 'en'],
  sameAs: [links.instagram, links.youtube, links.github, links.telegram],
};
const crumbs = (items: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absolute(path) })) });
const graph = (...nodes: Record<string, unknown>[]) => [{ '@context': 'https://schema.org', '@graph': nodes }];
const home = (lang: Lang) => (lang === 'en' ? '/en' : '/');
const homeName = { fa: 'صفحه‌ی اصلی', en: 'Home' };

function homePage(lang: Lang): PageMeta {
  const t = copy[lang], path = home(lang);
  return {
    path, lang, title: t.meta.title, description: t.meta.description, image: og(`home-${lang}`), imageAlt: `${t.fullName}: ${t.hero.roles}`, type: 'profile', kicker: 'PORTFOLIO',
    alternates: { fa: '/', en: '/en' },
    jsonLd: graph(
      { '@type': 'WebSite', '@id': `${SITE_URL}/#site`, url: absolute('/'), name: 'Kamyar Kazemi', alternateName: 'کامیار کاظمی', inLanguage: ['fa', 'en'], publisher: { '@id': person['@id'] } },
      { '@type': 'ProfilePage', url: absolute(path), name: t.meta.title, description: t.meta.description, inLanguage: lang, isPartOf: { '@id': `${SITE_URL}/#site` }, mainEntity: person },
    ),
  };
}

function casePage(lang: Lang): PageMeta {
  const c = atarinaji[lang], path = lang === 'en' ? '/en/work/atarinaji' : '/work/atarinaji', image = og(`atarinaji-${lang}`);
  return {
    path, lang, title: c.meta.title, description: c.meta.description, image, imageAlt: c.meta.title, type: 'article', kicker: 'CASE STUDY', reading: true, chunk: 'src/components/CaseStudy.tsx',
    alternates: { fa: '/work/atarinaji', en: '/en/work/atarinaji' },
    jsonLd: graph(
      { '@type': 'CreativeWork', name: c.title, headline: c.meta.title, description: c.meta.description, url: absolute(path), inLanguage: lang, image: absolute(image), author: person, about: { '@type': 'WebSite', url: 'https://atarinaji.ir' } },
      crumbs([[homeName[lang], home(lang)], [c.title, path]]),
    ),
  };
}

function blogPage(lang: Lang): PageMeta {
  const b = blogCopy[lang], path = blogPath(lang), list = postsIn(lang), both = postsIn('fa').length > 0 && postsIn('en').length > 0;
  return {
    path, lang, title: b.meta.title, description: b.meta.description, image: og(`blog-${lang}`), imageAlt: b.meta.title, type: 'website', kicker: 'BLOG', reading: true, chunk: 'src/blog/BlogIndex.tsx',
    ...(list.length ? {} : { noindex: true }),
    // an empty blog is kept out of search, so it is not named as the other language's twin either
    alternates: both ? { fa: blogPath('fa'), en: blogPath('en') } : { [lang]: path },
    jsonLd: graph(
      { '@type': 'Blog', '@id': `${absolute(path)}#blog`, name: b.meta.title, description: b.meta.description, url: absolute(path), inLanguage: lang, author: person,
        blogPost: list.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: absolute(postPath(p)), datePublished: p.date })) },
      crumbs([[homeName[lang], home(lang)], [b.link, path]]),
    ),
  };
}

function postPage(post: Post): PageMeta {
  const path = postPath(post), other = translationOf(post), image = og(`post-${post.lang}-${post.slug}`);
  const alternates: Partial<Record<Lang, string>> = { [post.lang]: path };
  if (other) alternates[other.lang] = postPath(other);
  const modified = post.updated ?? post.date;
  return {
    path, lang: post.lang, title: `${post.title} | ${copy[post.lang].fullName}`, description: post.description, image, imageAlt: post.title, type: 'article', kicker: post.tag, reading: true, chunk: 'src/blog/BlogPost.tsx',
    alternates, published: post.date, modified, ...(post.draft ? { noindex: true } : {}),
    jsonLd: graph(
      {
        '@type': 'BlogPosting', '@id': `${absolute(path)}#post`, headline: post.title, description: post.description, url: absolute(path), mainEntityOfPage: absolute(path), inLanguage: post.lang,
        datePublished: post.date, dateModified: modified, image: [absolute(image), absolute(post.cover.src)], author: person, publisher: person,
        articleSection: post.tag, wordCount: wordCount(post), isPartOf: { '@id': `${absolute(blogPath(post.lang))}#blog` },
      },
      crumbs([[homeName[post.lang], home(post.lang)], [blogCopy[post.lang].link, blogPath(post.lang)], [post.title, path]]),
    ),
  };
}

const LANGS: Lang[] = ['fa', 'en'];
/** Every page that is pre-rendered, in both languages. Drafts are never in it. */
export const pages = (): PageMeta[] => [...LANGS.map(homePage), ...LANGS.map(casePage), ...LANGS.map(blogPage), ...posts.filter((p) => !p.draft).map(postPage)];
/** The drafts too, so their share images can be drawn before they go out. */
export const drafts = (): PageMeta[] => posts.filter((p) => p.draft).map(postPage);

export const missing = (lang: Lang): PageMeta => ({
  path: '/404', lang, title: `${copy[lang].notFound.title} | ${copy[lang].fullName}`, description: copy[lang].notFound.text, image: og(`home-${lang}`), imageAlt: copy[lang].fullName, type: 'website', kicker: '404', alternates: {}, jsonLd: [], noindex: true,
});

/** What the page at an address says about itself, for pages reached by a link inside the site. */
export function metaFor(pathname: string): PageMeta {
  const path = pathname.replace(/\/(?=$)/, '').replace(/\/intro$/, '') || '/', lang: Lang = /^\/en(\/|$)/.test(path) ? 'en' : 'fa';
  const page = pages().find((p) => p.path === path);
  if (page) return page;
  const slug = /^(?:\/en)?\/blog\/([^/]+)$/.exec(path)?.[1];
  const post = slug ? findPost(lang, slug) ?? findPost(lang === 'en' ? 'fa' : 'en', slug) : undefined;
  return post ? { ...postPage(post), noindex: true } : missing(lang);
}
