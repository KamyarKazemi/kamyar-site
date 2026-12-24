import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { NotFound } from '../components/NotFound';
import { StickerTitle } from '../components/StickerTitle';
import { blogPath, findPost, postPath, postsIn, type Post } from '../content/blog';
import { blogCopy, type BlogCopy } from '../content/blog/copy';
import { links } from '../content/site';
import { gsap, MOTION, ScrollTrigger, useGSAP } from '../lib/gsap';
import { pathFor, useLanguage } from '../lib/language';
import { stepped } from '../lib/paper';
import { sfx } from '../lib/sfx';
import { landed } from '../lib/landing';
import { tearTitles } from '../timelines/tear';
import { BlogTop, dateOf } from './BlogTop';
import { Sticker, Zoom } from './Dialogs';
import { Code } from './Code';
import { Figure } from './Figures';
import { PageLink } from './PageLink';
import type { StickerFormat, StickerStyle } from './sticker';
import { Rich } from './text';
import { minutes } from './words';
import '../styles/case.css';
import './blog.css';

const SIZES = ['17px', '19px', '22px'];
const PREFS = 'kk-blog-prefs';

interface Prefs { size: number; focus: boolean; sticker: { style: StickerStyle; format: StickerFormat } }

/** The reader's own settings, kept on their device: text size, focus, the last sticker they made. */
function readPrefs(): Prefs {
  const base: Prefs = { size: 1, focus: false, sticker: { style: 'paper', format: 'square' } };
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS) ?? '{}') as Partial<Prefs>;
    return { size: Math.max(0, Math.min(SIZES.length - 1, Math.round(saved.size ?? 1) || 0)), focus: saved.focus === true, sticker: { ...base.sticker, ...saved.sticker } };
  } catch { return base; }
}

/** The posts' addresses: /blog/<slug> in Persian, /en/blog/<slug> in English. Drafts open with ?drafts, or always while developing. */
export function BlogPost() {
  const { lang } = useLanguage();
  const { slug = '' } = useParams();
  const { search } = useLocation();
  const drafts = import.meta.env.DEV || new URLSearchParams(search).has('drafts');
  const post = findPost(lang, slug);
  if (post && (!post.draft || drafts)) return <Reader key={`${lang}/${slug}`} post={post} />;
  const other = findPost(lang === 'en' ? 'fa' : 'en', slug);
  if (other && (!other.draft || drafts)) return <OnlyIn post={other} drafts={drafts} />;
  return <NotFound />;
}

/** A post that exists only in the other language: said plainly, with the way to it. */
function OnlyIn({ post, drafts }: { post: Post; drafts: boolean }) {
  const { lang } = useLanguage();
  const b = blogCopy[lang];
  return (
    <div className="cs bl">
      <BlogTop back={b.back} to={blogPath(lang)} />
      <main className="bl-main bl-only">
        <p className="bl-only__text">{b.onlyIn}</p>
        <PageLink className="btn" to={postPath(post) + (drafts && post.draft ? '?drafts' : '')}>{b.onlyInGo}</PageLink>
      </main>
    </div>
  );
}

function Body({ post, b, onZoom }: { post: Post; b: BlogCopy; onZoom: (el: Element) => void }) {
  return post.blocks.map((x, i) => (
    <div className="bl-row" key={i}>
      {'h' in x ? (x.sub ? <h3>{x.h}</h3> : <h2>{x.h}</h2>)
        : 'p' in x ? <><p><Rich text={x.p} /></p>{x.note ? <aside className="bl-note"><span className="typed">{x.note[0]}</span>{x.note[1]}</aside> : null}</>
        : 'list' in x ? (x.ordered ? <ol>{x.list.map((li, n) => <li key={n}><Rich text={li} /></li>)}</ol> : <ul>{x.list.map((li, n) => <li key={n}><Rich text={li} /></li>)}</ul>)
        : 'img' in x ? (
          <figure className="bl-shot">
            <img src={x.img} alt={x.alt} width={x.width} height={x.height} loading="lazy" decoding="async" />
            {x.cap ? <figcaption>{x.cap}</figcaption> : null}
          </figure>
        )
        : 'video' in x ? (
          <figure className="bl-shot">
            <video src={x.video} poster={x.poster} aria-label={x.alt} width={x.width} height={x.height} controls muted loop playsInline preload="none" />
            {x.cap ? <figcaption>{x.cap}</figcaption> : null}
          </figure>
        )
        : 'code' in x ? <Code text={x.code} file={x.file} b={b} />
        : <Figure kind={x.fig} cap={x.cap} b={b} onZoom={onZoom} />}
    </div>
  ));
}

