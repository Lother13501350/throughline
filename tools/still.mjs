// node still.mjs <film.mp4> <length in seconds>   prints one still of a finished film as base64 PNG, for the button above the prompt.
// It comes from the film itself: the work folder is gone once a film is delivered. Of three moments the richest picture wins, not a black one.
import { spawnSync } from 'node:child_process'; import { framed } from './lib/core.mjs';
const [, , file, dur = '0'] = process.argv; let best;
for (const k of +dur > 0 ? [.3, .5, .7] : [0]) { const t = +dur * k, r = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', 'scale=480:-2', '-f', 'image2pipe', '-c:v', 'png', '-'], { maxBuffer: 1 << 25 }); if (r.stdout?.length && (!best || r.stdout.length > best[1].length)) best = [t, r.stdout]; }
if (!best) { console.error('no picture in ' + file); process.exit(1); }
process.stdout.write((await framed(best)).toString('base64'));
