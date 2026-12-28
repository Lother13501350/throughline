// What every Node tool shares: settings, the browser, a small file server, opening the film page.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import os from 'node:os'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
export const TOOLS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SKILL = path.dirname(TOOLS);
export const HOME = process.env.THROUGHLINE_HOME || path.join(os.homedir(), '.throughline'), WIN = process.platform === 'win32', MAC = process.platform === 'darwin';
// ~/.throughline/local.json belongs to this computer: { "chrome": path, "python": path, "final": "command that replaces tl final" }
export const local = () => { try { return JSON.parse(fs.readFileSync(path.join(HOME, 'local.json'), 'utf8')); } catch { return {}; } };
// The pages name the chat they hand things to. In Codex that is Codex; everywhere else their words stay exactly as written.
export const named = (words, env = process.env) => (!env.CLAUDECODE && (env.CODEX_THREAD_ID || env.CODEX_SANDBOX) ? words.replace(/Claude( Code)?/g, 'Codex') : words);
export const python = () => [process.env.THROUGHLINE_PYTHON, local().python, path.join(HOME, 'venv', ...(WIN ? ['Scripts', 'python.exe'] : ['bin', 'python']))].find((p) => p && fs.existsSync(p));
const under = (dir, re, depth = 4) => { const out = []; const walk = (d, n) => { let L; try { L = fs.readdirSync(d, { withFileTypes: true }); } catch { return; } for (const e of L) { const f = path.join(d, e.name); if (re.test(e.name) && !e.isDirectory()) out.push(f); else if (e.isDirectory() && n) walk(f, n - 1); } }; walk(dir, depth); return out; };
export function chrome() {
  const given = process.env.THROUGHLINE_CHROME || local().chrome; if (given) return fs.existsSync(given) ? given : null;
  const cache = process.env.PLAYWRIGHT_BROWSERS_PATH || (MAC ? path.join(os.homedir(), 'Library/Caches/ms-playwright') : WIN ? path.join(process.env.LOCALAPPDATA || '', 'ms-playwright') : path.join(os.homedir(), '.cache/ms-playwright'));
  const num = (f) => +(/(\d{3,})/.exec(path.relative(cache, f)) || [0, 0])[1], shells = under(cache, /^(chrome-)?headless[-_]shell(\.exe)?$/).sort((a, b) => num(b) - num(a)); if (shells[0]) return shells[0];
  const sys = MAC ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
    : WIN ? ['ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA'].flatMap((v) => process.env[v] ? [path.join(process.env[v], 'Google/Chrome/Application/chrome.exe'), path.join(process.env[v], 'Microsoft/Edge/Application/msedge.exe')] : [])
    : ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'];
  return sys.find((p) => fs.existsSync(p)) || null;
}
// THROUGHLINE_GPU: your own graphics flags, for a server with an unusual driver
export const gpuArgs = () => process.env.THROUGHLINE_GPU ? process.env.THROUGHLINE_GPU.split(/\s+/).filter(Boolean) : [...(MAC ? ['--use-angle=metal'] : []), '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'];
export async function launch(extra = [], more = {}) { const exe = chrome(); if (!exe) throw Error('no browser found: run  tl setup'); const { chromium } = await import('playwright-core'); return chromium.launch({ executablePath: exe, args: [...gpuArgs(), '--force-color-profile=srgb', '--hide-scrollbars', ...extra], ...more }); }

