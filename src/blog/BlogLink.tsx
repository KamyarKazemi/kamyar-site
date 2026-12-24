import { blogName, blogPath, hasBlog } from '../content/blog/path';
import { useLanguage } from '../lib/language';
import { PageLink } from './PageLink';

/** The way into the blog from the home page's footer. It only appears once a post in this language is published (not a draft). */
export function BlogLink() {
  const { lang } = useLanguage();
  return hasBlog(lang) ? <PageLink className="typed" to={blogPath(lang)}>{blogName[lang]}</PageLink> : null;
}
