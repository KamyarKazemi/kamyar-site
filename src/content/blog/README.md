# The blog

Every post is a file in `posts/`, written in the same typed style as the rest of the site's copy.

## Add a post

1. Copy one of the files in `posts/` and give it a new name, for example `posts/my-first-cut.ts`.
2. Fill it in:
   - `slug`: the address. `my-first-cut` becomes `/en/blog/my-first-cut` (English) or `/blog/my-first-cut` (Persian).
   - `lang`: `'en'` or `'fa'`.
   - `title` and `description`. Keep the description under 160 characters: Google and link previews show it.
   - `tag`: the filter it sits under on the blog page.
   - `date`: `yyyy-mm-dd`. Add `updated` when you change a post later.
   - `cover`: an image in `public/`, with its alt text and its real width and height.
   - `blocks`: the post, top to bottom.
     - `{ p: '…' }` is a paragraph. Put `*asterisks*` around a phrase and the red pen underlines it.
     - `[words](/en/work/atarinaji)` inside any text is a link, to a page of the site or a full address.
     - `{ p: '…', note: ['LABEL', 'the note'] }` pins a margin note beside the paragraph.
     - `{ h: '…' }` is a heading; `{ h: '…', sub: true }` is a smaller one under it.
     - `{ list: ['…', '…'] }` is a list; add `ordered: true` to number it.
     - `{ img: '/blog/…webp', alt: '…', width: 1600, height: 900, cap: '…' }` is a picture. Put the file in `public/blog/`.
     - `{ video: '/blog/…mp4', poster: '/blog/…webp', alt: '…', width: 800, height: 450, cap: '…' }` is a silent recording.
     - `{ code: '…', file: 'name.gd' }` is code, with a copy button.
     - `{ fig: 'timeline' | 'ease' | 'compare' | 'scores', cap: '…' }` is a drawn figure that builds itself as it is reached.
   - `translation`: the slug of the same post in the other language, once it exists. That links the two for Google.
   - `reel`: the Instagram reel or YouTube video the post goes with (optional).
3. Add it to the list in `index.ts`.
4. Leave `draft: true` while you work on it. Drafts never appear on the live blog, in the sitemap or in Google. While running
   `npm run dev` drafts always show; on the live site, open `/en/blog?drafts`.
5. Run `npm run og` to draw the post's share image (1200 × 630) into `public/og/`.
6. Remove `draft: true` and deploy. The post is pre-rendered and added to the sitemap, and the Blog link is in the header, phone
   menu and footer of both languages. A language with no posts of its own lists the other one's, and stays out of Google until it has one.

## SEO settings

- `VITE_SITE_URL`: set it in Vercel (**Settings → Environment Variables**) to the site's own domain once you connect one, for example
  `https://kamyarkazemi.com`. Every canonical address, hreflang pair, sitemap entry and link preview follows it on the next deploy.
  Without it the site uses `https://portfolio-wine-rho-76.vercel.app`.
- After the first deploy, add the site to Google Search Console and submit `/sitemap.xml`.
