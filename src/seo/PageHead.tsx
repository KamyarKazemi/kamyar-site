import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { langOf } from '../lib/language';

/**
 * Keeps the page's title, description, canonical address and structured data in step with the address. The page a visitor lands on has
 * them in its HTML already; the rest are fetched on the first move inside the site, so nobody downloads them to read one page.
 */
export function PageHead() {
  const { pathname } = useLocation();
  const here = useRef(document.head.querySelector('[data-seo]') && document.documentElement.lang === langOf(pathname) ? pathname : '');
  useEffect(() => {
    if (here.current === pathname) return;
    here.current = pathname;
    let live = true;
    void Promise.all([import('./head'), import('./pages')]).then(([{ applyHead }, { metaFor }]) => { if (live) applyHead(metaFor(pathname)); });
    return () => { live = false; };
  }, [pathname]);
  return null;
}
