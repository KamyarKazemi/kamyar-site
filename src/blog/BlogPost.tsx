import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as KeyEvent, type PointerEvent as PressEvent, type ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { NotFound } from '../components/NotFound';
import { StickerTitle } from '../components/StickerTitle';
import { blogPath, findPost, postPath, type Post } from '../content/blog';
import { blogCopy, type BlogCopy } from '../content/blog/copy';
import { links } from '../content/site';
import { gsap, MOTION, ScrollTrigger, useGSAP } from '../lib/gsap';
import { useLanguage } from '../lib/language';
import { stepped } from '../lib/paper';
import { sfx } from '../lib/sfx';
import { applyHead } from '../seo/head';
import { postPage } from '../seo/pages';
import { tearTitles } from '../timelines/tear';
import { BlogTop, dateOf } from './BlogTop';
import { Sticker, Zoom } from './Dialogs';
import { Figure } from './Figures';
import type { StickerFormat, StickerStyle } from './sticker';
import { audio, Spool, Tape, Voice } from './tape';
import { chapters, clock, plain, script, type Run } from './timing';
import '../styles/case.css';
import './blog.css';

const PPS = 64;                       // pixels of film per second of voice
const SIZES = ['17px', '19px', '22px'];
const SPEEDS = [0.75, 1, 1.5];
const PREFS = 'kk-blog-prefs';

interface Prefs { size: number; focus: boolean; follow: boolean; speed: number; sticker: { style: StickerStyle; format: StickerFormat } }

/** The reader's own settings, kept on their device: text size, focus, following the voice, speed, the last sticker they made. */
function readPrefs(): Prefs {
  const motion = typeof matchMedia === 'function' ? matchMedia(MOTION).matches : true;
  const base: Prefs = { size: 1, focus: false, follow: motion, speed: 1, sticker: { style: 'paper', format: 'square' } };
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS) ?? '{}') as Partial<Prefs>;
    const out: Prefs = { ...base, ...saved, sticker: { ...base.sticker, ...saved.sticker } };
    if (!SPEEDS.includes(out.speed)) out.speed = 1;
    out.size = Math.max(0, Math.min(SIZES.length - 1, Math.round(out.size) || 0));
    return out;
  } catch { return base; }
}

const Icon = { play: 'M6 4l15 8-15 8z', pause: 'M5 4h5v16H5zM14 4h5v16h-5z', rew: 'M11 5v14L2 12zM22 5v14l-9-7z', fwd: 'M13 5v14l9-7zM2 5v14l9-7z' };
const Svg = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

/** The posts' addresses: /blog/<slug> in Persian, /en/blog/<slug> in English. Drafts open with ?drafts, or always while developing. */
export function BlogPost() {
  const { lang } = useLanguage();
  const { slug = '' } = useParams();
  const { search } = useLocation();
  const drafts = import.meta.env.DEV || new URLSearchParams(search).has('drafts');
  const post = findPost(lang, slug);
  if (post && (!post.draft || drafts)) return <Reader key={`${lang}/${slug}`} post={post} drafts={drafts} />;
  const other = findPost(lang === 'en' ? 'fa' : 'en', slug);
  if (other && (!other.draft || drafts)) return <OnlyIn post={other} drafts={drafts} />;
  return <NotFound />;
}

/** A post that exists only in the other language: said plainly, with the way to it. */
function OnlyIn({ post, drafts }: { post: Post; drafts: boolean }) {
  const { lang } = useLanguage();
  const b = blogCopy[lang];
  useEffect(() => applyHead({ ...postPage(post), noindex: true }), [post]);
  return (
    <div className="cs bl">
      <BlogTop back={b.back} to={blogPath(lang)} />
      <main className="bl-main bl-only">
        <p className="bl-only__text">{b.onlyIn}</p>
        <Link className="btn" to={postPath(post) + (drafts && post.draft ? '?drafts' : '')}>{b.onlyInGo}</Link>
      </main>
    </div>
  );
}

/** The red pen under a key phrase: drawn as the voice says it. */
const Pen = () => (
  <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
    <path d="M1 6 C22 3 48 8 72 4 S92 6 99 5" fill="none" stroke="#ce261e" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset="1" />
  </svg>
);

