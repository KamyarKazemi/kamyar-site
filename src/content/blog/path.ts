import type { Lang } from '../site';

/** The blog's own addresses and its name in the header and footer, apart from the posts so the home page can link to it without them. */
export const blogPath = (lang: Lang): string => (lang === 'en' ? '/en/blog' : '/blog');
export const blogName: Record<Lang, string> = { fa: 'بلاگ', en: 'Blog' };
/** Whether anything is published yet. One post is enough for both languages: a blog without posts of its own lists the other's. */
export const hasBlog = (): boolean => __BLOG_LANGS__.length > 0;
