// tl final [--keep]   the finished film, on this computer: full-size clips -> motion blur plan -> every frame -> MP4 -> checks.
// Only after the preview was approved. "final" in ~/.throughline/local.json replaces it with your own command (a render server, for example).
import path from 'node:path'; import fs from 'node:fs'; import { TOOLS, film, local, opts, run } from './lib/core.mjs';
const o = opts(process.argv.slice(2)), F = film(), own = local().final, tl = (...a) => { console.log('\n== tl ' + a.join(' ')); if (run(process.execPath, [path.join(TOOLS, 'tl.mjs'), ...a])) { console.error('stopped at: tl ' + a[0]); process.exit(1); } };
if (own && !o.here) { console.log('using this computer\'s own command: ' + own); process.exit(run(own, [], { shell: true })); }
if (Object.keys(F.clips || {}).length) tl('clips', '--final'); tl('blur'); tl('render'); tl('encode'); tl('qc', `delivery/${F.file}_${F.h || 1080}p${F.fps || 60}.mp4`); if (!o.keep) { fs.rmSync('work/seq', { recursive: true, force: true }); console.log('frames removed (--keep leaves them)'); }
