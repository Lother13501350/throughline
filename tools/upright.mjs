// tl upright   the finished film, playing in its place on the cover (src/cover.html) -> delivery/<file>_upright.mp4, 1080 x 1920, for the
// places that show films upright. The film keeps its shape, its sound and every frame. One that is upright itself needs none.
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp'; import { mb, opts, run } from './lib/core.mjs'; import { H, W, finished, openCover } from './lib/cover.mjs'; import { shapeOf, shelve } from './lib/library.mjs'; import { TO709, labels, picture } from './lib/video.mjs'; import { film } from './lib/core.mjs';
const o = opts(process.argv.slice(2)); if (shapeOf(film()) === 'upright') { console.log('This film is upright already.'); process.exit(0); }
const { F, final } = finished(), c = await openCover(F), out = `delivery/${F.file}_upright.mp4`, part = out.replace('.mp4', '.part.mp4'), over = 'work/cover.png'; let box;
// The page once with black and once with white in the film's place: where the two differ the film shows through, wholly or in part, so
// round corners and things that lie over it stay as they were drawn.
try { box = c.box; const raw = async (css) => { await c.fill(css); return sharp(await c.shot()).removeAlpha().raw().toBuffer(); }, B = await raw('#000'), X = await raw('#fff'), P = Buffer.alloc(W * H * 4);
  for (let i = 0, j = 0; j < P.length; i += 3, j += 4) { const a = 255 - Math.max(0, Math.min(255, Math.round((X[i] + X[i + 1] + X[i + 2] - B[i] - B[i + 1] - B[i + 2]) / 3))); P[j + 3] = a; if (a) for (let k = 0; k < 3; k++) P[j + k] = Math.min(255, Math.round(B[i + k] * 255 / a)); }
  fs.mkdirSync('work', { recursive: true }); await sharp(P, { raw: { width: W, height: H, channels: 4 } }).png().toFile(over); } finally { await c.close(); }
const [l, t, r, b] = box, x = Math.max(0, l), y = Math.max(0, t), w = Math.min(W, r) - x, h = Math.min(H, b) - y;
if (run('ffmpeg', ['-y', '-v', 'error', '-stats', '-i', final, '-i', over, '-filter_complex', `[0:v]scale=${r - l}:${b - t}:force_original_aspect_ratio=increase:flags=lanczos,crop=${r - l}:${b - t},crop=${w}:${h}:${x - l}:${y - t},setsar=1,pad=${W}:${H}:${x}:${y}:black[f];[1:v]scale=${TO709},format=yuva420p[o];[f][o]overlay=0:0:format=yuv420,format=yuv420p[v]`, '-map', '[v]', '-map', '0:a?', ...picture(o.software)('70', '15'), '-c:a', 'copy', ...labels(F.title), part])) { fs.rmSync(part, { force: true }); process.exit(1); }
fs.renameSync(part, out); fs.rmSync(over, { force: true }); console.log(`${path.normalize(out)}  ${mb(out)}`); shelve();