/** One post: the text, its figures and notes, then the ways on: more posts, the services, and writing to him. */
function Reader({ post }: { post: Post }) {
  const { lang, t } = useLanguage();
  const b = blogCopy[lang], rtl = lang === 'fa';
  const [prefs, setPrefs] = useState(readPrefs);
  const [zoom, setZoom] = useState<Element | null>(null);
  const [sticker, setSticker] = useState<string | null>(null);
  const [stick, setStick] = useState<{ x: number; y: number; text: string } | null>(null);
  const root = useRef<HTMLDivElement>(null), article = useRef<HTMLElement>(null);
  const more = useMemo(() => {
    const others = postsIn(post.lang).filter((p) => p.slug !== post.slug);
    return [...others.filter((p) => p.tag === post.tag), ...others.filter((p) => p.tag !== post.tag)].slice(0, 3);
  }, [post]);
  // arrived straight at this address (from Google, a shared link): the text is already being read, so nothing hides it to bring it in
  const [arrived] = useState(landed);

  useEffect(() => { if (!arrived) scrollTo({ top: 0, behavior: 'instant' }); }, [arrived]);
  useEffect(() => { try { localStorage.setItem(PREFS, JSON.stringify(prefs)); } catch { /* private window: forgotten next time */ } }, [prefs]);
  useEffect(() => { document.body.classList.toggle('bl-focus', prefs.focus); return () => document.body.classList.remove('bl-focus'); }, [prefs.focus]);

  // select a sentence of the post: a button offers it as a sticker
  useEffect(() => {
    const art = article.current; if (!art) return;
    let timer = 0;
    const pick = () => {
      const sel = getSelection(), text = sel && !sel.isCollapsed ? sel.toString().replace(/\s+/g, ' ').trim() : '';
      if (!sel || text.length < 3 || !(art.contains(sel.anchorNode) || art.contains(sel.focusNode))) { setStick(null); return; }
      const r = sel.getRangeAt(0).getBoundingClientRect();
      setStick({ x: Math.max(8, Math.min(innerWidth - 190, r.left + r.width / 2 - 90)), y: Math.max(8, r.top - 56), text: text.length > 280 ? `${text.slice(0, 277).replace(/\s\S*$/, '')}…` : text });
    };
    const later = () => { clearTimeout(timer); timer = window.setTimeout(pick, 10); };
    document.addEventListener('selectionchange', later);
    addEventListener('scroll', later, { passive: true });
    return () => { clearTimeout(timer); document.removeEventListener('selectionchange', later); removeEventListener('scroll', later); };
  }, []);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      // the page arrives as the rest of the site does: the title is torn open, the cover falls and is pinned, the text rises into view
      if (!arrived) {
        gsap.from('.bl-head .bl-kicker', { y: 16, autoAlpha: 0, duration: 0.45, delay: 0.1, ease: stepped('power3.out', 6) });
        tearTitles();
        gsap.from('.bl-cover .bl-print', { y: -90, rotation: -9, autoAlpha: 0, duration: 0.6, delay: 0.45, ease: stepped('back.out(1.6)', 7) });
        gsap.from('.bl-cover .bl-pin', { y: -46, scale: 1.9, autoAlpha: 0, duration: 0.45, delay: 0.87, ease: stepped('bounce.out', 6) });
        gsap.from('.bl-tools', { y: 26, autoAlpha: 0, duration: 0.5, delay: 0.9, ease: stepped('power3.out', 6) });
        const rows = gsap.utils.toArray<HTMLElement>('.bl-row > :not(aside)');
        gsap.set(rows, { autoAlpha: 0, y: 30 });
        ScrollTrigger.batch(rows, { start: 'top 92%', once: true, onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: stepped('power3.out', 6), overwrite: true }) });
      }
      // what is still below the screen comes alive as it is reached: the pen, the margin notes and the figures
      const below = (el: Element) => el.getBoundingClientRect().top > innerHeight * 0.8;
      for (const pen of gsap.utils.toArray<SVGPathElement>('.bl-key path')) {
        const key = pen.closest('mark')!;
        if (below(key)) gsap.fromTo(pen, { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 0.6, ease: 'power2.out', onStart: () => sfx('pen', 0.28), scrollTrigger: { trigger: key, start: 'top 62%', once: true } });
      }
      for (const note of gsap.utils.toArray<HTMLElement>('.bl-note')) {
        if (below(note)) gsap.from(note, { autoAlpha: 0, y: 26, rotation: -8, scale: 0.9, duration: 0.45, ease: 'back.out(2)', scrollTrigger: { trigger: note, start: 'top 80%', once: true } });
      }
      for (const fig of gsap.utils.toArray<HTMLElement>('.bl-fig')) {
        const on = { trigger: fig, start: 'top 70%' };
        if (fig.dataset.fig === 'timeline') {
          if (below(fig)) gsap.from(fig.querySelectorAll('.bl-clip'), { autoAlpha: 0, y: -18, scaleX: 0.4, transformOrigin: '0 50%', duration: 0.3, ease: 'back.out(2.2)', stagger: 0.12, scrollTrigger: { ...on, once: true } });
        } else if (fig.dataset.fig === 'ease') {
          // the two dots keep leaving and landing together for as long as the figure is on screen
          const track = fig.querySelector<HTMLElement>('.bl-track'), [lin, eas] = fig.querySelectorAll('.bl-dot'), run = () => (track?.clientWidth ?? 300) - 28;
          gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 0.5, scrollTrigger: { ...on, start: 'top 95%', end: 'bottom 5%', toggleActions: 'play pause resume pause', invalidateOnRefresh: true } })
            .fromTo(lin!, { x: 0 }, { x: run, duration: 1.8, ease: 'none' }, 0)
            .fromTo(eas!, { x: 0 }, { x: run, duration: 1.8, ease: 'power3.inOut' }, 0);
        } else if (fig.dataset.fig === 'compare') {
          const ba = fig.querySelector<HTMLElement>('.bl-ba'), input = ba?.querySelector('input');
          if (!ba || !input || !below(fig)) continue;
          const at = { x: 92 }, set = () => { input.value = String(at.x); ba.style.setProperty('--x', `${at.x}%`); };
          const sweep = gsap.fromTo(at, { x: 92 }, { x: 40, duration: 1.4, ease: 'power2.inOut', onUpdate: set, scrollTrigger: { ...on, once: true } });
          input.addEventListener('pointerdown', () => sweep.kill(), { once: true });
        }
      }
    });
  }, { scope: root, dependencies: [post.slug], revertOnUpdate: true });

  const set = (next: Partial<Prefs>) => { sfx('key', 0.4); setPrefs((p) => ({ ...p, ...next })); };

  return (
    <div className="cs bl bl--post" ref={root} style={{ '--fs': SIZES[prefs.size] } as CSSProperties}>
      <BlogTop back={b.back} to={blogPath(lang)} />
      <main className="bl-main">
        <article ref={article}>
          <header className="bl-head">
            <div className="bl-kicker">
              <span className="bl-chip">{post.tag}</span>
              {post.draft ? <span className="bl-chip is-draft">{b.draft}</span> : null}
              <span className="typed"><time dateTime={post.date}>{dateOf(post.date, lang)}</time> · {minutes(post)} {b.minRead}</span>
            </div>
            <StickerTitle as="h1" size="clamp(38px, 6.2vw, 76px)" className="bl-title">{post.title}</StickerTitle>
            <p className="bl-by">{b.by} <PageLink className="bl-a" to={pathFor(lang)}>{t.fullName}</PageLink></p>
            <div className="bl-cover">
              <button type="button" className="bl-cover__btn" aria-label={b.zoom.openCover} onClick={(e) => setZoom(e.currentTarget.querySelector('img'))}>
                <span className="bl-print"><i className="bl-pin" aria-hidden="true" /><img src={post.cover.src} alt={post.cover.alt} width={post.cover.width} height={post.cover.height} fetchPriority="high" decoding="async" /></span>
              </button>
            </div>
          </header>

          <div className="bl-tools" role="toolbar" aria-label={b.tools.label}>
            <button type="button" className="bl-tbtn" aria-label={b.tools.smaller} disabled={prefs.size <= 0} onClick={() => set({ size: prefs.size - 1 })}><bdi dir="ltr">A−</bdi></button>
            <button type="button" className="bl-tbtn" aria-label={b.tools.bigger} disabled={prefs.size >= SIZES.length - 1} onClick={() => set({ size: prefs.size + 1 })}><bdi dir="ltr">A+</bdi></button>
            <button type="button" className="bl-tbtn" aria-pressed={prefs.focus} onClick={() => set({ focus: !prefs.focus })}>{b.tools.focus}</button>
          </div>

          <div className="bl-article"><Body post={post} b={b} onZoom={setZoom} /></div>
        </article>

        {post.reel ? <p className="bl-reel"><a className="bl-a" href={post.reel} target="_blank" rel="noreferrer">{b.reel}</a></p> : null}

        <section className="bl-end">
          <h2>{t.contact.label}</h2>
          <p>{b.end}</p>
          <div className="bl-end__go">
            <a className="btn" href={links.telegram} target="_blank" rel="noreferrer">{t.terms.price.button}</a>
            <a className="btn btn--ghost" href={`mailto:${links.email}`}>{t.contact.email}</a>
            <PageLink className="bl-a" to={`${pathFor(lang)}#services`}>{t.services.title}</PageLink>
            <PageLink className="bl-a" to={`${pathFor(lang)}#work`}>{t.hero.primary}</PageLink>
          </div>
        </section>

        {more.length ? (
          <nav className="bl-more" aria-label={b.more}>
            <h2>{b.more}</h2>
            <ul>{more.map((p) => <li key={p.slug}><PageLink className="bl-a" to={postPath(p)}>{p.title}</PageLink><span className="typed">{p.tag} · {minutes(p)} {b.minRead}</span></li>)}</ul>
          </nav>
        ) : null}
      </main>

      <footer className="foot bl-foot">
        <PageLink to={blogPath(lang)}>{b.back}</PageLink>
        <a className="typed" href={links.instagram} target="_blank" rel="noreferrer">{links.handle}</a>
      </footer>

      {stick ? (
        <button type="button" className="bl-tbtn is-red bl-stick" style={{ left: stick.x, top: stick.y }} onPointerDown={(e) => e.preventDefault()}
          onClick={() => { setSticker(stick.text); setStick(null); }}>{b.sticker.make}</button>
      ) : null}
      <Zoom target={zoom} b={b} onClose={() => setZoom(null)} />
      <Sticker text={sticker} title={post.title} rtl={rtl} b={b} choice={prefs.sticker} onChoice={(c) => setPrefs((p) => ({ ...p, sticker: c }))} onClose={() => setSticker(null)} />
    </div>
  );
}
