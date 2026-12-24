// node thumbs.mjs <width> <height> <cover|contain> <png|jpg> <file> ...   small copies for the panel: a JSON list, each base64 or null
// A picture, an SVG or a moment of a video; "film.mp4@12" is its second 12. What cannot be read is null, never an error.
import path from 'node:path'; import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import sharp from 'sharp';
const [, , w, h, fit, kind, ...files] = process.argv;
async function small(name) {
  const [, cut, second] = /^(.*)@(\d+)$/.exec(name) ?? [], file = !fs.existsSync(name) && cut ? cut : name, ext = path.extname(file).toLowerCase(); let from = file;
  if (/^\.(mp4|mov|m4v|webm|mkv|avi)$/.test(ext)) for (const t of [second ?? 1, 0]) { from = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', `scale=${w * 2}:-2`, '-f', 'image2pipe', '-c:v', 'png', '-'], { maxBuffer: 1 << 26 }).stdout; if (from?.length) break; }
  if (!from?.length) return null;
  // an SVG is drawn large enough to be cut down, and a turned phone picture stands upright
  const img = sharp(from, ext === '.svg' ? { density: 300 } : {}).rotate().resize(+w, +h, { fit: fit === 'cover' ? 'cover' : 'inside' });
  return (await (kind === 'jpg' ? img.flatten({ background: '#26262C' }).jpeg({ quality: 74 }) : img.png({ palette: true })).toBuffer()).toString('base64');
}
process.stdout.write(JSON.stringify(await Promise.all(files.map((f) => small(f).catch(() => null)))));
