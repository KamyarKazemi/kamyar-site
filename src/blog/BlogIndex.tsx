import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { StickerTitle } from '../components/StickerTitle';
import { postPath, postsIn, type Post } from '../content/blog';
import { blogCopy } from '../content/blog/copy';
import { links } from '../content/site';
import { gsap, MOTION, ScrollTrigger, useGSAP } from '../lib/gsap';
import { pathFor, useLanguage } from '../lib/language';
import { stepped } from '../lib/paper';
import { sfx } from '../lib/sfx';
import { landed } from '../lib/landing';
import { tearTitles } from '../timelines/tear';
import { BlogTop, dateOf } from './BlogTop';
import { minutes } from './words';
import '../styles/case.css';
import './blog.css';

const Print = ({ p }: { p: Post }) => (
  <span className="bl-print"><i className="bl-pin" aria-hidden="true" /><img src={p.cover.src} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} loading="lazy" decoding="async" /></span>
);

const tongue = (p: Post) => ({ lang: p.lang, dir: p.lang === 'fa' ? 'rtl' : 'ltr' });

/** The blog, at /blog and /en/blog: a wall of pinned prints, the newest one large. */
export function BlogIndex() {
  const { lang, t, turnTo } = useLanguage();
  const { search } = useLocation();
  const b = blogCopy[lang];
  const drafts = import.meta.env.DEV || new URLSearchParams(search).has('drafts');
  // a language with no posts of its own yet lists the other one's, each card in its own language
  const all = useMemo(() => { const own = postsIn(lang, drafts); return own.length ? own : postsIn(lang === 'fa' ? 'en' : 'fa', drafts); }, [lang, drafts]);
  const borrowed = all[0] !== undefined && all[0].lang !== lang;
  const tags = useMemo(() => [...new Set(all.map((p) => p.tag))], [all]);
  const [tag, setTag] = useState<string | null>(null);
  const list = all.filter((p) => !tag || p.tag === tag);
  const [first, ...rest] = list;
  const root = useRef<HTMLDivElement>(null), filtered = useRef(false);
  const q = drafts && !import.meta.env.DEV ? '?drafts' : '';

  const [arrived] = useState(landed);

  useEffect(() => { if (!arrived) scrollTo({ top: 0, behavior: 'instant' }); }, [arrived]);

  const go = (to: string) => (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); turnTo(to); };
  const filter = (next: string | null) => {
    if (next === tag) return;
    filtered.current = true;
    sfx('key', 0.5);
    if (!matchMedia(MOTION).matches) { setTag(next); return; }
    const cards = root.current?.querySelectorAll('.bl-feat, .bl-card') ?? [];
    if (!cards.length) { setTag(next); return; }
    gsap.to(cards, { y: 40, rotation: (i: number) => (i % 2 ? 4 : -4), autoAlpha: 0, duration: 0.3, stagger: 0.05, ease: stepped('power2.in', 4), onComplete: () => setTag(next) });
  };

  // the page arrives: the title is torn open, the print falls and is pinned, the cards drop onto the wall as they scroll in
  useGSAP(() => {
    if (arrived) return;
    gsap.matchMedia().add(MOTION, () => {
      tearTitles();
      gsap.from('.bl-hero__lead', { y: 26, autoAlpha: 0, duration: 0.5, delay: 0.5, ease: stepped('power3.out', 6) });
      gsap.from('.bl-route', { scaleX: 0, transformOrigin: lang === 'fa' ? '100% 50%' : '0 50%', duration: 0.6, delay: 0.7, ease: 'steps(8)' });
      gsap.from('.bl-hero .bl-print', { y: -90, rotation: -9, autoAlpha: 0, duration: 0.6, delay: 0.35, ease: stepped('back.out(1.6)', 7) });
      gsap.from('.bl-hero .bl-pin', { y: -46, scale: 1.9, autoAlpha: 0, duration: 0.45, delay: 0.77, ease: stepped('bounce.out', 6) });
      gsap.from('.bl-tag', { y: 14, autoAlpha: 0, duration: 0.5, delay: 0.9, stagger: 0.07, ease: stepped('power3.out', 6) });
    });
  }, { scope: root, dependencies: [lang], revertOnUpdate: true });
  // the list itself comes in again each time the filter changes
  useGSAP(() => {
    if (arrived && tag === null && !filtered.current) return;
    gsap.matchMedia().add(MOTION, () => {
      const feat = root.current?.querySelector('.bl-feat');
      if (feat) {
        gsap.fromTo(feat, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, delay: tag === null ? 1.05 : 0, ease: stepped('power3.out', 6) });
        gsap.from(feat.querySelector('.bl-print'), { y: -90, rotation: 9, autoAlpha: 0, duration: 0.6, delay: tag === null ? 1.25 : 0.15, ease: stepped('back.out(1.6)', 7) });
      }
      const cards = gsap.utils.toArray<HTMLElement>('.bl-card');
      gsap.set(cards, { autoAlpha: 0, y: 60 });
      ScrollTrigger.batch(cards, {
        start: 'top 92%', once: true,
        onEnter: (els) => {
          gsap.to(els, { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.1, ease: stepped('back.out(1.4)', 7), overwrite: true });
          els.forEach((el, i) => gsap.from(el.querySelector('.bl-pin'), { y: -46, scale: 1.9, autoAlpha: 0, duration: 0.45, delay: 0.3 + i * 0.1, ease: stepped('bounce.out', 6) }));
        },
      });
    });
  }, { scope: root, dependencies: [lang, tag], revertOnUpdate: true });

  return (
    <div className="cs bl" ref={root}>
      <BlogTop back={b.home} to={pathFor(lang)} />
      <main className="bl-main">
        <section className="bl-hero">
          <div>
            <StickerTitle as="h1" size="clamp(56px, 9vw, 112px)">{b.title}</StickerTitle>
            <p className="bl-hero__lead">{b.lead}</p>
            <i className="bl-route" aria-hidden="true" />
          </div>
          <span className="bl-print bl-print--me"><i className="bl-pin" aria-hidden="true" /><img src="/blog/kamyar.webp" alt={t.fullName} width="880" height="880" decoding="async" /></span>
        </section>

        {all.length === 0 ? (
          <div className="bl-empty">
            <p>{b.empty}</p>
            <a className="btn" href={links.instagram} target="_blank" rel="noreferrer">{b.emptyCta}</a>
          </div>
        ) : (
          <>
            {borrowed ? <p className="bl-borrowed">{b.borrowed}</p> : null}
            {tags.length > 1 ? (
              <div className="bl-tags" role="group" aria-label={b.all}>
                {[null, ...tags].map((x) => <button key={x ?? ''} type="button" className="bl-tag" aria-pressed={tag === x} onClick={() => filter(x)}>{x ?? b.all}</button>)}
              </div>
            ) : null}
            {first ? (
              <Link className="bl-feat" {...tongue(first)} to={postPath(first) + q} onClick={go(postPath(first) + q)}>
                <Print p={first} />
                <div>
                  <div className="bl-kicker"><span className="bl-chip">{first.tag}</span>{first.draft ? <span className="bl-chip is-draft">{b.draft}</span> : null}<span className="typed"><time dateTime={first.date}>{dateOf(first.date, first.lang)}</time></span></div>
                  <h2>{first.title}</h2>
                  <p>{first.description}</p>
                  <span className="bl-read">{blogCopy[first.lang].read} · {minutes(first)} {blogCopy[first.lang].minRead}</span>
                </div>
              </Link>
            ) : null}
            {rest.length ? (
              <div className="bl-grid">
                {rest.map((p, i) => (
                  <Link key={p.slug} className="bl-card" {...tongue(p)} to={postPath(p) + q} onClick={go(postPath(p) + q)} style={{ '--r': `${i % 2 ? 1.2 : -1}deg` } as CSSProperties}>
                    <Print p={p} />
                    <div className="bl-kicker"><span className="bl-chip">{p.tag}</span>{p.draft ? <span className="bl-chip is-draft">{b.draft}</span> : null}<span className="typed"><time dateTime={p.date}>{dateOf(p.date, p.lang)}</time> · {minutes(p)} {blogCopy[p.lang].minRead}</span></div>
                    <h2>{p.title}</h2>
                    <p>{p.description}</p>
                  </Link>
                ))}
              </div>
            ) : null}
          </>
        )}
      </main>
      <footer className="foot bl-foot">
        <span>{b.title}</span>
        <a className="typed" href={links.instagram} target="_blank" rel="noreferrer">{links.handle}</a>
      </footer>
    </div>
  );
}
