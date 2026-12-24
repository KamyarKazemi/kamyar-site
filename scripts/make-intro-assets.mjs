// The live greeting's print of him: cut out of his portrait (archive/portrait) along the paper edge already round him, on a red sheet
// that shows down his right side, and saved small as public/live/kamyar.webp.
//   node scripts/make-intro-assets.mjs   (needs the video-pipeline checkout next to this one, for sharp; archive/ is kept out of git)
import { createRequire } from 'node:module';
const sharp = createRequire('C:/mydesk/Desktop/video-pipeline/package.json')('sharp');
const SRC = 'archive/portrait/portrait.jpg', OUT = 'public/live/kamyar.webp';
// the outer edge of the paper round him, in the portrait's own 1024 px; straight along the bottom, where he stands on the floor
const EDGE = [[57,838],[60,822],[78,797],[100,784],[143,767],[160,759],[200,745],[260,719],[315,695],[318,660],[322,629],[340,614],[362,601],[358,578],[352,552],[340,518],[334,470],[329,430],[327,397],[318,382],[306,365],[299,335],[292,295],[296,270],[333,255],[334,220],[341,200],[356,155],[367,120],[377,98],[410,80],[443,61],[500,47],[522,43],[575,49],[617,56],[643,67],[679,93],[722,124],[751,164],[762,200],[773,236],[767,300],[754,357],[772,372],[775,419],[773,431],[752,478],[718,518],[694,528],[691,547],[688,577],[688,600],[701,615],[733,672],[797,698],[889,733],[937,747],[946,766],[936,800],[918,838]];
const BOX = { left: 55, top: 40, width: 904, height: 796 }, RED = { x: 11, y: 3 }, K = 2;

const size = 1024 * K, points = EDGE.map((p) => p.join()).join(' ');
const draw = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${body}</svg>`);
// inset a hair, so none of what is behind him shows on the paper's edge
const mask = await sharp(draw(`<rect width="1024" height="1024" fill="#000"/><polygon points="${points}" fill="#fff" stroke="#000" stroke-width="4" stroke-linejoin="round"/>`)).greyscale().raw().toBuffer();
// in two steps: in one, sharp drops the alpha that was just joined
const print = await sharp(SRC).resize(size, size, { kernel: 'lanczos3' }).removeAlpha().raw().toBuffer();
const him = await sharp(print, { raw: { width: size, height: size, channels: 3 } }).joinChannel(mask, { raw: { width: size, height: size, channels: 1 } }).png().toBuffer();
const both = await sharp(draw(`<polygon points="${points}" transform="translate(${RED.x} ${RED.y})" fill="#d6261e"/>`)).composite([{ input: him }]).png().toBuffer();
const cut = await sharp(both).extract({ left: BOX.left * K, top: BOX.top * K, width: BOX.width * K, height: BOX.height * K }).png().toBuffer();
const info = await sharp(cut).resize({ width: BOX.width }).webp({ quality: 84, alphaQuality: 92 }).toFile(OUT);
console.log(OUT, info.width, info.height, info.size);
