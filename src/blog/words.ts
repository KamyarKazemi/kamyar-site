import type { Post } from '../content/blog';
import type { Lang } from '../content/site';

/** A number in the language's own digits. */
export const digits = (n: number, lang: Lang, decimals = 0): string => n.toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const wordCount = (post: Pick<Post, 'blocks'>): number =>
  post.blocks.map((b) => ('p' in b ? b.p : 'h' in b ? b.h : 'list' in b ? b.list.join(' ') : '')).join(' ')
    .replace(/\]\([^)\s]+\)/g, '').split(/\s+/).filter(Boolean).length;

/** How long a post takes to read, at 220 words a minute, in the post's own digits. */
export const minutes = (post: Pick<Post, 'blocks' | 'lang'>): string => digits(Math.max(1, Math.round(wordCount(post) / 220)), post.lang);
