import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/language';

/** A link to another page of the site, reached under the torn red sheet. A new tab or window opens as usual. */
export function PageLink({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  const { turnTo } = useLanguage();
  return (
    <Link className={className} to={to} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); turnTo(to); }}>
      {children}
    </Link>
  );
}
