import type { Post } from '../types';

// A sample written to show the blog working. It stays a draft until Kamyar rewrites it in his own words and records it.
export const oneReelADay: Post = {
  slug: 'one-reel-a-day',
  lang: 'en',
  draft: true,
  title: 'One reel a day: how the week actually goes',
  description: 'Not a productivity post. Just the real order I do things in, so a reel ships every day without the quality dropping.',
  tag: 'Process',
  date: '2026-12-10',
  cover: { src: '/live/developer.webp', alt: 'A front-end developer print: a code editor on paper', width: 520, height: 340 },
  blocks: [
    { p: 'On Monday I *write all seven scripts*. Short ones, a few lines each. Writing is the slow part, so I do it once, with a fresh head.', note: ['MONDAY', 'Scripts only. No editing at all.'] },
    { p: 'Tuesday is recording. Seven voice takes in one session, same mic, same room, so they all sound like one person on one day.' },
    { h: 'Then one edit a day' },
    { p: 'From Wednesday on, I edit one reel each morning and post it in the evening. Because the voice is done, each edit is *just the fun part*.' },
  ],
};
