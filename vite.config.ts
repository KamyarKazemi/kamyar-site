import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { posts } from './src/content/blog';

export default defineConfig({
  plugins: [react()],
  // the home page shows its link to the blog once a post is out, without carrying the posts to know it
  define: { __BLOG_LANGS__: JSON.stringify([...new Set(posts.filter((p) => !p.draft).map((p) => p.lang))]) },
  build: {
    target: 'es2022',
    // scripts/prerender.mjs reads it to link each page's own styles and code, then deletes it
    manifest: true,
    // the libraries change far less often than the site, so they are their own files and stay cached across updates
    rolldownOptions: {
      output: {
        advancedChunks: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'motion', test: /node_modules[\\/](gsap|@gsap|lenis)[\\/]/ },
          ],
        },
      },
    },
  },
});
