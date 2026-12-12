import { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { App } from './App';
import { NotFound } from './components/NotFound';
import { LanguageProvider } from './lib/language';

/** Every page sits inside the language provider, which reads the language from the address. */
// the case study is its own download: most visitors never open it
const CaseStudy = lazy(() => import('./components/CaseStudy').then((m) => ({ default: m.CaseStudy })));
const Case = () => <Suspense fallback={null}><CaseStudy /></Suspense>;
// the blog, its own download too
const BlogIndex = lazy(() => import('./blog/BlogIndex').then((m) => ({ default: m.BlogIndex })));
const BlogPost = lazy(() => import('./blog/BlogPost').then((m) => ({ default: m.BlogPost })));
const Blog = () => <Suspense fallback={null}><BlogIndex /></Suspense>;
const Post = () => <Suspense fallback={null}><BlogPost /></Suspense>;

function Shell() {
  return <LanguageProvider><Outlet /></LanguageProvider>;
}

// / is Persian, /en is English; the blog will add /blog and /en/blog here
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
