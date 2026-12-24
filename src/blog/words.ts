import type { Post } from '../content/blog';

export const wordCount = (post: Pick<Post, 'blocks'>): number =>
  post.blocks.map((b) => ('p' in b ? b.p : 'h' in b ? b.h : 'list' in b ? b.list.join(' ') : '')).join(' ')
    .replace(/\]\([^)\s]+\)/g, '').split(/\s+/).filter(Boolean).length;

/** How long a post takes to read, at 220 words a minute. */
export const minutes = (post: Pick<Post, 'blocks'>): number => Math.max(1, Math.round(wordCount(post) / 220));
