// tl render [--out work/seq] [--t0 0 --t1 12] [--frames 0,30,90] [--step 7] [--workers 4] [--q 96] [--noblur] [--sub 8] [--draft]
//           [--dpr 2] [--fmt png] [--alpha] [--shutter 0.5] [--url src/page.html] [--timeout 90]
// Every frame of the film as a picture, as fast as this computer allows. Stop it whenever you like: the next run goes on where it stopped.
// The page it opens must offer window.__setup(), window.__frame(t) and window.DUR; window.__blur(t) (sub-frames per frame) and
// window.CUTS (times of hard cuts, so motion blur never mixes two shots) are optional. src/page.html of every Throughline film does.
// Why it is fast: the browser does not wait for the screen, pictures come straight from the browser's own capture call, several pages
// work in parallel, blur is added up in Node while the page draws the next sub-frame, and a page that hangs is replaced.
import { chromium } from 'playwright-core';
import sharpLib from 'sharp';
import { fork, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import os from 'node:os';
import { fileURLToPath } from 'node:url'; import { chrome, gpuArgs } from './lib/core.mjs';
const SELF = fileURLToPath(import.meta.url), EXE = chrome(), LINUX = process.platform === 'linux', MAC = process.platform === 'darwin';
if (!EXE) { console.error('no browser found: run  tl setup'); process.exit(2); }
const ARGS = [...gpuArgs(), '--font-render-hinting=none', '--force-color-profile=srgb',
  '--hide-scrollbars', '--disable-lcd-text', '--autoplay-policy=no-user-gesture-required',
  '--disable-frame-rate-limit', '--disable-gpu-vsync', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'];
const FNS = ['__frame', 'renderAt', 'renderFrame', 'render'];

function parseArgs(argv) {
  return Object.fromEntries(argv.reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] !== undefined && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]); return a; }, []));
}
const str = (v) => (v === undefined || v === true ? '' : String(v));

if (process.env.TL_CHILD) await child(); else await parent();