const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', wav: 'audio/wav', mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'video/mp4' };
export const serve = (root) => new Promise((ok) => { root = path.resolve(root); const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f !== root && !f.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream' }); r.end(e ? '' : d); }); }); s.listen(0, '127.0.0.1', () => ok({ s, base: `http://127.0.0.1:${s.address().port}` })); });

export function film() { if (!fs.existsSync('film.json')) { console.error('run this inside a film folder (no film.json here)'); process.exit(2); } try { return JSON.parse(fs.readFileSync('film.json', 'utf8')); } catch (e) { console.error('film.json is not valid JSON: ' + e.message); process.exit(2); } }
// the film page, ready to draw; errors inside it stop the tool with the real message instead of hanging
export async function openFilm({ w = 960, set = 'prev', pages = 1 } = {}) { const F = film(), { s, base } = await serve('.'), b = await launch(), P = [];
  const close = async () => { await b.close().catch(() => {}); s.close(); };
  try { for (let i = 0; i < pages; i++) { const p = await b.newPage({ viewport: { width: w, height: Math.round(w * (F.h || 1080) / (F.w || 1920)) } }); p.on('console', (m) => { if (m.type() === 'error') console.error('page:', m.text()); }); p.on('pageerror', (e) => console.error('page:', e.message)); await p.goto(`${base}/src/page.html?w=${w}&set=${set}`); await p.evaluate(() => window.__setup()); P.push(p); } }
  catch (e) { await close(); throw Error(String(e.message).split('\n').slice(0, 3).join(' ')); }
  return { pages: P, page: P[0], close }; }
// a small copy of a still, with camera corners and its time, for the button above the prompt
export async function framed([t, img], fps = 60) { const { default: sharp } = await import('sharp'), w = 480, m = await sharp(img).metadata(), h = Math.round(w * m.height / m.width), n = (v) => String(Math.floor(v)).padStart(2, '0'), a = Math.round(Math.min(w, h) * .11), i = 10, f = Math.round(t * fps);
  const over = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path d="M${i} ${i + a}V${i}h${a}M${w - i - a} ${i}H${w - i}v${a}M${w - i} ${h - i - a}V${h - i}h-${a}M${i + a} ${h - i}H${i}v-${a}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".85"/><rect x="${i + 12}" y="${h - i - 38}" width="122" height="24" rx="3" fill="#000" opacity=".6"/><text x="${i + 19}" y="${h - i - 21}" font-family="Menlo,Consolas,DejaVu Sans Mono,monospace" font-size="15" fill="#fff">${n(f / fps / 3600)}:${n(f / fps / 60 % 60)}:${n(f / fps % 60)}:${n(f % fps)}</text></svg>`;
  return sharp(img).resize(w, h, { fit: 'fill' }).composite([{ input: Buffer.from(over) }]).png({ palette: true }).toBuffer(); }
// work/now.png: that copy of the still drawn last
export async function keepFrame([t, jpg], F) { const S = F.shots || [], png = await framed([t, jpg], F.fps || 60);
  fs.mkdirSync('work', { recursive: true }); fs.writeFileSync('work/now.json', JSON.stringify({ t, shot: S.findLastIndex((s) => t >= s[1] - .001) + 1, shots: S.length }));
  fs.writeFileSync('work/now.part.png', png); fs.renameSync('work/now.part.png', 'work/now.png'); }
export const times = (args, fps = 60) => args.flatMap((s) => { const [a, b, d] = s.split(':').map(Number); if (b === undefined) return [a]; const r = []; for (let x = a; x < b - 1e-6; x += d || 1 / fps) r.push(+x.toFixed(5)); return r; });
export const opts = (argv) => { const o = { _: [] }; for (let i = 0; i < argv.length; i++) { const a = argv[i]; const eq = /^--([\w-]+)=(.*)$/s.exec(a); if (eq) o[eq[1]] = eq[2]; else if (a.startsWith('--')) { const n = argv[i + 1]; o[a.slice(2)] = n === undefined || n.startsWith('--') ? true : (i++, n); } else o._.push(a); } return o; };
export const run = (cmd, args, o = {}) => { const r = spawnSync(cmd, args, { stdio: 'inherit', ...o }); if (r.error) throw r.error; return r.status; };
export const has = (cmd) => !spawnSync(cmd, [cmd.startsWith('ff') ? '-version' : '--version'], { stdio: 'ignore' }).error;
export const kb = (f) => fs.statSync(f).size / 1024, mb = (f) => (kb(f) / 1024).toFixed(1) + ' MB';
