// The page behind `tl cover` and `tl upright`: src/cover.html, 1080 x 1920, with the film's place in it.
import fs from 'node:fs'; import path from 'node:path'; import { SKILL, film, launch, serve } from './core.mjs'; import { finalOf } from './library.mjs';
export const W = 1080, H = 1920, PAGE = 'src/cover.html';
const say = (s) => { console.error(s); process.exit(2); };
// the film and its finished file; the cover's page has to be designed first
export function finished() {
  const F = film(), final = finalOf('.', F); if (!final) say('There is no finished film in delivery/ yet:  tl final');
  if (!fs.existsSync(PAGE)) fs.copyFileSync(path.join(SKILL, 'template', PAGE), PAGE); if (/Replace this with the words of the cover/.test(fs.readFileSync(PAGE, 'utf8'))) say(`${PAGE} is still empty. Design it first: what it says and how it looks belongs to this film (references/delivery.md, "Cover, upright film, posts").`);
  return { F, final };
}
export async function openCover(F) {
  const { s, base } = await serve('.'), b = await launch(), close = async () => { await b.close().catch(() => {}); s.close(); };
  try { const p = await b.newPage({ viewport: { width: W, height: H } }), bad = []; p.on('pageerror', (e) => bad.push(e.message)); p.on('requestfailed', (q) => bad.push('not found: ' + q.url().replace(base, ''))); p.on('response', (q) => { if (q.status() >= 400 && !/favicon/.test(q.url())) bad.push('not found: ' + q.url().replace(base, '')); });
    await p.goto(`${base}/${PAGE}`); const at = await p.evaluate(async (shape) => { document.documentElement.style.setProperty('--film', shape); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); const r = document.getElementById('film')?.getBoundingClientRect(); return r && [r.left, r.top, r.right, r.bottom]; }, `${F.w || 1920}/${F.h || 1080}`);
    if (bad.length) throw Error(`${PAGE}: ${[...new Set(bad)].join(', ')}`); const even = (x) => Math.round(x / 2) * 2, box = at?.map(even); if (!box || box[2] - box[0] < 100 || box[3] - box[1] < 100 || box[0] >= W || box[1] >= H || box[2] <= 0 || box[3] <= 0) throw Error(`${PAGE} has no place for the film: an element with the id "film"`);
    // what lies in the film's place: a picture or a colour
    const fill = (css) => p.evaluate((x) => { const f = document.getElementById('film'); f.style.setProperty('background', x, 'important'); return x.startsWith('url') ? new Promise((ok, no) => { const i = new Image(); i.onload = ok; i.onerror = no; i.src = /url\("(.*?)"\)/.exec(x)[1]; }) : 0; }, css);
    return { page: p, box, close, fill, shot: async () => { await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); return p.screenshot({ type: 'png' }); } }; } catch (e) { await close(); throw Error(String(e.message).split('\n')[0]); }
}