// ---------------------------------------------------------------- parent: queue, server, watchdog
async function parent() {
  const A = parseArgs(process.argv.slice(2));
  A.url ||= 'src/page.html'; A.out ||= 'work/seq';
  const draft = !!A.draft;
  const dpr = draft ? 1 : Math.max(1, +(A.dpr || 1)), root = path.resolve(str(A.root) || process.cwd());
  // the film's own size; a draft is half of it
  let F = {}; try { F = JSON.parse(fs.readFileSync(path.join(root, 'film.json'), 'utf8')); } catch { /* another page than a film's */ }
  const FW = F.w || 1920, FH = F.h || 1080, W = +(A.w || (draft ? FW / 2 : FW));
  const cfg = {
    url: str(A.url), out: path.resolve(str(A.out)), fps: +(A.fps || 60),
    W, H: +(A.h || Math.round(W * FH / FW)), q: +(A.q || (draft ? 85 : 96)),
    alpha: !!A.alpha, fmt: A.alpha ? 'png' : (str(A.fmt) || 'jpg'), shutter: +(A.shutter || 0.5),
    noblur: !!A.noblur || draft, t0: +(A.t0 || 0), blursub: A.blursub ? (A.blursub === 'png' ? 'png' : 'jpeg') : (A.alpha || (str(A.fmt) || 'jpg') === 'png' ? 'png' : 'jpeg'),
    subq: +(A.subq || (dpr > 1 ? 96 : 100)), fn: str(A.fn), sub: Math.min(64, Math.max(0, Math.round(+(A.sub || 0)))), dpr, ready: str(A.ready),
    // at 2x memory piles up over a long capture: a fresh page every 180 frames
    recycle: A.recycle !== undefined ? +A.recycle : (dpr > 1 ? 180 : 0),
  };
  // --workers: pages drawing at once; they share --procs browsers. At 2x fewer pages, one browser each
  const step = +(A.step || 1), pagesN = Math.max(1, +(A.workers || (dpr > 1 ? 3 : Math.max(2, Math.min(6, Math.floor(os.cpus().length * .75))))));
  const procs = Math.max(1, Math.min(pagesN, +(A.procs || (dpr > 1 ? pagesN : 1))));
  const batch = Math.max(1, +(A.batch || 12)), timeoutS = +(A.timeout || 90);
  // --mount lib/=../shared serves another folder under a path
  const mounts = str(A.mount).split(',').filter(Boolean).map((s) => { const [p, d] = s.split('='); return ['/' + p.replace(/^\/+|\/+$/g, '') + '/', path.resolve(d)]; });
  fs.mkdirSync(cfg.out, { recursive: true });
  const name = (i) => path.join(cfg.out, String(i).padStart(5, '0') + '.' + cfg.fmt);
  const queue = []; let todo = [], left = new Set(), planned = false;
  function plan(t1) {
    let frames = A.frames ? String(A.frames).split(',').filter((x) => x.trim() !== '').map(Number) : [];
    if (!frames.length) { const n = Math.round((t1 - cfg.t0) * cfg.fps); for (let i = 0; i < n; i += step) frames.push(i); }
    todo = frames.filter((i) => !(fs.existsSync(name(i)) && fs.statSync(name(i)).size > 1000));
    for (let k = 0; k < todo.length; k += batch) queue.push(todo.slice(k, k + batch));
    left = new Set(todo); planned = true;
    console.log(`[render] ${cfg.url} -> ${path.relative(process.cwd(), cfg.out) || '.'}: ${todo.length}/${frames.length} frames, ${pagesN} pages in ${procs} browsers, ${cfg.W}x${cfg.H}${cfg.dpr > 1 ? ` (captured at ${cfg.dpr}x)` : ''} ${cfg.fmt}${cfg.noblur ? ' (no blur)' : cfg.sub ? `, blur ${cfg.sub} sub-samples` : ''}`);
  }
  // the length comes from the page (window.DUR) when neither --t1 nor --frames is given: planned when the first page is up
  if (A.t1 !== undefined || A.frames) { plan(A.t1 !== undefined ? +A.t1 : 1); if (!todo.length) return; }

  const { srv, port } = await serveDir(root, mounts);
  cfg.base = `http://127.0.0.1:${port}/`;
  let done = 0, lastLog = 0, said = false; const started = Date.now();
  const slots = []; const retries = new Map(); let bid = 0;
  let finish; const allDone = new Promise((r) => (finish = r));
  const per = Array.from({ length: procs }, (_, k) => Math.floor(pagesN / procs) + (k < pagesN % procs ? 1 : 0));

  function spawn(wi) {
    const cp = fork(SELF, [], { env: { ...process.env, TL_CHILD: '1' }, stdio: ['ignore', 'inherit', 'inherit', 'ipc'], serialization: 'advanced' });
    const slot = { wi, cp, cur: new Map(), seen: Date.now(), dead: false };
    slots[wi] = slot;
    cp.on('message', (m) => {
      slot.seen = Date.now();
      if (m.type === 'ready') {
        if (!said) { said = true; console.log(`[render] page draws with window.${m.fn}(t)${m.dur ? `, DUR ${m.dur} s` : ''}${m.blur && !cfg.sub ? ', blur from __blur(t)' : ''}${m.cuts ? `, ${m.cuts} cuts` : ''}`); }
        if (!planned) {
          if (!(m.dur > 0)) { console.error('[render] no --t1 given and the page has no window.DUR'); process.exit(2); }
          plan(m.dur);
          if (!todo.length) { finish(); return; }
        }
        for (let k = 0; k < per[wi]; k++) give(slot, k);
      } else if (m.type === 'batch') {
        const fr = slot.cur.get(m.id) || []; slot.cur.delete(m.id);
        for (const i of fr) if (left.delete(i)) done++;
        const now = Date.now();
        if (!left.size || now - lastLog > 5000) {
          lastLog = now; const s = (now - started) / 1000;
          console.log(`[render] ${done}/${todo.length}  ${(done / s).toFixed(1)} fps  eta ${((todo.length - done) / (done / s) / 60).toFixed(1)} min`);
        }
        give(slot, m.page); unpark();
      } else if (m.type === 'tick') { /* a frame finished: the worker is alive */ }
      else if (m.type === 'log') console.log(`[b${wi}]`, m.msg);
      else if (m.type === 'fatal') { console.error(`[render] ${m.msg}`); process.exit(1); }
    });
    cp.on('exit', (code) => { if (slot.dead) return; slot.dead = true; if (!planned || left.size) requeue(slot, `exited (${code})`); });
    cp.send({ type: 'init', cfg, pages: per[wi] });
  }
  function requeue(slot, why) {
    let n = 0;
    for (const fr of slot.cur.values()) {
      const rest = fr.filter((i) => left.has(i)); if (!rest.length) continue;
      const r = (retries.get(rest[0]) || 0) + 1; retries.set(rest[0], r);
      if (r > 3) { console.error(`[render] frame ${rest[0]} failed 3 times, giving up`); process.exit(1); }
      queue.unshift(rest); n += rest.length;
    }
    const k = 'start' + slot.wi; const r = (retries.get(k) || 0) + 1; retries.set(k, r);
    if (!planned && r > 3) { console.error('[render] the page never got ready (3 tries)'); process.exit(1); }
    console.log(`[render] browser ${slot.wi} ${why}; ${n} frames re-queued, restarting it`);
    slot.cur = new Map();
    for (let k = parked.length - 1; k >= 0; k--) if (parked[k][0] === slot) parked.splice(k, 1);
    spawn(slot.wi);
  }
  // memory brake: when the computer runs short, fewer pages work until it recovers, instead of swapping to a crawl
  let limit = pagesN, calm = 0; const parked = [];
  const inflight = () => slots.reduce((n, s) => n + (s && !s.dead ? s.cur.size : 0), 0);
  const memState = () => {
    if (LINUX) { // brake on the share of memory still available
      try { const m = fs.readFileSync('/proc/meminfo', 'utf8'), kb = (k) => +(new RegExp(`^${k}:\\s+(\\d+)`, 'm').exec(m) || [0, 0])[1];
        return { lvl: 1, avail: Math.round((kb('MemAvailable') / kb('MemTotal')) * 100) }; } catch { return { lvl: 1, avail: 100 }; }
    }
    if (!MAC) return { lvl: 1, avail: Math.round(os.freemem() / os.totalmem() * 100) };
    try { return { lvl: +execFileSync('sysctl', ['-n', 'kern.memorystatus_vm_pressure_level']).toString(), avail: +execFileSync('sysctl', ['-n', 'kern.memorystatus_level']).toString() }; } catch { return { lvl: 1, avail: 100 }; } };
  function brake() {
    if (A.nobrake) return;
    const { lvl, avail } = memState();
    // macOS sits at pressure 2 ("warn") for hours with a third of the memory free, so only a real shortage brakes
    if (lvl >= 4 || avail < 12) { calm = 0; if (limit > 2) { limit = Math.max(2, limit - 2); console.log(`[render] memory tight (pressure ${lvl}, ${avail}% free): ${limit} pages at once`); } }
    else if (++calm >= 3 && limit < pagesN && avail > 20) { calm = 0; limit++; console.log(`[render] memory ok again: ${limit} pages at once`); unpark(); }
  }
  function unpark() { while (parked.length && inflight() < limit) { const [s, pg] = parked.shift(); if (!s.dead) give(s, pg); } }
  function give(slot, page) {
    if (!left.size) { finish(); return; }
    if (inflight() >= limit && queue.length) { parked.push([slot, page]); return; }
    const b = queue.shift();
    if (!b) { if (!slot.cur.size) { slot.dead = true; slot.cp.send({ type: 'quit' }); } return; }
    const id = ++bid; slot.cur.set(id, b); slot.cp.send({ type: 'work', id, page, frames: b });
  }
  for (let w = 0; w < procs; w++) spawn(w);
  const dog = setInterval(() => {
    brake();
    for (const s of slots) if (s && !s.dead && s.cur.size && Date.now() - s.seen > timeoutS * 1000) { s.dead = true; s.cp.kill('SIGKILL'); requeue(s, `silent for ${timeoutS} s`); }
    if (planned && !left.size) finish();
  }, 2000);
  await allDone;
  clearInterval(dog);
  for (const s of slots) if (s && !s.dead) { s.dead = true; try { s.cp.send({ type: 'quit' }); } catch {} }
  await new Promise((r) => setTimeout(r, 300));
  srv.close();
  const secs = (Date.now() - started) / 1000;
  console.log(`[render] done in ${(secs / 60).toFixed(1)} min (${(todo.length / secs).toFixed(1)} fps)`);
  process.exit(0);
}

