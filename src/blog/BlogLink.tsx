import { Link } from 'react-router-dom';
import { blogPath, postsIn } from '../content/blog';
import { blogCopy } from '../content/blog/copy';
import { useLanguage } from '../lib/language';

/** The way into the blog from the home page's footer. It only appears once a post in this language is published (not a draft). */
export function BlogLink() {
  const { lang, turnTo } = useLanguage();
  if (!postsIn(lang).length) return null;
  const to = blogPath(lang);
  return (
    <Link className="typed" to={to} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); turnTo(to); }}>
      {blogCopy[lang].link}
    </Link>
  );
}
