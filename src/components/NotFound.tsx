import { Link } from 'react-router-dom';
import { links } from '../content/site';
import { pathFor, useLanguage } from '../lib/language';
import { StickerTitle } from './StickerTitle';

export function NotFound() {
  const { lang, t } = useLanguage();
  return (
    <main className="lost">
      <i className="hero__frame" aria-hidden="true" />
      <StickerTitle as="h1" size="clamp(110px, 24vw, 300px)">{t.notFound.title}</StickerTitle>
      <p className="caption lost__text">{t.notFound.text}</p>
      <div className="lost__go">
        <Link className="btn" to={pathFor(lang)}>{t.notFound.back}</Link>
        <a className="btn btn--ghost" href={links.dm} target="_blank" rel="noreferrer">{t.reach}</a>
      </div>
    </main>
  );
}
