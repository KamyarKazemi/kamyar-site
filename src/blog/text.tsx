import { Fragment, type ReactNode } from 'react';
import { PageLink } from './PageLink';

/** The red pen under a key phrase. It stands drawn; with motion allowed, BlogPost draws it as the phrase is reached. */
const Pen = () => (
  <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
    <path d="M1 6 C22 3 48 8 72 4 S92 6 99 5" fill="none" stroke="#ce261e" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" />
  </svg>
);

const INLINE = /(\*[^*]+\*|\[[^\]]+\]\([^)\s]+\))/;

/** A post's text: *key phrases* carry the pen, [words](address) are links (to a file of the site: a download). */
export function Rich({ text }: { text: string }): ReactNode {
  return text.split(INLINE).map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const [, label, to] = link as unknown as [string, string, string];
      if (/^\/.*\.\w+$/.test(to)) return <a key={i} className="bl-a" href={to} download>{label}</a>;
      return to.startsWith('/')
        ? <PageLink key={i} className="bl-a" to={to}>{label}</PageLink>
        : <a key={i} className="bl-a" href={to} target="_blank" rel="noreferrer">{label}</a>;
    }
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <mark className="bl-key" key={i}>{part.slice(1, -1)}<Pen /></mark>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}
