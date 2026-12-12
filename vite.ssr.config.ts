import { defineConfig, mergeConfig } from 'vite';
import base from './vite.config.ts';

/**
 * The build that pre-renders the pages. It reuses the site's own Vite config and only adds what a server render needs: the entry,
 * an output folder inside dist that scripts/prerender.mjs deletes when it is done, and the motion libraries bundled in (they ship
 * browser-style modules that Node cannot load on its own). Run by `npm run build`; nothing here changes the site the browser gets.
 */
export default mergeConfig(base, defineConfig({
  build: { ssr: 'src/seo/entry-server.tsx', outDir: 'dist/.ssr', emptyOutDir: false, copyPublicDir: false, rolldownOptions: { output: { advancedChunks: { groups: [] } } } },
  ssr: { noExternal: ['gsap', '@gsap/react', 'lenis'] },
}));
