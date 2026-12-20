// tl frames <out.jpg | folder> <t> <a:b:step> ... [--w 960] [--cols 4] [--set prev|final]   stills: one sheet, or one file each
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp'; import { film, openFilm, opts, times } from './lib/core.mjs';
const o = opts(process.argv.slice(2)), F = film(), [out, ...ts] = o._; if (!out || !ts.length) { console.error('tl frames <out.jpg|folder> <t> <a:b:step> ...'); process.exit(2); }
const T = times(ts, F.fps), sheet = /\.(jpe?g|png)$/i.test(out), w = +(o.w || (sheet && T.length > 4 ? 480 : 960)), h = Math.round(w * (F.h || 1080) / (F.w || 1920)), { page, close } = await openFilm({ w, set: o.set || 'prev' }), L = [];
let bad = 0; for (const t of T) { try { const d = await page.evaluate(async (t) => { await window.__frame(t); return document.getElementById('c').toDataURL('image/jpeg', .93); }, t); L.push([t, Buffer.from(d.split(',')[1], 'base64')]); } catch (e) { bad++; console.error(`${t}s: ${e.message.split('\n').slice(0, 2).join(' ')}`); if (bad > 3) break; } }
await close(); if (!L.length) process.exit(1); fs.mkdirSync(sheet ? path.dirname(out) : out, { recursive: true });
if (sheet) { const cols = Math.min(+(o.cols || Math.min(4, L.length)), L.length), tag = (t) => Buffer.from(`<svg width="66" height="20"><rect width="66" height="20" fill="#000"/><text x="5" y="15" font-family="Helvetica,Arial" font-size="13" fill="#fff">${t.toFixed(2)}</text></svg>`);
  await sharp({ create: { width: cols * (w + 4) - 4, height: Math.ceil(L.length / cols) * (h + 4) - 4, channels: 3, background: '#808080' } }).composite(L.flatMap(([t, b], i) => { const left = i % cols * (w + 4), top = Math.floor(i / cols) * (h + 4); return [{ input: b, left, top }, { input: tag(t), left, top }]; })).jpeg({ quality: 88 }).toFile(out); }
else for (const [t, b] of L) fs.writeFileSync(path.join(out, t.toFixed(3).padStart(8, '0') + '.jpg'), b);
console.log(`${L.length} stills -> ${out}`); process.exit(bad ? 1 : 0);
