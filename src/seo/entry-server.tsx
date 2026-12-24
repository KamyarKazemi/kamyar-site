import { renderToString } from 'react-dom/server';
import { Outlet, Route, Routes, StaticRouter } from 'react-router-dom';
import { App } from '../App';
import { BlogIndex } from '../blog/BlogIndex';
import { BlogPost } from '../blog/BlogPost';
import { CaseStudy } from '../components/CaseStudy';
import { NotFound } from '../components/NotFound';
import { LanguageProvider } from '../lib/language';

function Shell() {
  return <LanguageProvider><Outlet /></LanguageProvider>;
}

/** The page at an address, as HTML, for crawlers and link previews. The browser throws this away and draws the page itself. */
export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<App />} />
          <Route path="/en" element={<App />} />
          <Route path="/work/atarinaji" element={<CaseStudy />} />
          <Route path="/en/work/atarinaji" element={<CaseStudy />} />
          <Route path="/blog" element={<BlogIndex />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/en/blog" element={<BlogIndex />} />
          <Route path="/en/blog/:slug" element={<BlogPost />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </StaticRouter>,
  );
}

export { missing, pages, SITE_URL } from './pages';
export { headHtml } from './head';
export { unpaired } from '../content/blog';
