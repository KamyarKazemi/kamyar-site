import type { Lang } from '../site';

/** The figures a post can hold. Each one is drawn by the blog and moves with the tape when the voice reaches it. */
export type Figure = 'timeline' | 'ease' | 'compare';

/**
 * A post is a list of blocks, read top to bottom, in the order they are said.
 *   { p }    a paragraph. A phrase between *asterisks* gets the red pen underline as it is said.
 *   { h }    a heading. Each heading is a chapter pin on the tape.
 *   { fig }  a figure, with its caption.
 * `note` on a paragraph pins a torn margin note beside it: [the typed label, the note].
 */
export type Block =
  | { p: string; note?: readonly [string, string] }
  | { h: string }
  | { fig: Figure; cap: string };

export interface Post {
  /** the address: /en/blog/<slug> in English, /blog/<slug> in Persian */
  slug: string;
  lang: Lang;
  /** drafts are left out of the blog, the sitemap and the pre-rendered pages; add ?drafts to the address to see them */
  draft?: boolean;
  title: string;
  /** one or two sentences for Google and link previews, under 160 characters */
  description: string;
  tag: string;
  /** yyyy-mm-dd */
  date: string;
  updated?: string;
  cover: { src: string; alt: string; width: number; height: number };
  /**
   * His recording, kept outside the site (a public Vercel Blob store), so it is never part of the code or the deploy.
   * `duration` in seconds. `timings`: optional URL of a JSON array with the start time of every word, from a transcription tool;
   * without it the words are spread evenly across the recording.
   */
  audio?: { src: string; duration: number; timings?: string };
  /** the slug of the same post in the other language, when there is one */
  translation?: string;
  /** the Instagram reel this post goes with */
  reel?: string;
  blocks: readonly Block[];
}
