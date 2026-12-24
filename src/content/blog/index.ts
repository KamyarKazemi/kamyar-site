import type { Lang } from '../site';
import { easingForEditors } from './posts/easing-for-editors';
import { gamingStoryEdit } from './posts/gaming-story-edit';
import { godotNpcAi } from './posts/godot-npc-ai';
import { oneReelADay } from './posts/one-reel-a-day';
import { blogPath } from './path';
import type { Post } from './types';

export { blogPath } from './path';
export type { Block, Figure, Post } from './types';

/** Every post, in both languages. A new post is a new file in posts/, added here. */
export const posts: readonly Post[] = [godotNpcAi, gamingStoryEdit, easingForEditors, oneReelADay];

const newestFirst = (a: Post, b: Post) => b.date.localeCompare(a.date);

/** The posts shown in a language, newest first; drafts only when asked for. */
export const postsIn = (lang: Lang, drafts = false): Post[] => posts.filter((p) => p.lang === lang && (drafts || !p.draft)).sort(newestFirst);

export const findPost = (lang: Lang, slug: string): Post | undefined => posts.find((p) => p.lang === lang && p.slug === slug);

/** The same post in the other language, if it has been translated (and is not a draft). */
export const translationOf = (post: Post): Post | undefined => {
  if (!post.translation) return undefined;
  const other = findPost(post.lang === 'en' ? 'fa' : 'en', post.translation);
  return other && !other.draft ? other : undefined;
};

export const postPath = (post: Pick<Post, 'lang' | 'slug'>): string => `${blogPath(post.lang)}/${post.slug}`;
