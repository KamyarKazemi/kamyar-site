import { Link } from 'react-router-dom';
import { blogCopy } from '../content/blog/copy';
import { links, type Lang } from '../content/site';
import { useLanguage } from '../lib/language';

export const dateOf = (iso: string, lang: Lang): string =>
  new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

/** The blog's bar: the way back, the page's name, the language switch and the way to get in touch, as on the case study. */
export function BlogTop({ back, to }: { back: string; to: string }) {
  const { lang, t, toggle, turnTo } = useLanguage();
  const b = blogCopy[lang], rtl = lang === 'fa';
  return (
    <header className="cs-top bl-top">
      <Link className="cs-top__back" to={to} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); turnTo(to); }}>{rtl ? '→' : '←'} {back}</Link>
      <span className="note cs-top__kicker">{b.kicker}</span>
      <button type="button" className="head__lang cs-top__lang" onClick={toggle} aria-label={t.otherLangName}>
        <i className={`head__knob${rtl ? ' is-fa' : ''}`} aria-hidden="true" />
        <span aria-current={rtl ? undefined : 'true'}>EN</span><span aria-current={rtl ? 'true' : undefined}>FA</span>
      </button>
      <a className="btn btn--sm cs-top__cta" href={links.dm} target="_blank" rel="noreferrer">{t.reach}</a>
    </header>
  );
}

