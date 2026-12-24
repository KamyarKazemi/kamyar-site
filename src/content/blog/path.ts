import type { Lang } from '../site';

/** The blog's own addresses and its name in the header and footer, apart from the posts so the home page can link to it without them. */
export const blogPath = (lang: Lang): string => (lang === 'en' ? '/en/blog' : '/blog');
export const blogName: Record<Lang, string> = { fa: 'بلاگ', en: 'Blog' };
/** Whether a language has a published post yet; until then nothing links to its blog. */
export const hasBlog = (lang: Lang): boolean => __BLOG_LANGS__.includes(lang);
