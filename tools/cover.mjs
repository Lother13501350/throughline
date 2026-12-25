// tl cover [second]   src/cover.html with a picture of the finished film in it -> delivery/<file>_cover.jpg, 1080 x 1920, for the places
// that show a cover, and for the library. Without a second the richest of three moments is taken. It says where words get lost.
import fs from 'node:fs'; import sharp from 'sharp'; import { kb } from './lib/core.mjs'; import { finished, openCover } from './lib/cover.mjs'; import { frameOf, shelve } from './lib/library.mjs';
const { F, final } = finished(), t = process.argv[2] === undefined ? undefined : Number(process.argv[2]); if (t !== undefined && !(t >= 0 && t < F.dur)) { console.error(`tl cover [second]   a second of the film, 0 to ${F.dur}`); process.exit(2); }
const img = frameOf(final, F.dur, t); if (!img) { console.error(`${final} has no picture that could be read.`); process.exit(1); }
const c = await openCover(F), out = `delivery/${F.file}_cover.jpg`;
try {
  await c.fill(`url("data:image/png;base64,${img.toString('base64')}") center/cover`); fs.writeFileSync(out, await sharp(await c.shot()).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer()); console.log(`${out}  ${kb(out).toFixed(0)} KB`);
  const words = await c.page.evaluate(() => { const L = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode()); ) { const text = n.data.trim(); if (!text || /^(STYLE|SCRIPT)$/.test(n.parentElement.tagName)) continue; const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(), s = getComputedStyle(n.parentElement); if (b.width && b.height && s.visibility !== 'hidden') L.push({ text: text.slice(0, 40), px: parseFloat(s.fontSize), l: b.left, t: b.top, r: b.right, b: b.bottom }); } return L; });
  for (const x of words) { if (x.l < 0 || x.r > 1080 || x.t < 0 || x.b > 1920) console.log(`  runs over the edge: "${x.text}"`); else if (x.t < 240 || x.b > 1680) console.log(`  lost in a profile grid, which shows y 240 to 1680: "${x.text}"`); if (x.px < 40) console.log(`  too small on a phone (${Math.round(x.px)} px, at least 40): "${x.text}"`); }
} finally { await c.close(); }
shelve();
