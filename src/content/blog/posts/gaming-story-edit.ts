import type { Post } from '../types';

// A sample written to show the blog working. It stays a draft until Kamyar rewrites it in his own words and records it.
export const gamingStoryEdit: Post = {
  slug: 'gaming-story-edit',
  lang: 'en',
  draft: true,
  title: 'How I cut a gaming story in the game’s own look',
  description: 'Every gaming story I edit borrows the look of the game it is about. The whole process, from the first listen to the last frame.',
  tag: 'Behind the edit',
  date: '2026-12-12',
  cover: { src: '/live/editor.webp', alt: 'An editing timeline with title, video and audio tracks under a red playhead', width: 520, height: 358 },
  blocks: [
    { p: 'Every gaming story I post starts the same way: I *record the voice first*, before I open a single clip. The voice is the spine. If the story does not work as audio alone, no edit will save it.', note: ['VOICE FIRST', 'I record in one take, then cut the breaths. It keeps the rhythm honest.'] },
    { h: 'Find the look inside the game' },
    { p: 'Then I play the game again, but this time I am looking, not playing. What colour is the menu? How does text appear on screen? Does the camera shake when something lands? Those answers become *the rules of the edit*.' },
    { p: 'I never copy the logo or the interface. I build my own titles and transitions that feel like they belong in that world, so the reel looks familiar without borrowing anything.', note: ['RULE', 'Inspired by the game, never lifted from it.'] },
    { fig: 'timeline', cap: 'FIG. 1 — The edit builds itself as the voice reaches it. Drag the tape back and watch it come apart.' },
    { h: 'Cut on the voice, not the music' },
    { p: 'Most edits cut on the beat. I cut on *the stressed word*. When I say the name of a boss, the boss arrives on that syllable. It feels faster, because the picture answers the voice instead of waiting for the next bar.' },
    { p: 'Music comes last, under everything, ducked whenever I speak. The sound effects come from the game’s own world: a menu click, a door, a hit. That is what makes the cut feel like the game.', note: ['TRY IT', 'Hold rewind on the tape. My voice plays backwards with the picture, like a real deck.'] },
    { fig: 'compare', cap: 'FIG. 2 — The same frame before and after the look. Drag the handle, or focus it and use the arrow keys. Sample frames drawn for the blog.' },
    { h: 'Why this is fast' },
    { p: 'Because the rules are decided before I edit, I am not inventing a style for every shot. I am *following a recipe I wrote an hour ago*. That is how I keep the quality up and the turnaround short.' },
  ],
};
