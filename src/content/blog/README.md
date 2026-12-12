# The blog

Every post is a file in `posts/`, written in the same typed style as the rest of the site's copy. The recording of each post lives
outside the site, in a public Vercel Blob store, so audio is never part of the code or the deploy.

## Add a post

1. Copy one of the files in `posts/` and give it a new name, for example `posts/my-first-cut.ts`.
2. Fill it in:
   - `slug`: the address. `my-first-cut` becomes `/en/blog/my-first-cut` (English) or `/blog/my-first-cut` (Persian).
   - `lang`: `'en'` or `'fa'`.
   - `title` and `description`. Keep the description under 160 characters: Google and link previews show it.
   - `tag`: the filter it sits under on the blog page.
   - `date`: `yyyy-mm-dd`. Add `updated` when you change a post later.
   - `cover`: an image in `public/`, with its alt text and its real width and height.
   - `blocks`: the post, top to bottom, in the order you say it.
     - `{ p: '…' }` is a paragraph. Put `*asterisks*` around a phrase and the red pen underlines it as you say it.
     - `{ p: '…', note: ['LABEL', 'the note'] }` pins a margin note beside the paragraph.
     - `{ h: '…' }` is a heading. Each heading is a chapter pin on the tape.
     - `{ fig: 'timeline' | 'ease' | 'compare', cap: '…' }` is a figure that moves with the tape.
   - `translation`: the slug of the same post in the other language, once it exists. That links the two for Google.
   - `reel`: the Instagram reel the post goes with (optional).
3. Add it to the list in `index.ts`.
4. Leave `draft: true` while you work on it. Drafts never appear on the live blog, in the sitemap or in Google. To see one on the
   live site, add `?drafts` to the address, for example `/en/blog?drafts`. While running `npm run dev` drafts always show.

On a draft's page the tape has a "Try a recording" button: pick an MP3 from your computer and the post plays with it, spread evenly
across its length. Nothing is uploaded; it is only a preview in your browser.

## Add the recording

1. In Vercel, open the project, then **Storage → Create → Blob**, and create a store (once).
2. Upload the MP3 there. Copy its public URL.
3. In the post, add:

   ```ts
   audio: { src: 'https://….public.blob.vercel-storage.com/my-first-cut.mp3', duration: 112 },
   ```

   `duration` is the length in seconds. The reader only downloads the recording when they press play.
4. Optional, for words that ink exactly as you say them: export word timings from a transcription tool as a JSON array with one start
   time (in seconds) per word, in order, for example `[0.42, 0.61, 0.95, …]`. Upload it next to the MP3 and add its URL as
   `audio.timings`. Without it the words are spread evenly over the recording, which already reads well.
5. Remove `draft: true` and deploy. The post is pre-rendered, added to the sitemap, and the Blog link appears in the site's footer
   once the first post in that language is published.

## SEO settings

- `VITE_SITE_URL`: set it in Vercel (**Settings → Environment Variables**) to the site's own domain once you connect one, for example
  `https://kamyarkazemi.com`. Every canonical address, hreflang pair, sitemap entry and link preview follows it on the next deploy.
  Without it the site uses `https://portfolio-wine-rho-76.vercel.app`.
- After the first deploy, add the site to Google Search Console and submit `/sitemap.xml`.
