import type { Block, Figure, Post } from '../content/blog';

/** One spoken word: what it says, when it starts (seconds), and whether it belongs to a heading. */
export interface Word { w: string; t: number; heading: boolean }
/** A run of words: a key phrase gets the red pen. */
export interface Run { key: boolean; words: number[] }
export type Timed =
  | { kind: 'p'; runs: Run[]; at: number; note?: readonly [string, string] }
  | { kind: 'h'; runs: Run[]; at: number }
  | { kind: 'fig'; fig: Figure; cap: string; at: number };

export interface Script { words: Word[]; blocks: Timed[]; duration: number }

// a calm speaking pace, about 150 words a minute, with a breath after each sentence and each block
const PAUSE = { sentence: 0.42, comma: 0.18, block: 0.7, heading: 0.5, figure: 4.5 };
const wordTime = (w: string) => 0.17 + w.length * 0.045;

/**
 * When each word is said. Without a recording's own word times, the words are paced as speech and then stretched to the length of
 * the recording, so a reader can follow along from the first upload; `starts` (one start time per word, from a transcription
 * tool) replaces the estimate when it has the same number of words.
 */
export function script(post: Pick<Post, 'blocks'>, length?: number, starts?: number[]): Script {
  const words: Word[] = [];
  let t = 0.6;
  const say = (text: string, heading: boolean): Run[] => text.split(/(\*[^*]+\*)/).filter(Boolean).map((part) => {
    const key = part.length > 2 && part.startsWith('*') && part.endsWith('*');
    const run: Run = { key, words: [] };
    for (const w of (key ? part.slice(1, -1) : part).split(/\s+/).filter(Boolean)) {
      // a lone mark of punctuation belongs to the word before it
      const prev = words[words.length - 1];
      if (/^[,.;:!?،؛؟]+$/.test(w) && prev) { prev.w += w; continue; }
      run.words.push(words.length);
      words.push({ w, t, heading });
      t += wordTime(w);
      if (/[.!?؟]$/.test(w)) t += PAUSE.sentence; else if (/[,:;—،؛]$/.test(w)) t += PAUSE.comma;
    }
    return run;
  }).filter((r) => r.words.length);
  const blocks: Timed[] = post.blocks.map((b: Block): Timed => {
    if ('h' in b) { const at = t, runs = say(b.h, true); t += PAUSE.heading; return { kind: 'h', runs, at }; }
    if ('fig' in b) { const at = t; t += PAUSE.figure; return { kind: 'fig', fig: b.fig, cap: b.cap, at }; }
    const at = t, runs = say(b.p, false);
    t += PAUSE.block;
    return b.note ? { kind: 'p', runs, at, note: b.note } : { kind: 'p', runs, at };
  });
  const paced = t + 1;
  if (starts && starts.length === words.length) {
    // real word times: blocks start where their first word starts, figures halfway between their neighbours
    words.forEach((w, i) => { w.t = starts[i]!; });
    const end = length ?? (starts[starts.length - 1]! + 1);
    blocks.forEach((b, i) => {
      if (b.kind !== 'fig') { b.at = words[b.runs[0]!.words[0]!]!.t; return; }
      const next = blocks.slice(i + 1).find((x) => x.kind !== 'fig');
      b.at = next ? Math.max(0, words[next.runs[0]!.words[0]!]!.t - PAUSE.figure) : end - PAUSE.figure;
    });
    return { words, blocks, duration: end };
  }
  const k = length ? length / paced : 1;
  if (k !== 1) { words.forEach((w) => { w.t *= k; }); blocks.forEach((b) => { b.at *= k; }); }
  return { words, blocks, duration: paced * k };
}

/** The headings, as chapters: where each one starts. */
export const chapters = (s: Script, start: string): { t: number; label: string }[] => [
  { t: 0, label: start },
  ...s.blocks.filter((b) => b.kind === 'h').map((b) => ({ t: b.at, label: b.kind === 'h' ? b.runs.flatMap((r) => r.words).map((i) => s.words[i]!.w).join(' ') : '' })),
];

/** A block's words as plain text. */
export const plain = (s: Script, runs: Run[]): string => runs.flatMap((r) => r.words).map((i) => s.words[i]!.w).join(' ');

export const clock = (s: number): string => { const v = Math.max(0, s); return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(Math.floor(v % 60)).padStart(2, '0')}`; };