// ---------------------------------------------------------------- child: one browser, K pages, each page works one batch at a time
async function child() {
  let cfg, browser;
  const send = (m) => process.send(m);
  const pending = new Set();
  const write = (file, buf) => {
    const p = fs.promises.writeFile(file + '.tmp', buf).then(() => fs.promises.rename(file + '.tmp', file));
    pending.add(p); p.finally(() => pending.delete(p));
    return p;
  };
  const pages = [];
  async function openPage() {
    const page = await browser.newPage({ viewport: { width: cfg.W, height: cfg.H }, deviceScaleFactor: cfg.dpr });
    const cdp = await page.context().newCDPSession(page);
    if (cfg.alpha) await cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    page.on('console', (m) => { if (m.type() === 'error' || (m.text().startsWith('[film]') && !pages.length)) send({ type: 'log', msg: m.text() }); });
    page.on('pageerror', (e) => send({ type: 'log', msg: 'pageerror ' + e.message }));
    page.on('response', (r) => { if (r.status() >= 400) send({ type: 'log', msg: `${r.status()} ${r.url()}` }); });
    const url = cfg.base + cfg.url + (cfg.url.includes('?') ? '&' : '?') + `render=1&w=${cfg.W}&h=${cfg.H}`;
    await page.goto(url, { waitUntil: 'load', timeout: 120000 });
    if (cfg.ready) await page.waitForFunction(cfg.ready, null, { timeout: 240000 });
    else await page.waitForFunction((fns) => document.title.startsWith('ERROR') || typeof window.__setup === 'function' || window.ready === true || window.READY === true
      || (!('ready' in window) && !('READY' in window) && fns.some((k) => typeof window[k] === 'function')), FNS, { timeout: 240000 });
    const info = await page.evaluate(async ([want, fns]) => {
      if (document.title.startsWith('ERROR')) return { err: 'page says ' + document.title };
      if (typeof window.__setup === 'function') await window.__setup();
      await document.fonts.ready;
      const fn = want || fns.find((k) => typeof window[k] === 'function');
      if (!fn || typeof window[fn] !== 'function') return { err: `the page has no frame function (looked for window.${want || fns.join(', window.')})` };
      const cuts = Array.isArray(window.CUTS) ? window.CUTS.filter((c) => typeof c === 'number') : [];
      return { fn, dur: typeof window.DUR === 'number' ? window.DUR : 0, blur: typeof window.__blur === 'function', cuts };
    }, [cfg.fn, FNS]);
    if (info.err) { send({ type: 'fatal', msg: info.err }); await new Promise(() => {}); }
    const shot = async (format, quality) => {
      const o = { format, optimizeForSpeed: true, captureBeyondViewport: false };
      if (format === 'jpeg') o.quality = quality;
      // with deviceScaleFactor 2 this headless Chrome still returns a 1x image unless the clip asks for the scale
      if (cfg.dpr > 1) o.clip = { x: 0, y: 0, width: cfg.W, height: cfg.H, scale: cfg.dpr };
      return Buffer.from((await cdp.send('Page.captureScreenshot', o)).data, 'base64');
    };
    const draw = (t) => page.evaluate(async ([f, t]) => { await window[f](t); }, [info.fn, t]);
    return { page, shot, draw, info, count: 0 };
  }
  const name = (i) => path.join(cfg.out, String(i).padStart(5, '0') + '.' + cfg.fmt);
  const luts = new Map();
  const avgLut = (n) => { if (!luts.has(n)) { const l = new Uint8Array(255 * n + 1); for (let s = 0; s < l.length; s++) l[s] = Math.round(s / n); luts.set(n, l); } return luts.get(n); };
  const ch = () => (cfg.alpha ? 4 : 3);
  // decode a capture to raw RGB(A) at the output size (a --dpr capture is scaled down here, before any blur average)
  const toRaw = (img) => { let s = cfg.alpha ? sharpLib(img).ensureAlpha() : sharpLib(img).removeAlpha(); if (cfg.dpr > 1) s = s.resize(cfg.W, cfg.H, { kernel: 'lanczos3' }); return s.raw().toBuffer(); };
  const encodeRaw = (raw) => { const im = sharpLib(raw, { raw: { width: cfg.W, height: cfg.H, channels: ch() } }); return cfg.fmt === 'png' ? im.png({ compressionLevel: 3 }).toBuffer() : im.jpeg({ quality: cfg.q, chromaSubsampling: '4:4:4' }).toBuffer(); };

  async function renderFrame(pg, i) {
    const { page, shot, draw, info } = pg;
    const t = cfg.t0 + i / cfg.fps;
    // Some pages keep state from the frame before (the first frame after a jump came out different).
    // When this page jumps, draw the previous frame first without capturing, so every frame is made exactly as in a
    // straight run.
    if (pg.last !== i - 1 && i > 0) await draw(t - 1 / cfg.fps);
    pg.last = i;
    // one round trip: ask for the blur count and, when it is 1, draw the frame in the same call
    const n = await page.evaluate(async ([f, t, nb, sub]) => {
      const n = nb ? 1 : sub > 0 ? sub : window.__blur ? Math.min(64, Math.max(1, Math.round(window.__blur(t)) || 1)) : 1;
      if (n <= 1) await window[f](t);
      return n;
    }, [info.fn, t, cfg.noblur, cfg.sub]);
    if (n <= 1) {
      if (cfg.dpr > 1) write(name(i), await encodeRaw(await toRaw(await shot(cfg.blursub, cfg.subq))));
      else write(name(i), await shot(cfg.fmt === 'png' ? 'png' : 'jpeg', cfg.q));
      return;
    }
    // motion blur: n sub-frames inside the shutter (centred on t), averaged. Decoding runs on sharp's pool while the page
    // draws the next one. A sub-frame never crosses a hard cut in window.CUTS: it takes the frame's own time instead.
    // Sub-frames are added up as they decode, at most two alive at a time (2x captures are 25 MB each raw).
    const len = cfg.W * cfg.H * ch(), acc = new Uint16Array(len); // 255 * n fits while n <= 257
    const add = (r) => { for (let j = 0; j < len; j++) acc[j] += r[j]; };
    let prev = null;
    for (let k = 0; k < n; k++) {
      let tk = t + ((k + 0.5) / n - 0.5) * (cfg.shutter / cfg.fps);
      for (const c of info.cuts) if ((t < c - 1e-6) !== (tk < c - 1e-6)) tk = t;
      await draw(Math.max(0, tk));
      const dec = toRaw(await shot(cfg.blursub, cfg.subq));
      if (prev) add(await prev);
      prev = dec;
    }
    add(await prev);
    const o = Buffer.allocUnsafe(len), lut = avgLut(n);
    for (let j = 0; j < len; j++) o[j] = lut[acc[j]]; // lut[s] == Math.round(s/n)
    write(name(i), await encodeRaw(o));
  }

  process.on('message', async (m) => {
    try {
      if (m.type === 'init') {
        cfg = m.cfg;
        browser = await chromium.launch({ executablePath: EXE, args: ARGS });
        pages.push(await openPage()); // first page alone (warms the disk cache), the rest in parallel
        pages.push(...(await Promise.all(Array.from({ length: m.pages - 1 }, () => openPage()))));
        const { info } = pages[0];
        send({ type: 'ready', fn: info.fn, dur: info.dur, blur: info.blur, cuts: info.cuts.length });
      } else if (m.type === 'work') {
        const pg = pages[m.page];
        for (const i of m.frames) { await renderFrame(pg, i); pg.count++; send({ type: 'tick' }); }
        await Promise.all([...pending]);
        // --recycle N: a fresh page every N frames (memory piling up over a long capture)
        if (cfg.recycle > 0 && pg.count >= cfg.recycle) { await pg.page.close().catch(() => {}); pages[m.page] = await openPage(); }
        send({ type: 'batch', id: m.id, page: m.page });
      } else if (m.type === 'quit') { await Promise.all([...pending]); await browser?.close().catch(() => {}); process.exit(0); }
    } catch (e) { send({ type: 'log', msg: 'error ' + (e.stack || e.message) }); process.exit(3); }
  });
}

// ---------------------------------------------------------------- tiny static server (with Range, for <video> seeking)
function serveDir(ROOT, mounts = []) {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.bin': 'application/octet-stream', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json' };
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let base = ROOT, rel = u;
    for (const [p, d] of mounts) if (u.startsWith(p)) { base = d; rel = u.slice(p.length - 1); break; }
    const f = path.join(base, rel);
    if (!f.startsWith(base)) { res.writeHead(403); return res.end(); }
    fs.stat(f, (e, st) => {
      if (e || !st.isFile()) { res.writeHead(404); return res.end('404 ' + u); }
      const head = { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'max-age=3600', 'Access-Control-Allow-Origin': '*' };
      const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
      if (m && st.size) {
        let a = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
        if (a > b) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
        res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 });
        return fs.createReadStream(f, { start: a, end: b }).pipe(res);
      }
      res.writeHead(200, { ...head, 'Content-Length': st.size });
      fs.createReadStream(f).pipe(res);
    });
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r({ srv, port: srv.address().port })));
}
