import { useState } from 'react';
import type { BlogCopy } from '../content/blog/copy';

const PART = /(#[^\n]*|"[^"\n]*"|\b(?:class_name|extends|static|func|var|return|if|elif|else|for|in|not|and|or|match|continue|await)\b|@\w+)/;

/** Code in a post: GDScript, coloured just enough to read, with a button that copies it. */
export function Code({ text, file, b }: { text: string; file?: string | undefined; b: BlogCopy }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { void navigator.clipboard?.writeText(text).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600); }, () => undefined); };
  return (
    <div className="bl-code" dir="ltr">
      <div className="bl-code__bar"><span>{file ?? 'GDScript'}</span><button type="button" onClick={copy} aria-live="polite">{copied ? b.code.copied : b.code.copy}</button></div>
      <pre tabIndex={0} aria-label={file ?? b.code.label}><code>{text.split(PART).map((s, i) => (i % 2 ? <i key={i} className={s.startsWith('#') ? 'is-note' : s.startsWith('"') ? 'is-text' : 'is-word'}>{s}</i> : s))}</code></pre>
    </div>
  );
}