/** Every word is its own span, so the voice can ink it; key phrases carry the pen. */
function Said({ runs, words }: { runs: Run[]; words: { w: string; t: number }[] }): ReactNode {
  const word = (i: number) => <span key={i} className="bl-w" data-i={i}>{words[i]!.w}</span>;
  const spaced = (ids: number[]) => ids.map((i, n) => <Fragment key={i}>{n ? ' ' : null}{word(i)}</Fragment>);
  return runs.map((r, n) => (
    <Fragment key={n}>
      {n ? ' ' : null}
      {r.key ? <mark className="bl-key" data-at={words[r.words[0]!]!.t}>{spaced(r.words)}<Pen /></mark> : spaced(r.words)}
    </Fragment>
  ));
}

/** One post: the text, read along with his recording on a tape at the bottom of the screen. */
function Reader({ post, drafts }: { post: Post; drafts: boolean }) {
  const { lang } = useLanguage();
  const b: BlogCopy = blogCopy[lang], rtl = lang === 'fa';
  const [prefs, setPrefs] = useState(readPrefs);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const [voice, setVoice] = useState<Voice | null>(null);
  const [voiceName, setVoiceName] = useState('');      // a recording picked for a draft preview; empty for the post's own
  const [status, setStatus] = useState('');
  const [starts, setStarts] = useState<number[]>();
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState<Element | null>(null);
  const [sticker, setSticker] = useState<string | null>(null);
  const [stick, setStick] = useState<{ x: number; y: number; text: string } | null>(null);

  const s = useMemo(() => script(post, voice?.duration ?? post.audio?.duration, voiceName ? undefined : starts), [post, voice, voiceName, starts]);

  const root = useRef<HTMLDivElement>(null), article = useRef<HTMLElement>(null);
  const film = useRef<HTMLDivElement>(null), strip = useRef<HTMLDivElement>(null), clockEl = useRef<HTMLSpanElement>(null), hint = useRef<HTMLSpanElement>(null);
  const engine = useRef<{ tape: Tape; play: () => void; jump: (t: number) => void; hold: (d: -1 | 0 | 1) => void; reflect: () => void } | null>(null);
  const saved = useRef({ time: 0, playing: false, started: false });
  const wantPlay = useRef(false), loading = useRef(false), spool = useRef<Spool | null>(null);

  // the head of the page, for link previews when it is shared from inside the site; drafts are kept out of search
  useEffect(() => applyHead(postPage(post)), [post]);
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }); }, []);
  useEffect(() => { try { localStorage.setItem(PREFS, JSON.stringify(prefs)); } catch { /* private window: forgotten next time */ } }, [prefs]);
  useEffect(() => { document.body.classList.toggle('bl-focus', prefs.focus); return () => document.body.classList.remove('bl-focus'); }, [prefs.focus]);
  useEffect(() => { if (engine.current) engine.current.tape.speed = prefs.speed; }, [prefs.speed]);
  useEffect(() => { engine.current?.reflect(); }, [prefs.follow]);
  // the recording's own word times, when there are some: the words then ink exactly as they are said
  useEffect(() => {
    const url = post.audio?.timings; if (!url) return;
    let live = true;
    fetch(url).then((r) => r.json()).then((list: unknown) => { if (live && Array.isArray(list) && list.every((n) => typeof n === 'number')) setStarts(list); }).catch(() => {});
    return () => { live = false; };
  }, [post]);

  // what the film shows: chapter pins, notes and figures on V2, each sentence as a clip on V1, a bar per word on A1
  const reel = useMemo(() => {
    const W = s.words, sentences: { a: number; b: number; label: string }[] = [];
    let from = 0;
    W.forEach((w, i) => {
      const next = W[i + 1];
      if (/[.!?؟]$/.test(w.w) || (w.heading && !next?.heading)) {
        sentences.push({ a: W[from]!.t, b: Math.min(next ? next.t - 0.15 : s.duration, w.t + 0.7), label: `${W[from]!.w} ${W[from + 1]?.w ?? ''}` });
        from = i + 1;
      }
    });
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bars = W.map((w) => ({ t: w.t, h: 30 + Math.min(70, w.w.length * 7) * (0.6 + rnd() * 0.4) }));
    const figs = s.blocks.flatMap((x, i) => (x.kind === 'fig' ? [{ at: x.at, span: (s.blocks[i + 1]?.at ?? s.duration) - x.at }] : []));
    const notes = s.blocks.flatMap((x) => (x.kind === 'p' && x.note ? [x.at + 0.8] : []));
    return { sentences, bars, figs, notes, chapters: chapters(s, b.tape.chapter), secs: Array.from({ length: Math.ceil(s.duration / 5) + 1 }, (_, i) => i * 5) };
  }, [s, b]);

  // the engine: the tape drives the words, the pen, the notes and the figures, both ways, at any speed
  useEffect(() => {
    const art = article.current, filmEl = film.current, stripEl = strip.current, clockOut = clockEl.current;
    if (!art || !filmEl || !stripEl || !clockOut) return;
    const motion = matchMedia(MOTION).matches, W = s.words;
    const spans = [...art.querySelectorAll<HTMLElement>('.bl-w')];
    const keys = [...art.querySelectorAll<HTMLElement>('.bl-key')].map((el) => ({ el, at: Number(el.dataset.at) }));
    let started = saved.current.started, inked = -1, scrolledAt = 0, followedAt = 0;

    // everything that arrives on its cue sits on one paused timeline: the tape plays it, forwards and backwards
    let tl = gsap.timeline({ paused: true });
    const ctx = gsap.context(() => {
      tl = gsap.timeline({ paused: true });
      tl.set({}, {}, s.duration);
      if (!motion) return;
      art.querySelectorAll<HTMLElement>('.bl-note').forEach((n) => {
        tl.fromTo(n, { autoAlpha: 0, y: 26, rotation: -8, scale: 0.9 }, { autoAlpha: 1, y: 0, rotation: 2, scale: 1, duration: 0.45, ease: 'back.out(2)' }, Number(n.dataset.at));
      });
      s.blocks.forEach((x, i) => {
        if (x.kind !== 'fig') return;
        const fig = art.querySelector<HTMLElement>(`[data-block="${i}"] figure`); if (!fig) return;
        const span = Math.max(1.5, (s.blocks[i + 1]?.at ?? s.duration) - x.at);
        if (x.fig === 'timeline') {
          tl.fromTo(fig.querySelectorAll('.bl-clip'), { autoAlpha: 0, y: -18, scaleX: 0.4, transformOrigin: '0 50%' }, { autoAlpha: 1, y: 0, scaleX: 1, duration: 0.3, ease: 'back.out(2.2)', stagger: span * 0.06 }, x.at);
        } else if (x.fig === 'ease') {
          const track = fig.querySelector<HTMLElement>('.bl-track'), run = () => (track?.clientWidth ?? 300) - 28;
          const [lin, eas] = fig.querySelectorAll('.bl-dot');
          tl.fromTo(lin!, { x: 0 }, { x: run, duration: span * 0.8, ease: 'none' }, x.at + 0.3);
          tl.fromTo(eas!, { x: 0 }, { x: run, duration: span * 0.8, ease: 'power3.inOut' }, x.at + 0.3);
        } else {
          const ba = fig.querySelector<HTMLElement>('.bl-ba'), input = ba?.querySelector('input');
          if (!ba || !input) return;
          const sw = { x: 92 }, set = () => { input.value = String(sw.x); ba.style.setProperty('--x', `${sw.x}%`); };
          tl.fromTo(sw, { x: 92 }, { x: 8, duration: span * 0.66, ease: 'power2.inOut', onUpdate: set, immediateRender: false }, x.at + 0.4);
        }
      });
    }, art);

    const reflect = () => art.classList.toggle('is-reading', started && prefsRef.current.follow);
    const draw = (time: number) => {
      filmEl.style.transform = `translateX(${stripEl.clientWidth / 2 - time * PPS}px)`;
      clockOut.textContent = `${clock(time)} / ${clock(s.duration)}`;
      stripEl.setAttribute('aria-valuenow', String(Math.round(time)));
      stripEl.setAttribute('aria-valuetext', clock(time));
      tl.time(Math.min(time, tl.duration()));
      if (!started) return;
      // ink every word already said; un-ink when the tape goes back
      let n = inked;
      while (n + 1 < W.length && W[n + 1]!.t <= time) n++;
      while (n >= 0 && W[n]!.t > time) n--;
      if (n === inked) return;
      const lo = Math.max(0, Math.min(n, inked) + 1), hi = Math.max(n, inked);
      for (let i = lo; i <= hi; i++) spans[i]?.classList.toggle('ink', i <= n);
      spans[inked]?.classList.remove('now');
      spans[n]?.classList.add('now');
      inked = n;
      for (const k of keys) k.el.classList.toggle('on', time >= k.at + 0.2);
      // the line being said stays in view while it plays, unless the reader scrolled away or turned following off
      const el = spans[n];
      if (el && prefsRef.current.follow && tape.playing && performance.now() - followedAt > 4000) {
        const r = el.getBoundingClientRect(), dock = stripEl.closest('.bl-dock')?.clientHeight ?? 120;
        if (r.top < 140 || r.bottom > innerHeight - dock - 40) { scrolledAt = performance.now(); scrollTo({ top: scrollY + r.top - innerHeight * 0.38, behavior: motion ? 'smooth' : 'auto' }); }
      }
    };

    const tape = new Tape(s.duration, draw, voice, spool.current);
    tape.speed = prefsRef.current.speed;
    tape.time = Math.min(saved.current.time, s.duration);
    const setPlay = (on: boolean) => { tape.playing = on; setPlaying(on); };
    tape.onEnd = () => setPlay(false);
    if (wantPlay.current || saved.current.playing) { wantPlay.current = false; setPlay(true); }

    const startReading = () => { if (started) return; started = true; stripEl.classList.add('is-used'); hint.current?.classList.add('is-gone'); reflect(); };
    const wake = () => {
      const c = audio();
      if (c && !spool.current) spool.current = new Spool(c);
      tape.spool = spool.current;
      startReading();
    };
    const jump = (t: number) => { wake(); tape.scrubTo(t); };
    const play = () => {
      wake();
      // the post's recording is only fetched when the reader first presses play
      if (!tape.playing && post.audio && !voice && !voiceName) {
        if (loading.current) return;
        loading.current = true;
        setStatus(b.preview.loading);
        Voice.load(post.audio.src, post.audio.duration).then(
          (v) => { wantPlay.current = true; setStatus(''); setVoice(v); },
          () => { setStatus(b.tape.failed); setPlay(true); },
        ).finally(() => { loading.current = false; });
        return;
      }
      if (tape.time >= s.duration - 0.05) tape.scrubTo(0);
      setPlay(!tape.playing);
    };
    const hold = (d: -1 | 0 | 1) => { if (d) wake(); tape.held = d; };
    engine.current = { tape, play, jump, hold, reflect };
    if (started) { stripEl.classList.add('is-used'); hint.current?.classList.add('is-gone'); }
    reflect();

    // the film moves by hand: drag it, flick it with a wheel, or step through it with the keys
    let drag: { x: number; moved: number } | null = null;
    const down = (e: PointerEvent) => { if ((e.target as Element).closest('.bl-chap')) return; wake(); stripEl.setPointerCapture(e.pointerId); drag = { x: e.clientX, moved: 0 }; };
    const move = (e: PointerEvent) => { if (!drag) return; const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); tape.scrubBy(-dx / PPS); };
    const up = (e: PointerEvent) => {
      if (!drag) return;
      if (drag.moved < 4) { const r = stripEl.getBoundingClientRect(); tape.scrubTo(tape.time + (e.clientX - r.left - r.width / 2) / PPS); }
      drag = null;
    };
    const cancel = () => { drag = null; };
    const wheel = (e: WheelEvent) => { e.preventDefault(); wake(); tape.scrubBy(((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / PPS) * 0.6); };
    const stripKey = (e: KeyboardEvent) => {
      const to = { Home: 0, End: s.duration, PageUp: tape.time - 15, PageDown: tape.time + 15 }[e.key];
      if (to !== undefined) { e.preventDefault(); jump(to); }
    };
    // anywhere on the page: space plays and pauses, the arrows wind the tape while they are held
    const keydown = (e: KeyboardEvent) => {
      const at = e.target as Element;
      if (document.querySelector('dialog[open]') || at.closest('input, textarea, select, [contenteditable]')) return;
      if (e.code === 'Space' && !e.repeat && !at.closest('button, a, summary')) { e.preventDefault(); play(); }
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.repeat && !e.altKey && !e.metaKey && !e.ctrlKey) { e.preventDefault(); hold(e.key === 'ArrowLeft' ? -1 : 1); }
    };
    const keyup = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') hold(0); };
    const reading = () => { if (performance.now() - scrolledAt > 900) followedAt = performance.now(); };
    const ro = new ResizeObserver(() => { tape.redraw(); draw(tape.time); });
    stripEl.addEventListener('pointerdown', down); stripEl.addEventListener('pointermove', move);
    stripEl.addEventListener('pointerup', up); stripEl.addEventListener('pointercancel', cancel);
    stripEl.addEventListener('wheel', wheel, { passive: false }); stripEl.addEventListener('keydown', stripKey);
    addEventListener('keydown', keydown); addEventListener('keyup', keyup);
    addEventListener('wheel', reading, { passive: true }); addEventListener('touchmove', reading, { passive: true });
    ro.observe(stripEl);
    draw(tape.time);

    return () => {
      saved.current = { time: tape.time, playing: tape.playing, started };
      engine.current = null;
      tape.stop();
      ctx.revert();
      ro.disconnect();
      stripEl.removeEventListener('pointerdown', down); stripEl.removeEventListener('pointermove', move);
      stripEl.removeEventListener('pointerup', up); stripEl.removeEventListener('pointercancel', cancel);
      stripEl.removeEventListener('wheel', wheel); stripEl.removeEventListener('keydown', stripKey);
      removeEventListener('keydown', keydown); removeEventListener('keyup', keyup);
      removeEventListener('wheel', reading); removeEventListener('touchmove', reading);
      spans.forEach((el) => el.classList.remove('ink', 'now'));
      keys.forEach((k) => k.el.classList.remove('on'));
    };
  }, [s, voice, voiceName, post, b]);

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

  // the page arrives as the rest of the site does: the title is torn open, the cover falls and is pinned, the text rises into view
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      gsap.from('.bl-head .bl-kicker', { y: 16, autoAlpha: 0, duration: 0.45, delay: 0.1, ease: stepped('power3.out', 6) });
      tearTitles();
      gsap.from('.bl-cover .bl-print', { y: -90, rotation: -9, autoAlpha: 0, duration: 0.6, delay: 0.45, ease: stepped('back.out(1.6)', 7) });
      gsap.from('.bl-cover .bl-pin', { y: -46, scale: 1.9, autoAlpha: 0, duration: 0.45, delay: 0.87, ease: stepped('bounce.out', 6) });
      gsap.from(['.bl-how', '.bl-tools'], { y: 26, autoAlpha: 0, duration: 0.5, delay: 0.9, stagger: 0.07, ease: stepped('power3.out', 6) });
      gsap.from('.bl-dock', { yPercent: 115, duration: 0.6, delay: 0.6, ease: stepped('back.out(1.5)', 7) });
      gsap.from('.bl-ctrl button', { scale: 0, rotation: -25, duration: 0.4, delay: 1, stagger: 0.08, ease: stepped('back.out(2.5)', 5) });
      gsap.from('.bl-hint', { scale: 0, rotation: -14, duration: 0.45, delay: 1.4, ease: stepped('back.out(2.5)', 5) });
      const rows = gsap.utils.toArray<HTMLElement>('.bl-row > p, .bl-row > h2, .bl-row > figure');
      gsap.set(rows, { autoAlpha: 0, y: 30 });
      ScrollTrigger.batch(rows, { start: 'top 92%', once: true, onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: stepped('power3.out', 6), overwrite: true }) });
    });
  }, { scope: root, dependencies: [post.slug], revertOnUpdate: true });

  const set = (next: Partial<Prefs>) => { sfx('key', 0.4); setPrefs((p) => ({ ...p, ...next })); };
  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    audio();
    setStatus(`${b.preview.loading} ${file.name}…`);
    try { const v = await Voice.load(file); setVoiceName(file.name); setVoice(v); setStatus(''); }
    catch { setStatus(b.preview.bad); }
  };
  const ts = (t: number) => <button type="button" className="bl-ts" onClick={() => engine.current?.jump(t)} aria-label={`${b.transcript.from} ${clock(t)}`}>{clock(t)}</button>;
  const at = (runs: Run[]) => s.words[runs[0]!.words[0]!]!.t;
  const tapeLength = clock(s.duration);
  const holdProps = (d: -1 | 1) => ({
    onPointerDown: (e: PressEvent<HTMLButtonElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add('is-held'); engine.current?.hold(d); },
    onPointerUp: (e: PressEvent<HTMLButtonElement>) => { e.currentTarget.classList.remove('is-held'); engine.current?.hold(0); },
    onPointerCancel: (e: PressEvent<HTMLButtonElement>) => { e.currentTarget.classList.remove('is-held'); engine.current?.hold(0); },
    onLostPointerCapture: (e: PressEvent<HTMLButtonElement>) => { e.currentTarget.classList.remove('is-held'); engine.current?.hold(0); },
    // a key press on the focused button steps five seconds
    onKeyDown: (e: KeyEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); const en = engine.current; en?.jump(en.tape.time + d * 5); } },
  });

  return (
    <div className="cs bl bl--post" ref={root} style={{ '--fs': SIZES[prefs.size] } as CSSProperties}>
      <BlogTop back={b.back} to={blogPath(lang)} />
      <main className="bl-main">
        <div className="bl-head">
          <div className="bl-kicker">
            <span className="bl-chip">{post.tag}</span>
            {post.draft ? <span className="bl-chip is-draft">{b.draft}</span> : null}
            <span className="typed"><time dateTime={post.date}>{dateOf(post.date, lang)}</time> · {tapeLength} {b.listen.toUpperCase()}</span>
          </div>
          <StickerTitle as="h1" size="clamp(38px, 6.2vw, 76px)" className="bl-title">{post.title}</StickerTitle>
          <div className="bl-cover">
            <button type="button" className="bl-cover__btn" aria-label={b.zoom.openCover} onClick={(e) => setZoom(e.currentTarget.querySelector('img'))}>
              <span className="bl-print"><i className="bl-pin" aria-hidden="true" /><img src={post.cover.src} alt={post.cover.alt} width={post.cover.width} height={post.cover.height} decoding="async" /></span>
            </button>
          </div>
          <p className="bl-how">{b.how}</p>
        </div>

        <div className="bl-tools" role="toolbar" aria-label={b.tools.label}>
          <button type="button" className="bl-tbtn" aria-label={b.tools.smaller} disabled={prefs.size <= 0} onClick={() => set({ size: prefs.size - 1 })}>A−</button>
          <button type="button" className="bl-tbtn" aria-label={b.tools.bigger} disabled={prefs.size >= SIZES.length - 1} onClick={() => set({ size: prefs.size + 1 })}>A+</button>
          <button type="button" className="bl-tbtn" aria-pressed={prefs.focus} onClick={() => set({ focus: !prefs.focus })}>{b.tools.focus}</button>
          <button type="button" className="bl-tbtn" aria-pressed={prefs.follow} onClick={() => set({ follow: !prefs.follow })}>{b.tools.follow}</button>
        </div>

        <article className="bl-article" ref={article}>
          {s.blocks.map((x, i) => (
            <div className="bl-row" key={i} data-block={i}>
              {x.kind === 'h' && <h2><Said runs={x.runs} words={s.words} /></h2>}
              {x.kind === 'p' && <p><Said runs={x.runs} words={s.words} /></p>}
              {x.kind === 'p' && x.note && <aside className="bl-note" data-at={x.at + 0.8}><span className="typed">{x.note[0]}</span>{x.note[1]}</aside>}
              {x.kind === 'fig' && <Figure kind={x.fig} cap={x.cap} b={b} onZoom={setZoom} />}
            </div>
          ))}
        </article>

        <details className="bl-transcript">
          <summary>{b.transcript.title}</summary>
          {s.blocks.map((x, i) => x.kind === 'h' ? <h3 key={i}>{ts(at(x.runs))} {plain(s, x.runs)}</h3>
            : x.kind === 'fig' ? <p key={i} className="bl-transcript__fig">[{x.cap}]</p>
            : <p key={i}>{ts(at(x.runs))} {plain(s, x.runs)}</p>)}
        </details>
        {post.draft ? <p className="bl-sample">{voiceName ? b.preview.noteVoice : post.audio ? null : b.preview.note}</p> : null}
      </main>

      <footer className="foot bl-foot">
        <span>{blogCopy[lang].title}</span>
        <a className="typed" href={links.instagram} target="_blank" rel="noreferrer">{links.handle}</a>
      </footer>

      <div className="bl-dock" role="region" aria-label={b.tape.region} dir="ltr">
        <div className="bl-ctrl">
          <button type="button" aria-label={b.tape.rewind} {...holdProps(-1)}><Svg d={Icon.rew} /></button>
          <button type="button" className="bl-play" aria-label={playing ? b.tape.pause : b.tape.play} onClick={(e) => { if (matchMedia(MOTION).matches) gsap.fromTo(e.currentTarget, { scale: 0.84 }, { scale: 1, duration: 0.3, ease: stepped('back.out(3)', 4) }); engine.current?.play(); }}>
            <Svg d={playing ? Icon.pause : Icon.play} />
          </button>
          <button type="button" aria-label={b.tape.forward} {...holdProps(1)}><Svg d={Icon.fwd} /></button>
        </div>
        <div className="bl-strip" ref={strip} tabIndex={0} role="slider" aria-label={b.tape.strip} aria-valuemin={0} aria-valuemax={Math.round(s.duration)} aria-valuenow={0} aria-valuetext="00:00">
          <div className="bl-film" ref={film} style={{ width: s.duration * PPS }}>
            <div className="bl-ruler">{reel.secs.map((x) => <span key={x} className="bl-sec" style={{ left: x * PPS }}>{clock(x)}</span>)}</div>
            <div className="bl-v2">
              {reel.notes.map((x) => <i key={`n${x}`} className="is-red" style={{ left: x * PPS, width: 56 }}>NOTE</i>)}
              {reel.figs.map((f) => <i key={`f${f.at}`} className="is-red" style={{ left: f.at * PPS, width: Math.max(20, (f.span - 0.3) * PPS) }}>FIG</i>)}
              {reel.chapters.map((c) => <button key={c.t} type="button" className="bl-chap" tabIndex={-1} style={{ left: c.t * PPS }} title={`${b.tape.jump} ${c.label}`} onClick={() => engine.current?.jump(c.t)}>{c.label.toUpperCase()}</button>)}
            </div>
            <div className="bl-v1">{reel.sentences.map((x) => <i key={x.a} style={{ left: x.a * PPS, width: Math.max(4, (x.b - x.a) * PPS) }} dir="auto">{x.label}</i>)}</div>
            <div className="bl-a1">{reel.bars.map((x, i) => <b key={i} style={{ left: x.t * PPS, height: `${x.h}%` }} />)}</div>
          </div>
          <i className="bl-head-mark" aria-hidden="true" />
          <span className="bl-hint" ref={hint}>{b.tape.hint}</span>
        </div>
        <div className="bl-side">
          <div className="bl-clockrow">
            <span className="bl-clock" ref={clockEl}>00:00 / {tapeLength}</span>
            <button type="button" className="bl-tbtn bl-speed" aria-label={`${b.tape.speed} ${prefs.speed}×`} onClick={() => set({ speed: SPEEDS[(SPEEDS.indexOf(prefs.speed) + 1) % SPEEDS.length]! })}>{prefs.speed}×</button>
          </div>
          {drafts && post.draft ? (
            <label className="bl-file"><input type="file" accept="audio/mpeg,audio/mp3,audio/wav,audio/*" onChange={(e) => void pickFile(e.currentTarget.files?.[0])} />{voiceName ? b.preview.change : b.preview.pick}</label>
          ) : null}
          <span className="bl-src" role="status" dir={rtl ? 'rtl' : 'ltr'}>{status || (voiceName ? `${b.preview.voice}: ${voiceName}` : post.audio ? null : b.preview.clock)}</span>
        </div>
      </div>

      {stick ? (
        <button type="button" className="bl-tbtn is-red bl-stick" style={{ left: stick.x, top: stick.y }} onPointerDown={(e) => e.preventDefault()}
          onClick={() => { setSticker(stick.text); setStick(null); }}>{b.sticker.make}</button>
      ) : null}
      <Zoom target={zoom} b={b} onClose={() => setZoom(null)} />
      <Sticker text={sticker} title={post.title} rtl={rtl} b={b} choice={prefs.sticker} onChoice={(c) => setPrefs((p) => ({ ...p, sticker: c }))} onClose={() => setSticker(null)} />
    </div>
  );
}
