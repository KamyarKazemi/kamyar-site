import { lazy, Suspense, useLayoutEffect, type ReactNode } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { App } from './App';
import { NotFound } from './components/NotFound';
import { settle } from './lib/landing';
import { LanguageProvider } from './lib/language';
import { PageHead } from './seo/PageHead';

/** Drawn together with a page that is its own download: once both are in place, the pre-rendered copy they replace goes. */
const Settle = () => { useLayoutEffect(settle, []); return null; };
// first, so the page measures its scroll positions with the copy already gone
const Own = ({ children }: { children: ReactNode }) => <Suspense fallback={null}><Settle />{children}</Suspense>;

// the case study is its own download: most visitors never open it
const CaseStudy = lazy(() => import('./components/CaseStudy').then((m) => ({ default: m.CaseStudy })));
const Case = () => <Own><CaseStudy /></Own>;
// the blog, its own download too
const BlogIndex = lazy(() => import('./blog/BlogIndex').then((m) => ({ default: m.BlogIndex })));
const BlogPost = lazy(() => import('./blog/BlogPost').then((m) => ({ default: m.BlogPost })));
const Blog = () => <Own><BlogIndex /></Own>;
const Post = () => <Own><BlogPost /></Own>;

/** Every page sits inside the language provider, which reads the language from the address. */
function Shell() {
  return <LanguageProvider><PageHead /><Outlet /></LanguageProvider>;
}

// / is Persian, /en is English
export const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: '/', element: <App /> },
      { path: '/en', element: <App /> },
      // the live intro, before the site (a prototype on its own address for now)
      { path: '/intro', element: <App /> },
      { path: '/en/intro', element: <App /> },
      // case studies: the work told in full
      { path: '/work/atarinaji', element: <Case /> },
      { path: '/en/work/atarinaji', element: <Case /> },
      // the blog: Persian at /blog, English at /en/blog
      { path: '/blog', element: <Blog /> },
      { path: '/blog/:slug', element: <Post /> },
      { path: '/en/blog', element: <Blog /> },
      { path: '/en/blog/:slug', element: <Post /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
