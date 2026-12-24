import type { CSSProperties } from 'react';
import type { Figure as Kind } from '../content/blog';
import type { BlogCopy } from '../content/blog/copy';
import { useLanguage } from '../lib/language';
import { scores } from './scores';
import { digits } from './words';

/** The same frame before and after the look: plain capture, then graded in the game's world. Drawn, not taken from any game. */
const frame = (after: boolean, label: string) => {
  const g = after
    ? { sky0: '#4a1410', sky1: '#1d1a18', hill: '#2b2420', ground: '#181614', boss: '#0d0c0b', eye: '#ff3b2e', hero: '#f6f3ec' }
    : { sky0: '#c9cdd1', sky1: '#9aa3ab', hill: '#8d9298', ground: '#7d8186', boss: '#5d6166', eye: '#e8e8e8', hero: '#4d5156' };
  const id = after ? 'a' : 'b';
  return `<svg viewBox="0 0 640 360" class="bl-ba__${after ? 'after' : 'before'}" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="bl-sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g.sky1}"/><stop offset="1" stop-color="${g.sky0}"/></linearGradient>
    <pattern id="bl-dots-${id}" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="#ce261e" opacity=".45"/></pattern></defs>
    <rect width="640" height="360" fill="url(#bl-sky-${id})"/>
    ${after ? `<rect width="640" height="250" fill="url(#bl-dots-${id})"/>` : ''}
    <path d="M0 250 L90 170 L170 230 L260 150 L350 240 L420 190 L520 245 L640 180 V250 H0Z" fill="${g.hill}"/>
    <rect y="250" width="640" height="110" fill="${g.ground}"/>
    ${after ? '<path d="M40 330 C200 300 330 320 600 270" stroke="#ce261e" stroke-width="5" stroke-dasharray="16 11" fill="none"/>' : ''}
    <path d="M410 252 L430 120 L462 84 L522 88 L552 128 L572 252Z" fill="${g.boss}" ${after ? 'stroke="#ce261e" stroke-width="5"' : ''}/>
    <rect x="470" y="122" width="14" height="7" fill="${g.eye}"/><rect x="502" y="122" width="14" height="7" fill="${g.eye}"/>
    <rect x="150" y="205" width="22" height="46" fill="${g.hero}"/><circle cx="161" cy="194" r="12" fill="${g.hero}"/>
    ${after
      ? `<rect width="640" height="30" fill="#000"/><rect y="330" width="640" height="30" fill="#000"/>
         <text x="200" y="128" transform="rotate(-6 200 128)" font-family="Lalezar" font-size="84" fill="#f6f3ec" stroke="#181614" stroke-width="16" paint-order="stroke fill" stroke-linejoin="round">${label}</text>
         <text x="200" y="128" transform="rotate(-6 200 128)" font-family="Lalezar" font-size="84" fill="#f6f3ec" stroke="#ce261e" stroke-width="5" paint-order="stroke fill">${label}</text>
         <text x="24" y="352" font-family="Courier Prime, monospace" font-weight="700" font-size="14" fill="#f6f3ec" letter-spacing="2">01 — THE BOSS ARRIVES</text>`
      : '<text x="320" y="320" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke fill">The boss arrives</text>'}
  </svg>`;
};
const FRAMES = frame(false, '') + frame(true, 'BOSS');

