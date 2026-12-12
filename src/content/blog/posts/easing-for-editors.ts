import type { Post } from '../types';

// A sample written to show the blog working. It stays a draft until Kamyar rewrites it in his own words and records it.
export const easingForEditors: Post = {
  slug: 'easing-for-editors',
  lang: 'en',
  draft: true,
  title: 'Easing, explained for video editors',
  description: 'Two dots travel the same distance in the same time. One feels cheap, one feels expensive. The difference is one curve.',
  tag: 'Motion playground',
  date: '2026-12-11',
  cover: { src: '/live/motion.webp', alt: 'A motion design print: an easing curve and a ball bouncing along it', width: 520, height: 375 },
  blocks: [
    { p: 'Look at the two dots below. They leave together and they land together. The only difference is *how they spend the time in between*.' },
    { fig: 'ease', cap: 'FIG. 1 — The white dot moves at one speed. The red one eases in and out. The tape drives both.' },
    { p: 'The white dot is linear: same speed the whole way. It looks like a machine. The red one starts slow, rushes through the middle and settles. That is how *real things move*, and it is why it feels expensive.', note: ['SCRUB IT', 'Drag the tape slowly over the figure. You can see the red dot hang back, then overtake.'] },
    { h: 'Where editors use it' },
    { p: 'Every title that slides in, every zoom on a screenshot, every map pan. If you only change one setting in your next edit, change the default ease. Your reel will look like *someone cared about it*.' },
  ],
};
