import type { Lang } from '../site';

/** The drawn figures a post can hold. Each one builds itself as it scrolls into view. */
export type Figure = 'timeline' | 'ease' | 'compare' | 'scores';

/**
 * A post is a list of blocks, read top to bottom.
 *   { p }     a paragraph
 *   { h }     a heading; { h, sub: true } is a smaller one under it
 *   { list }  a list; `ordered` numbers it
 *   { img }   a picture with its alt text, real width and height, and an optional caption
 *   { video } a silent recording with controls; `poster` is the still shown before it plays, `alt` says what happens in it
 *   { code }  code, with a copy button; `file` is the typed label above it
 *   { fig }   a drawn figure, with its caption
 * In any text, a phrase between *asterisks* gets the red pen underline, and [words](/en/work/atarinaji) is a link.
 * `note` on a paragraph pins a torn margin note beside it: [the typed label, the note].
 */
export type Block =
  | { p: string; note?: readonly [string, string] }
  | { h: string; sub?: boolean }
  | { list: readonly string[]; ordered?: boolean }
  | { img: string; alt: string; width: number; height: number; cap?: string }
  | { video: string; poster: string; alt: string; width: number; height: number; cap?: string }
  | { code: string; file?: string }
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
  /** the slug of the same post in the other language, when there is one */
  translation?: string;
  /** the Instagram reel or YouTube video this post goes with */
  reel?: string;
  blocks: readonly Block[];
}