/** What one NPC wanted to do, four times a second, around a theft: recorded from NPC Minds running, not drawn by hand. */
function Scores({ b }: { b: BlogCopy }) {
  const { lang } = useLanguage(), w = b.scores;
  const X = (t: number) => 54 + ((t - 2) / 11) * 570, Y = (v: number) => 268 - (v / 0.6) * 230;
  const line = (n: number) => scores.map(([t, s], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(s[n] ?? 0).toFixed(1)}`).join('');
  return (
    <svg className="bl-scores" viewBox="0 0 640 320" role="img" aria-label={w.alt}>
      {[0, 0.2, 0.4, 0.6].map((v) => <g key={v}><path d={`M54 ${Y(v)}H624`} className="grid" /><text x="44" y={Y(v) + 4} textAnchor="end">{digits(v, lang, 1)}</text></g>)}
      {[0, 2, 4, 6, 8, 10].map((s) => <text key={s} x={X(2.8 + s)} y="290" textAnchor="middle">{digits(s, lang)}{w.s}</text>)}
      <path d={`M${X(2.8)} 30V268`} className="mark" /><text x={X(2.8) + 7} y="24">{w.theft}</text>
      {[2, 3, 4, 6].map((n) => <path key={n} d={line(n)} className="rest" />)}
      <path d={line(0)} className="on" /><path d={line(5)} className="hot" />
      <text x="624" y={Y(0.43) - 10} textAnchor="end" className="name">{w.carryOn}</text>
      <text x={X(4.4)} y={Y(0.56)} className="name">{w.confront}</text>
      <text x="624" y={Y(0.2) - 6} textAnchor="end">{w.others}</text>
      <text x="339" y="312" textAnchor="middle">{w.axis}</text>
    </svg>
  );
}

const ZoomIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v2H7.4l4.3 4.3-1.4 1.4L6 7.4V10H4zM20 20h-6v-2h2.6l-4.3-4.3 1.4-1.4 4.3 4.3V14h2z" /></svg>;

/** The figures a post can hold. They stand complete on the page; when motion is allowed, BlogPost builds each one as it scrolls into view. */
export function Figure({ kind, cap, b, onZoom }: { kind: Kind; cap: string; b: BlogCopy; onZoom: (el: Element) => void }) {
  return (
    <figure className="bl-fig bl-rise" data-fig={kind}>
      <button type="button" className="bl-zoomit" aria-label={b.zoom.open} onClick={(e) => { const f = e.currentTarget.closest('figure'); if (f) onZoom(f); }}><ZoomIcon /></button>
      {kind === 'timeline' && (
        <div className="bl-tl" dir="ltr">
          <b>V2</b><div className="bl-lane">{['TITLE', 'BOSS', 'HIT'].map((x, i) => <i key={x} className="bl-clip is-red" style={{ left: `${4 + i * 31}%`, width: '24%' }}>{x}</i>)}</div>
          <b>V1</b><div className="bl-lane">{[0, 1, 2, 3, 4].map((i) => <i key={i} className="bl-clip" style={{ left: `${1 + i * 19.6}%`, width: '18%' }}>SHOT {i + 1}</i>)}</div>
          <b>A1</b><div className="bl-lane">{[0, 1, 2, 3].map((i) => <i key={i} className="bl-clip is-wave" style={{ left: `${1 + i * 24.5}%`, width: '23%' }} />)}</div>
        </div>
      )}
      {kind === 'ease' && (
        <div className="bl-tl" dir="ltr">
          <b>LIN</b><div className="bl-track"><i className="bl-dot" /></div>
          <b>EASE</b><div className="bl-track"><i className="bl-dot is-red" /></div>
        </div>
      )}
      {kind === 'scores' && <Scores b={b} />}
      {kind === 'compare' && (
        <div className="bl-ba" dir="ltr" style={{ '--x': '50%' } as CSSProperties}>
          <div className="bl-ba__frames" dangerouslySetInnerHTML={{ __html: FRAMES }} />
          <i className="bl-ba__line" aria-hidden="true" />
          <span className="bl-ba__tag">{b.compare.before}</span><span className="bl-ba__tag is-after">{b.compare.after}</span>
          <input type="range" min="0" max="100" defaultValue="50" aria-label={b.compare.label}
            onInput={(e) => (e.currentTarget.parentElement as HTMLElement).style.setProperty('--x', `${e.currentTarget.value}%`)} />
        </div>
      )}
      <figcaption>{cap}</figcaption>
    </figure>
  );
}
