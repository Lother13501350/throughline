// node serve_library.mjs [en|zh-Hant] [--beside]   shows the library as a page, to this computer only, and prints its address.
// The address holds a secret, so no other page can find it. The page ticks off what is posted, moves a film to another day and shows
// its files in their folder. With --beside somebody listens: `ask "..."` is a message of the person to Claude, `changed` says that the
// page has changed something, `pages N` how many of them are open. Ten minutes after the last page has closed it ends by itself.
import crypto from 'node:crypto'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { MAC, TOOLS, WIN, named } from './lib/core.mjs'; import { change, coverOf, files, load, rev, setDay, setDone, setSeen, told } from './lib/library.mjs';
const REST = 600000, run = (cmd, args) => { const p = spawn(cmd, args, { stdio: 'ignore', detached: true }); p.on('error', () => {}); p.unref(); };
// opens a page, or shows a file where it lies
export const openAddress = (url) => (MAC ? run('open', [url]) : WIN ? run('cmd', ['/c', 'start', '', url.replace(/&/g, '^&')]) : run('xdg-open', [url]));
const reveal = (file) => (MAC ? run('open', ['-R', file]) : WIN ? spawn('explorer.exe', [`/select,"${path.win32.normalize(file)}"`], { stdio: 'ignore', detached: true, windowsVerbatimArguments: true }).on('error', () => {}).unref() : run('xdg-open', [path.dirname(file)]));

const TYPES = { '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
// a file, or the part of it that was asked for: a film is played from where the viewer jumps to
function send(q, r, file) {
  const s = fs.statSync(file, { throwIfNoEntry: false }); if (!s?.isFile()) { r.writeHead(404); return r.end(); }
  const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range ?? ''), isPart = !!m && !!(m[1] || m[2]), from = !isPart ? 0 : m[1] ? Number(m[1]) : Math.max(0, s.size - Number(m[2])), to = isPart && m[1] && m[2] ? Math.min(Number(m[2]), s.size - 1) : s.size - 1;
  if (isPart && (from > to || from >= s.size)) { r.writeHead(416, { 'content-range': `bytes */${s.size}` }); return r.end(); }
  const head = { 'content-type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream', 'content-length': s.size ? to - from + 1 : 0, 'accept-ranges': 'bytes', 'cache-control': /\.mp4$/i.test(file) ? 'no-cache' : 'private, max-age=31536000', ...(isPart ? { 'content-range': `bytes ${from}-${to}/${s.size}` } : {}) };
  if (q.method === 'HEAD' || !s.size) { r.writeHead(isPart ? 206 : 200, head); return r.end(); }
  const d = fs.createReadStream(file, { start: from, end: to }); d.on('open', () => r.writeHead(isPart ? 206 : 200, head)); d.on('error', () => { if (!r.headersSent) r.writeHead(404); r.end(); }); r.on('close', () => d.destroy()); d.pipe(r);
}

