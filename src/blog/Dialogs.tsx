import { useEffect, useRef, useState } from 'react';
import type { BlogCopy } from '../content/blog/copy';
import { gsap, MOTION } from '../lib/gsap';
import { stepped } from '../lib/paper';
import { sfx } from '../lib/sfx';
import { drawSticker, FORMATS, STYLES, type StickerFormat, type StickerStyle } from './sticker';

/** A figure or the cover at full size: the wheel or a pinch zooms, a drag moves it, Esc closes. */
export function Zoom({ target, b, onClose }: { target: Element | null; b: BlogCopy; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), stage = useRef<HTMLDivElement>(null), item = useRef<HTMLDivElement>(null);
  const z = useRef({ s: 1, x: 0, y: 0 });
  const [pct, setPct] = useState(100);
  const paint = () => { const { s, x, y } = z.current; if (item.current) item.current.style.transform = `translate(${x}px,${y}px) scale(${s})`; setPct(Math.round(s * 100)); };
  const zoomAt = (next: number, px?: number, py?: number) => {
    const r = stage.current?.getBoundingClientRect(); if (!r) return;
    const s = Math.min(6, Math.max(1, next)), c = z.current;
    const cx = (px ?? r.left + r.width / 2) - r.left - r.width / 2, cy = (py ?? r.top + r.height / 2) - r.top - r.height / 2;
    c.x += (cx - c.x) * (1 - s / c.s); c.y += (cy - c.y) * (1 - s / c.s); c.s = s;
    if (s === 1) { c.x = 0; c.y = 0; }
    paint();
  };
  const fit = () => { z.current = { s: 1, x: 0, y: 0 }; paint(); };

  useEffect(() => {
    const d = dialog.current, box = item.current;
    if (!target || !d || !box) return;
    const copy = target.cloneNode(true) as Element;
    copy.querySelectorAll('.bl-zoomit, input').forEach((x) => x.remove());
    box.replaceChildren(copy);
    fit();
    d.showModal();
    sfx('swish', 0.4);
    if (window.matchMedia(MOTION).matches) gsap.from(box, { scale: 0.85, rotation: -2, autoAlpha: 0, duration: 0.35, ease: stepped('back.out(1.8)', 5), clearProps: 'scale,rotation,opacity,visibility' });
  }, [target]);

  useEffect(() => {
    const el = stage.current; if (!el) return;
    const pts = new Map<number, [number, number]>(); let pinch = 0;
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoomAt(z.current.s * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); };
    const down = (e: PointerEvent) => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); };
    const move = (e: PointerEvent) => {
      const was = pts.get(e.pointerId); if (!was) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) {
        const [a, c] = [...pts.values()] as [[number, number], [number, number]], d = Math.hypot(a[0] - c[0], a[1] - c[1]);
        if (pinch) zoomAt(z.current.s * (d / pinch), (a[0] + c[0]) / 2, (a[1] + c[1]) / 2);
        pinch = d;
      } else if (z.current.s > 1) { z.current.x += e.clientX - was[0]; z.current.y += e.clientY - was[1]; paint(); }
    };
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
    const dbl = (e: MouseEvent) => zoomAt(z.current.s > 1.2 ? 1 : 2.5, e.clientX, e.clientY);
    el.addEventListener('wheel', wheel, { passive: false }); el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('dblclick', dbl);
    return () => { el.removeEventListener('wheel', wheel); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('dblclick', dbl); };
  }, []);

  return (
    <dialog className="bl-dialog bl-zoom" ref={dialog} aria-label={b.zoom.label} onClose={() => { item.current?.replaceChildren(); onClose(); }}
      onKeyDown={(e) => { if (e.key === '+' || e.key === '=') zoomAt(z.current.s * 1.4); if (e.key === '-') zoomAt(z.current.s / 1.4); if (e.key === '0') fit(); }}>
      <div className="bl-zoom__stage" ref={stage}><div className="bl-zoom__item" ref={item} /></div>
      <div className="bl-bar">
        <span className="note bl-zoom__pct">{pct}%</span>
        <button type="button" className="bl-tbtn" aria-label={b.zoom.zoomOut} onClick={() => zoomAt(z.current.s / 1.4)}>−</button>
        <button type="button" className="bl-tbtn" onClick={fit}>{b.zoom.fit}</button>
        <button type="button" className="bl-tbtn" aria-label={b.zoom.zoomIn} onClick={() => zoomAt(z.current.s * 1.4)}>+</button>
        <button type="button" className="bl-tbtn is-red" onClick={() => dialog.current?.close()}>{b.zoom.close}</button>
      </div>
    </dialog>
  );
}

/** A sentence made into a sticker: four styles, three sizes, remembered for next time. */
export function Sticker({ text, title, rtl, b, choice, onChoice, onClose }: {
  text: string | null; title: string; rtl: boolean; b: BlogCopy;
  choice: { style: StickerStyle; format: StickerFormat }; onChoice: (c: { style: StickerStyle; format: StickerFormat }) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState('');
  const [msg, setMsg] = useState('');
  const blob = useRef<Blob | null>(null);

  useEffect(() => { if (text && !dialog.current?.open) dialog.current?.showModal(); }, [text]);
  useEffect(() => {
    if (!text) return;
    let live = true, made = '';
    setMsg(b.sticker.drawing);
    void drawSticker(text, title, b.sticker.sign, choice.style, choice.format, rtl).then((out) => {
      if (!live || !out) return;
      blob.current = out; made = URL.createObjectURL(out); setUrl(made); setMsg(b.sticker.ready); sfx('peel', 0.5);
    });
    return () => { live = false; if (made) URL.revokeObjectURL(made); };
  }, [text, title, choice.style, choice.format, rtl, b]);

  const copyImage = async () => {
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob.current! })]); setMsg(b.sticker.copied); sfx('stamp', 0.5); }
    catch { setMsg(b.sticker.blocked); }
  };
  return (
    <dialog className="bl-dialog bl-sticker" ref={dialog} aria-label={b.sticker.title} onClose={() => { setUrl(''); onClose(); }}>
      <div className="bl-sticker__opts">
        <div className="bl-seg" role="group" aria-label={b.sticker.style}>
          <span className="note">{b.sticker.style.toUpperCase()}</span>
          {STYLES.map((s, i) => <button key={s} type="button" className="bl-tbtn" aria-pressed={choice.style === s} onClick={() => { sfx('key', 0.4); onChoice({ ...choice, style: s }); }}>{b.sticker.styles[i]}</button>)}
        </div>
        <div className="bl-seg" role="group" aria-label={b.sticker.format}>
          <span className="note">{b.sticker.format.toUpperCase()}</span>
          {FORMATS.map((f, i) => <button key={f.id} type="button" className="bl-tbtn" aria-pressed={choice.format === f.id} onClick={() => { sfx('key', 0.4); onChoice({ ...choice, format: f.id }); }}>{b.sticker.formats[i]}</button>)}
        </div>
      </div>
      {url ? <img src={url} alt={`${b.sticker.title}: ${text ?? ''}`} /> : <div className="bl-sticker__wait" />}
      <p className="bl-sticker__msg" role="status">{msg}</p>
      <div className="bl-bar">
        <button type="button" className="bl-tbtn is-red" onClick={() => void copyImage()} disabled={!url}>{b.sticker.copy}</button>
        <button type="button" className="bl-tbtn" onClick={() => dialog.current?.close()}>{b.sticker.close}</button>
      </div>
    </dialog>
  );
}
