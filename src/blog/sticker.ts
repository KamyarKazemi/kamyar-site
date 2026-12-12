/**
 * A sentence from a post, drawn as a square, post or story image in the site's look, to share. Four styles: a torn paper note, a red
 * print, a reel caption on an editing frame, and the sticker title.
 */
export type StickerStyle = 'paper' | 'red' | 'reel' | 'title';
export type StickerFormat = 'square' | 'post' | 'story';
export const STYLES: StickerStyle[] = ['paper', 'red', 'reel', 'title'];
export const FORMATS: { id: StickerFormat; w: number; h: number }[] = [{ id: 'square', w: 1080, h: 1080 }, { id: 'post', w: 1080, h: 1350 }, { id: 'story', w: 1080, h: 1920 }];

const INK = '#181614', RED = '#ce261e', PAPER = '#f6f3ec', SIDE = '#2b2420';
const BODY = '"Vazirmatn Variable", Vazirmatn, Tahoma, sans-serif';
const images = new Map<string, HTMLImageElement>();
const image = (src: string) => new Promise<HTMLImageElement | null>((ok) => {
  const hit = images.get(src);
  if (hit?.complete) { ok(hit); return; }
  const img = hit ?? new Image();
  images.set(src, img);
  img.onload = () => ok(img); img.onerror = () => ok(null);
  if (!hit) img.src = src;
});
const lehmer = (seed: number) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export async function drawSticker(text: string, title: string, sign: string, style: StickerStyle, format: StickerFormat, rtl: boolean): Promise<Blob | null> {
  await Promise.all([`800 60px ${BODY}`, `900 60px ${BODY}`, '60px Lalezar', '700 26px "Courier Prime"', `600 24px ${BODY}`].map((f) => document.fonts.load(f).catch(() => [])));
  const [wall, red] = await Promise.all([image('/tex/wall-sm.webp'), image('/tex/ink-red.webp')]);
  const { w: W, h: H } = FORMATS.find((f) => f.id === format) ?? FORMATS[0]!;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (!g) return null;
  const reel = style === 'reel', big = style === 'title';
  const pattern = (img: HTMLImageElement | null, fallback: string) => (img && g.createPattern(img, 'repeat')) || fallback;
  g.fillStyle = reel ? '#262422' : pattern(wall, '#d2d1cc'); g.fillRect(0, 0, W, H);
  g.direction = rtl ? 'rtl' : 'ltr';

  const L = 110, R = W - 110, boxH = Math.min(H - 300, W * (format === 'story' ? 1.25 : 0.82)), T = (H - boxH) / 2 + (reel ? 40 : 0), B = T + boxH;
  const maxW = R - L - 140, top = T + (big ? 120 : 230), room = B - 190 - top;
  // where a line starts: the left edge, or the right one for Persian, or the middle for the sticker title
  const x0 = big ? W / 2 : rtl ? R - 70 : L + 70;
  g.textAlign = big ? 'center' : rtl ? 'right' : 'left';
  const font = (sz: number) => (big ? `${sz}px Lalezar, ${BODY}` : `${reel ? 900 : 800} ${sz}px ${BODY}`);
  const lh = big ? 1.12 : 1.3;
  const wrap = (sz: number) => {
    g.font = font(sz);
    const out: string[] = []; let line = '';
    for (const w of text.split(' ')) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line); return out;
  };
  let size = big ? 150 : 84, lines: string[] = [];
  for (; size > 26; size -= 2) { lines = wrap(size); if ((lines.length - 1) * size * lh <= room) break; }
  g.font = font(size);

  const torn = (l: number, t: number, r: number, b: number, seed: number) => {
    const rr = lehmer(seed), j = () => (rr() - 0.5) * 12;
    g.beginPath();
    for (let x = l; x <= r; x += 40) g.lineTo(x, t + j());
    for (let y = t; y <= b; y += 40) g.lineTo(r + j(), y);
    for (let x = r; x >= l; x -= 40) g.lineTo(x, b + j());
    for (let y = b; y >= t; y -= 40) g.lineTo(l + j(), y);
    g.closePath();
  };
  const pin = (x: number, y: number) => {
    const grd = g.createRadialGradient(x - 8, y - 12, 2, x, y, 26);
    grd.addColorStop(0, '#ff6a5c'); grd.addColorStop(0.5, RED); grd.addColorStop(1, '#7a120d');
    g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowOffsetX = 4; g.shadowOffsetY = 8; g.shadowBlur = 6;
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, 26, 0, Math.PI * 2); g.fill(); g.restore();
  };
  const route = (y: number, color: string) => { g.save(); g.strokeStyle = color; g.setLineDash([26, 16]); g.lineWidth = 6; g.beginPath(); g.moveTo(L + 70, y); g.lineTo(R - 70, y); g.stroke(); g.restore(); };
  const signature = (color: string, sub: string) => {
    g.save(); g.direction = 'ltr';
    const sx = big ? W / 2 : rtl ? R - 70 : L + 70;
    g.textAlign = big ? 'center' : rtl ? 'right' : 'left';
    g.fillStyle = color; g.font = '700 28px "Courier Prime", monospace'; g.fillText(sign, sx, B - 90);
    g.direction = rtl ? 'rtl' : 'ltr';
    g.fillStyle = sub; g.font = `600 24px ${BODY}`;
    let t2 = title; while (t2.length > 4 && g.measureText(t2).width > maxW) t2 = t2.slice(0, -2);
    g.fillText(t2 === title ? t2 : `${t2}…`, sx, B - 50);
    g.restore();
  };
  const quoteMark = (fill: string, edge?: string) => {
    g.save(); g.textAlign = 'left'; g.font = '200px Lalezar';
    const qx = rtl ? R - 120 : L + 40;
    if (edge) { g.lineWidth = 16; g.strokeStyle = edge; g.lineJoin = 'round'; g.strokeText('“', qx, T + 190); }
    g.fillStyle = fill; g.fillText('“', qx, T + 190); g.restore();
  };
  const ys = lines.map((_, i) => top + (big ? size * 0.9 : 0) + i * size * lh);
  const lastW = g.measureText(lines[lines.length - 1] ?? '').width;

  g.save(); g.translate(W / 2, H / 2); g.rotate(reel ? 0 : big ? -0.05 : style === 'red' ? 0.025 : -0.03); g.translate(-W / 2, -H / 2);
  if (style === 'paper') {
    torn(L, T, R, B, text.length + 5);
    g.save(); g.shadowColor = 'rgba(24,22,20,.4)'; g.shadowOffsetX = 12; g.shadowOffsetY = 16; g.fillStyle = PAPER; g.fill(); g.restore();
    quoteMark(RED);
    g.fillStyle = INK; lines.forEach((l, i) => g.fillText(l, x0, ys[i]!));
    // the red pen under the last line
    const y = ys[ys.length - 1]! + 18, from = rtl ? x0 - lastW : x0;
    g.save(); g.strokeStyle = RED; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(from, y); g.bezierCurveTo(from + lastW * 0.3, y - 10, from + lastW * 0.6, y + 8, from + lastW, y - 4); g.stroke(); g.restore();
    route(B - 150, RED); signature(INK, '#3c3833');
  } else if (style === 'red') {
    g.fillStyle = INK; g.fillRect(L + 16, T + 20, R - L, B - T);
    g.fillStyle = pattern(red, RED); g.fillRect(L, T, R - L, B - T);
    g.save(); g.strokeStyle = PAPER; g.lineWidth = 4; g.setLineDash([3, 9]); g.strokeRect(L + 26, T + 26, R - L - 52, B - T - 52); g.restore();
    quoteMark(PAPER, INK);
    g.lineWidth = Math.max(6, size * 0.17); g.strokeStyle = INK; g.lineJoin = 'round'; g.fillStyle = PAPER;
    lines.forEach((l, i) => { g.strokeText(l, x0, ys[i]!); g.fillText(l, x0, ys[i]!); });
    route(B - 150, PAPER); signature(PAPER, PAPER);
  } else if (style === 'reel') {
    // a frame from an edit: the ruler and the playhead on top, the words as the reel's caption
    g.save(); g.textAlign = 'left'; g.direction = 'ltr';
    g.fillStyle = '#1c1a18'; g.fillRect(0, 0, W, 120);
    g.fillStyle = '#6a655f'; for (let x = 20; x < W; x += 18) g.fillRect(x, 82, 2, x % 90 < 18 ? 26 : 14);
    g.fillStyle = '#8b8780'; g.font = '700 22px "Courier Prime", monospace';
    for (let i = 0; i < 6; i++) g.fillText(`00:${String(i * 2).padStart(2, '0')}`, 20 + i * 180, 60);
    const ph = W * 0.64; g.fillStyle = RED; g.fillRect(ph - 2, 0, 4, H);
    g.beginPath(); g.moveTo(ph - 18, 0); g.lineTo(ph + 18, 0); g.lineTo(ph + 18, 22); g.lineTo(ph, 40); g.lineTo(ph - 18, 22); g.closePath(); g.fill();
    g.restore();
    g.font = font(size); g.lineJoin = 'round';
    lines.forEach((l, i) => {
      if (i === lines.length - 1) { const w = g.measureText(l).width; g.fillStyle = 'rgba(206,38,30,.85)'; g.fillRect((rtl ? x0 - w : x0) - 12, ys[i]! - size * 0.82, w + 24, size * 1.08); }
      g.lineWidth = Math.max(6, size * 0.17); g.strokeStyle = INK; g.strokeText(l, x0, ys[i]!); g.fillStyle = PAPER; g.fillText(l, x0, ys[i]!);
    });
    route(B - 150, RED); signature(PAPER, '#cfcac0');
  } else {
    // the reel's sticker title: ink edge with its side, red band, ink line, paper face
    g.lineJoin = 'round';
    for (const [lw, col, shade] of [[size * 0.45, INK, true], [size * 0.33, RED, false], [size * 0.08, INK, false]] as const) {
      g.save(); g.lineWidth = lw; g.strokeStyle = col;
      if (shade) { g.shadowColor = SIDE; g.shadowOffsetX = size * 0.04; g.shadowOffsetY = size * 0.07; }
      lines.forEach((l, i) => g.strokeText(l, x0, ys[i]!));
      g.restore();
    }
    g.fillStyle = PAPER; lines.forEach((l, i) => g.fillText(l, x0, ys[i]!));
    torn(W / 2 - 300, B - 140, W / 2 + 300, B - 20, 9);
    g.save(); g.fillStyle = PAPER; g.shadowColor = 'rgba(24,22,20,.35)'; g.shadowOffsetX = 6; g.shadowOffsetY = 8; g.fill(); g.restore();
    signature(INK, '#3c3833');
  }
  g.restore();
  if (style === 'paper' || style === 'red') pin(W / 2, T + (style === 'red' ? 6 : 0));
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
