import { Fragment, type ReactNode } from 'react';
import type { Post } from '../content/blog';
import { PageLink } from './PageLink';

/** The red pen under a key phrase. It stands drawn; with motion allowed, BlogPost draws it as the phrase is reached. */
const Pen = () => (
  <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
    <path d="M1 6 C22 3 48 8 72 4 S92 6 99 5" fill="none" stroke="#ce261e" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" />
  </svg>
);

const INLINE = /(\*[^*]+\*|\[[^\]]+\]\([^)\s]+\))/;

/** A post's text: *key phrases* carry the pen, [words](address) are links. */
export function Rich({ text }: { text: string }): ReactNode {
  return text.split(INLINE).map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const [, label, to] = link as unknown as [string, string, string];
      return to.startsWith('/')
        ? <PageLink key={i} className="bl-a" to={to}>{label}</PageLink>
        : <a key={i} className="bl-a" href={to} target="_blank" rel="noreferrer">{label}</a>;
    }
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <mark className="bl-key" key={i}>{part.slice(1, -1)}<Pen /></mark>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** How long a post takes to read, at 220 words a minute. */
export const minutes = (post: Pick<Post, 'blocks'>): number => Math.max(1, Math.round(wordCount(post) / 220));

export const wordCount = (post: Pick<Post, 'blocks'>): number =>
  post.blocks.map((b) => ('p' in b ? b.p : 'h' in b ? b.h : 'list' in b ? b.list.join(' ') : '')).join(' ')
    .replace(/\]\([^)\s]+\)/g, '').split(/\s+/).filter(Boolean).length;
