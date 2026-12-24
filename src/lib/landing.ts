/**
 * Whether the page is being drawn over its own pre-rendered copy: the visitor landed straight on it, from Google or a shared link, and
 * is already reading. Then nothing is hidden to be brought in; the entrance is for pages reached from inside the site.
 */
export const landed = (): boolean => typeof document !== 'undefined' && document.querySelector('[data-pre="show"]') !== null;

/** Takes the pre-rendered copy away, once the page itself has been drawn in its place. */
export const settle = (): void => document.querySelector('[data-pre="show"]')?.remove();