export function serveLibrary({ language = 'en', isBeside = false } = {}) {
  const at = `/${crypto.randomBytes(18).toString('base64url')}/library`, pages = new Set(), say = (s) => { if (isBeside) console.log(s); }; let seen = rev(), idle;
  const words = fs.readFileSync(path.join(TOOLS, 'lib/library.html'), 'utf8'), page = (isBeside ? words : named(words)).replace('/*SETUP*/', () => `const LANG=${JSON.stringify(language)},IS_BESIDE=${isBeside},SYSTEM=${JSON.stringify(MAC ? 'mac' : WIN ? 'windows' : 'linux')};`);
  const state = () => { try { return { rev: rev(), ...told() }; } catch (e) { return { rev: rev(), films: [], places: [], next: null, error: e.message }; } };
  const rest = () => { clearTimeout(idle); if (!pages.size) idle = setTimeout(() => process.exit(0), REST); }; rest();
  const tell = (e) => { for (const r of pages) r.write(`data: ${e}\n\n`); };
  // what the page may do; each answers with everything as it is then
  const DO = {
    done: ({ id, place, isDone }) => change((L) => setDone(film(L, id), String(place), !!isDone)), day: ({ id, day }) => change((L) => setDay(film(L, id), day === null ? null : String(day))), seen: ({ id, place, label }) => change((L) => setSeen(film(L, id), String(place), String(label))),
    show: ({ id, file }) => { const f = files(film(load(), id))[file]; if (!f?.isThere) throw Object.assign(Error('gone'), { plain: true }); reveal(f.file); }, ask: ({ text }) => { if (!isBeside || typeof text !== 'string' || !text.trim()) throw Object.assign(Error('nobody listens'), { plain: true }); say('ask ' + JSON.stringify(text.trim())); },
  };
  const film = (L, id) => { const f = L.films.find((x) => x.id === id); if (!f) throw Object.assign(Error('no such film'), { plain: true }); return f; };
  const json = (r, code, x) => { r.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); r.end(JSON.stringify(x)); };
  const take = (q, r) => { if (q.headers.origin !== `http://127.0.0.1:${s.address().port}` || !/^application\/json/.test(q.headers['content-type'] || '')) { r.writeHead(403); return r.end(); }
    let d = '', isBig = false; q.setEncoding('utf8'); q.on('data', (x) => { if ((d += x).length > 1e5) { isBig = true; d = ''; } }); q.on('end', () => { if (isBig) { r.writeHead(413); return r.end(); }
      let b; try { b = JSON.parse(d); } catch { /* answered below */ } if (!b || !Object.hasOwn(DO, b.do)) { r.writeHead(400); return r.end(); }
      try { DO[b.do](b); const e = rev(); if (e !== seen) { seen = e; say('changed'); tell(e); } json(r, 200, state()); } catch (e) { json(r, e.plain ? 409 : 500, { ...state(), error: e.message }); } }); };
  const listen = (q, r) => { r.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); r.write(`data: ${rev()}\n\n`); pages.add(r); say('pages ' + pages.size); rest(); q.on('close', () => { pages.delete(r); say('pages ' + pages.size); rest(); }); };
  // Claude, another window or a text editor may have changed it
  setInterval(() => { const e = rev(); if (e !== seen) { seen = e; tell(e); } }, 1000).unref();
  const s = http.createServer((q, r) => { const [p] = q.url.split('?'); if (q.headers.host !== `127.0.0.1:${s.address().port}` || (p !== at && !p.startsWith(at + '/'))) { r.writeHead(404); return r.end(); }
    if (q.method === 'POST' && p === at) return take(q, r); if (q.method !== 'GET' && q.method !== 'HEAD') { r.writeHead(405); return r.end(); }
    if (p === at) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:" }); return r.end(q.method === 'HEAD' ? '' : page); }
    if (p === at + '/data') return json(r, 200, state()); if (p === at + '/live') return listen(q, r); if (p === at + '/archivo.woff2') return send(q, r, path.join(TOOLS, 'lib/fonts/Archivo.woff2'));
    const [, id, k] = /^\/file\/([^/]+)\/(picture|cover|upright|wide)$/.exec(p.slice(at.length)) ?? []; let f; try { f = id && film(load(), decodeURIComponent(id)); } catch { /* 404 */ } if (!f) { r.writeHead(404); return r.end(); } const x = k === 'picture' ? { file: coverOf(f) } : files(f)[k]; if (!x) { r.writeHead(404); return r.end(); } send(q, r, x.file); });
  return new Promise((ok, no) => { s.on('error', no); s.listen(0, '127.0.0.1', () => ok(`http://127.0.0.1:${s.address().port}${at}`)); });
}

// `tl library open`: a server of its own that goes on after this command, and the page in the computer's browser
export function openPage() {
  const p = spawn(process.execPath, [fileURLToPath(import.meta.url)], { stdio: ['ignore', 'pipe', 'ignore'], detached: true });
  return new Promise((ok, no) => { let t = ''; p.on('error', no); p.on('exit', () => no(Error('the page could not be served'))); p.stdout.on('data', (d) => { t += d; const [url, more] = t.split('\n'); if (more === undefined) return; p.stdout.destroy(); p.unref(); if (!process.env.THROUGHLINE_NO_BROWSER) openAddress(url); ok(url); }); });
}
// started by itself, not loaded by another tool: told by its name, as the skill's folder may be reached through a link, and then the paths differ
if (path.basename(process.argv[1] ?? '') === 'serve_library.mjs') { process.stdout.on('error', () => {}); const [, , ...a] = process.argv; console.log(await serveLibrary({ language: a.includes('zh-Hant') ? 'zh-Hant' : 'en', isBeside: a.includes('--beside') })); }
