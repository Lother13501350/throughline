// A brand's folder: what every film for that brand starts from, so a second film does not begin at zero. The commands, the
// panel and a person with a text editor all work on the same files, one folder per brand in ~/.throughline/brands:
//   <id>/brand.json                 its words, colours, facts, films
//   <id>/logo, fonts, materials     its files; one that a person drops in counts without being listed
//   projects.json                   which project uses which brand
//   undo.json, .taken-back/         the last changes, and files that taking them back removed
// Two sources, two weights. What the person said or confirmed holds. What Claude read somewhere waits for them ("check"),
// and never replaces, or brings back, what they decided.
import crypto from 'node:crypto'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { HOME } from './core.mjs';

export const BRANDS = path.join(HOME, 'brands');
const PROJECTS = path.join(BRANDS, 'projects.json'), UNDO = path.join(BRANDS, 'undo.json'), LOCK = path.join(BRANDS, '.lock'), TAKEN = path.join(BRANDS, '.taken-back');
const FORMAT = 1, STEPS_BACK = 20, MOST_COLOURS = 24;
export const WORDS = ['name', 'kind', 'say', 'what', 'who', 'apart', 'line', 'tone', 'narrator'];
// each list: the keys an entry may have, first the one it cannot do without
export const LISTS = { logos: ['file', 'use'], colours: ['hex', 'name', 'share', 'near'], type: ['family', 'use', 'weight', 'file'], facts: ['text', 'until', 'source'], materials: ['file', 'what', 'source'], films: ['name', 'idea', 'colours', 'handoff', 'length', 'date', 'folder', 'id'], rules: ['text'] };
const DIRS = { logos: 'logo', type: 'fonts', materials: 'materials' };
const ALSO = { logo: 'logos', color: 'colours', colors: 'colours', colour: 'colours', font: 'type', fonts: 'type', fact: 'facts', material: 'materials', film: 'films', rule: 'rules', steps: 'flow' };
export const listName = (s) => ALSO[s] ?? s;

export const stop = (message) => { throw Object.assign(Error(message), { plain: true }); };
const isMap = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const text = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const fold = (s) => text(s).normalize('NFKC').toLowerCase();
const same = (a, b) => fold(a) === fold(b);
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
const readText = (f) => { try { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
const json = (f) => { const t = readText(f); if (t === null) return null; try { return JSON.parse(t); } catch (e) { return stop(`${f} cannot be read: ${e.message}`); } };
const pretty = (x) => JSON.stringify(x, null, 2) + '\n';
const slashes = (p) => p.split(path.sep).join('/');
export const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
// a fact holds through its last day
export const ended = (fact, day = today()) => !!fact.until && fact.until < day;

// ── one brand ──
const fileOf = (id) => path.join(BRANDS, id, 'brand.json');
export const folder = (id) => path.join(BRANDS, id);
export const ids = () => { try { return fs.readdirSync(BRANDS, { withFileTypes: true }).filter((e) => e.isDirectory() && fs.existsSync(fileOf(e.name))).map((e) => e.name).sort(); } catch { return []; } };
// "#FF4A1C" for a colour, { text } for a rule: a person writing the file by hand may leave the braces out
const entryOf = (k, x) => (typeof x === 'string' ? { [LISTS[k][0]]: x } : x);
// how an entry, or a word, is remembered once the person took it out
const mark = (k, x) => `${k}:${x.file ?? x.hex ?? (k === 'films' ? x.id ?? x.folder : undefined) ?? fold(x[LISTS[k][0]])}`, markWord = (k, v) => `${k}:${fold([v].flat().join(' > '))}`;

export function load(id) {
  const file = fileOf(id), b = json(file); return b === null ? stop(`there is no brand "${id}"`) : whole(id, b, file);
}
// brand.json with everything it left out, and with the files that lie in its folders
function whole(id, b, file) {
  if (!isMap(b)) stop(`${file} is not a brand`);
  if (b.v > FORMAT) stop(`${file} was written by a newer Throughline. Update this one first: tl update`);
  for (const k of Object.keys(LISTS)) { if (b[k] !== undefined && !Array.isArray(b[k])) stop(`${file}: "${k}" should be a list`); b[k] = (b[k] ?? []).map((x) => entryOf(k, x)).filter(isMap); }
  for (const k of ['flow', 'check', 'gone']) { if (b[k] !== undefined && !Array.isArray(b[k])) stop(`${file}: "${k}" should be a list`); b[k] = (b[k] ?? []).map(text).filter(Boolean); }
  for (const k of WORDS) b[k] = text(b[k]); for (const f of b.facts) f.text = text(f.text); b.name ||= id; for (const c of b.colours) c.hex = hex(c.hex) ?? text(c.hex); tidyColours(b);
  for (const [k, dir] of Object.entries(DIRS)) { const listed = new Set(b[k].map((x) => x.file)); let L = []; try { L = fs.readdirSync(path.join(folder(id), dir), { withFileTypes: true }); } catch { /* no such folder yet */ }
    for (const { name } of L.filter((e) => e.isFile() && !/^(\.|thumbs\.db$|desktop\.ini$)/i.test(e.name)).sort((x, y) => (x.name < y.name ? -1 : 1))) { const f = `${dir}/${name}`, called = path.parse(name).name; if (!listed.has(f) && !b.gone.includes(`${k}:${f}`)) b[k].push(k === 'type' ? { family: called, file: f } : k === 'logos' ? { file: f, use: called } : { file: f, what: called }); } }
  return b;
}
const files = (b) => Object.keys(DIRS).flatMap((k) => b[k].filter((x) => x.file).map((x) => `${k}:${x.file}`));
// what goes into brand.json: known keys in a steady order without the empty ones, then whatever else was in it
const saved = (b) => { const known = ['v', ...WORDS, 'flow', ...Object.keys(LISTS), 'check', 'gone', 'hidden', 'into'], full = (x) => x !== undefined && x !== '' && x !== false && !(Array.isArray(x) && !x.length); return Object.fromEntries([...known, ...Object.keys(b).filter((k) => !known.includes(k))].filter((k) => full({ ...b, v: FORMAT }[k])).map((k) => [k, k === 'v' ? FORMAT : b[k]])); };
// files that lie in its folders and do not count, because they were taken out or replaced
export const aside = (id, b) => b.gone.filter((g) => Object.entries(DIRS).some(([k, dir]) => g.startsWith(`${k}:${dir}/`))).map((g) => g.slice(g.indexOf(':') + 1)).filter((f) => fileThere(id, f));
// what waits for the person: the places, by the names that confirm and drop take
export const waiting = (b) => [...b.check, ...Object.keys(LISTS).flatMap((k) => b[k].flatMap((x, i) => (x.check ? [`${k}.${i + 1}`] : [])))];
// a path without the person's name in it, for pages that may end up in a repository
export const home = (p) => { const r = path.relative(os.homedir(), p); return r && !r.startsWith('..') && !path.isAbsolute(r) ? slashes(path.join('~', r)) : p; };
export const fileThere = (id, file) => fs.existsSync(path.join(folder(id), file));

// the folder's name: letters and digits of any script, and never a name that Windows keeps for itself
const slug = (name) => { const s = [...fold(name).replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')].slice(0, 48).join('').replace(/^-+|-+$/g, ''); return !s ? 'brand' : /^(con|prn|aux|nul|com\d|lpt\d)$/.test(s) ? 'brand-' + s : s; };
// a brand by its name, else by its folder's name
const called = (name, hidden = false) => ids().find((id) => { try { const b = load(id); return !!b.hidden === hidden && same(b.name, name); } catch { return false; } });
export function find(name) { const all = ids(); return called(name) ?? all.find((id) => id === name) ?? called(name, true) ?? all.find((id) => id === slug(name)); }
export const nameOf = (id) => { try { return load(id).name; } catch { return id; } };
export const need = (name) => find(name) ?? stop(`There is no brand "${name}". ${ids().length ? 'There are: ' + ids().map(nameOf).join(', ') : 'There is none yet: tl brand new "Name"'}`);
// a brand that was merged into another is that other one
const follow = (id) => { for (const seen = new Set(); !seen.has(id);) { seen.add(id); let into; try { into = load(id).into; } catch { break; } if (!into || !ids().includes(into)) break; id = into; } return id; };

// ── which project this is ──
const real = (p) => { try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } };
const up = (dir) => { const out = [dir]; for (let d = dir; path.dirname(d) !== d;) out.push(d = path.dirname(d)); return out; };
// here: the folder in question; root: its project; film: the film folder it is in. A git worktree counts as the checkout it
// belongs to, and a film's folder as part of the project around it.
export function where(from = process.cwd()) {
  const cwd = real(from), film = up(cwd).find((d) => fs.existsSync(path.join(d, 'film.json'))), base = film ? path.dirname(film) : cwd;
  const r = spawnSync('git', ['-C', base, 'rev-parse', '--show-toplevel', '--git-common-dir'], { encoding: 'utf8' }), [top, common] = r.status === 0 ? r.stdout.trim().split(/\r?\n/) : [];
  // a home folder that is kept in git is not one big project
  if (!top || !common || real(top) === real(os.homedir())) return { film, here: base, root: base };
  const git = path.resolve(base, common), root = path.basename(git) === '.git' ? real(path.dirname(git)) : real(top);
  return { film, here: path.join(root, path.relative(real(top), base)), root };
}
export const projects = () => { const p = json(PROJECTS) ?? {}; return isMap(p) ? p : stop(`${PROJECTS} should be a map of folders to brands`); };
const filmJson = (film) => { const f = path.join(film, 'film.json'), t = readText(f) ?? '{}'; try { return [f, t, JSON.parse(t)]; } catch (e) { return stop(`${f} cannot be read: ${e.message}`); } };
// the brand of a place: the film's own, else the one of the nearest folder that has one. A hidden brand is not used.
export function brandOf(at = where()) {
  const own = at.film && filmJson(at.film)[2].brand, P = projects(), dir = up(at.here).find((d) => ids().includes(P[d]));
  const id = own ? (ids().includes(own) ? own : find(String(own))) : P[dir]; if (!id) return own ? { missing: String(own), by: 'film' } : null;
  const to = follow(id); return { id: to, by: own ? 'film' : 'project', hidden: !!load(to).hidden };
}

// ── changing something ──
const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
// one writer at a time: the panel and Claude may both be at it
function locked(fn) {
  fs.mkdirSync(BRANDS, { recursive: true });
  for (let i = 0; ; i++) { try { fs.mkdirSync(LOCK); break; } catch (e) { if (!['EEXIST', 'EPERM'].includes(e.code)) throw e; if (i > 200) stop(`The brands are being changed by another command. If none is running, remove ${LOCK}`);
    // left behind by a command that was cut off
    try { if (Date.now() - fs.statSync(LOCK).mtimeMs > 120000) fs.rmdirSync(LOCK); } catch { /* it has just been given back */ } nap(50); } }
  try { return fn(); } finally { try { fs.rmdirSync(LOCK); } catch { /* gone already */ } }
}
const store = (file, t) => { if (t === null) return fs.rmSync(file, { force: true }); fs.mkdirSync(path.dirname(file), { recursive: true }); const part = `${file}.${process.pid}.part`; fs.writeFileSync(part, t); fs.renameSync(part, file); };
let copies = []; // files copied into brands by the change that is under way
// what a brand holds, as one short word: places are numbered, so the panel says which state it saw when it names one
export const rev = (id) => hash(JSON.stringify(load(id)));
let seen, step; // the state a change expects to find, and the name of the step it became
export const expect = (id, was) => { seen = { id, was }; };
export const lastStep = () => step;
// fn(write) says what the files should hold. They are written at the end, all or none, and can be taken back in one step.
function change(what, fn) {
  return locked(() => { if (seen && rev(seen.id) !== seen.was) throw Object.assign(Error(`${nameOf(seen.id)} has been changed since. Look again.`), { plain: true, stale: true }); const next = new Map(); copies = []; let out; try { out = fn((file, value) => next.set(file, pretty(value))); } catch (e) { for (const f of copies) fs.rmSync(f, { force: true }); throw e; }
    // projects.json is shared by every project, so a step back remembers only the folders that it changed
    const were = projects(), are = next.has(PROJECTS) ? JSON.parse(next.get(PROJECTS)) : were, dirs = Object.fromEntries([...new Set([...Object.keys(were), ...Object.keys(are)])].filter((d) => were[d] !== are[d]).map((d) => [d, [were[d] ?? null, are[d] ?? null]]));
    const changed = [...next].map(([file, after]) => ({ file, before: readText(file), after })).filter((s) => s.before !== s.after); for (const s of changed) store(s.file, s.after);
    if (changed.length) { const rel = (f) => slashes(path.relative(BRANDS, f)); let past = []; try { past = json(UNDO) ?? []; } catch { /* a damaged list of steps back must not stop the work */ }
      store(UNDO, pretty([...(Array.isArray(past) ? past : []), { what, key: step = crypto.randomBytes(5).toString('hex'), files: changed.filter((s) => s.file !== PROJECTS).map((s) => ({ file: rel(s.file), before: s.before, after: hash(s.after) })), dirs, copies: copies.map(rel) }].slice(-STEPS_BACK))); }
    return out; });
}
// one brand: a file that was listed and no longer is stays in its folder, and must not count again by lying there
export const edit = (id, what, fn) => change(what, (write) => { const b = load(id), had = files(b), out = fn(b); settle(id, b, had); write(fileOf(id), saved(b)); return out; });
function settle(id, b, had) { const now = files(b), listed = new Set(now.map((f) => path.join(folder(id), f.slice(f.indexOf(':') + 1))));
  // what was copied in and then lost against what the person has must not lie there as if they had dropped it in
  copies = copies.filter((f) => { if (!f.startsWith(folder(id) + path.sep) || listed.has(f)) return true; fs.rmSync(f, { force: true }); return false; });
  b.gone = [...new Set([...b.gone, ...had.filter((f) => !now.includes(f))])].filter((f) => !now.includes(f)); }
// The newest change to this brand or this project; without either, the newest of all. With a key, that step and no other.
export function undo(id, dirs = [], key) {
  return locked(() => { const past = json(UNDO) ?? [], at = (f) => path.join(BRANDS, f), n = past.findLastIndex((s) => key ? s.key === key : !id || s.files.some((f) => f.file === `${id}/brand.json`) || dirs.some((d) => d in (s.dirs ?? {}))), last = past[n], P = projects(); if (!last) stop(`There is nothing to take back${id ? ` for ${nameOf(id)}` : ''}.`);
    for (const [d, [, after]] of Object.entries(last.dirs ?? {})) if ((P[d] ?? null) !== after) stop(`Not taken back: ${d} uses another brand since "${last.what}".`);
    for (const s of last.files) if (hash(readText(at(s.file)) ?? '') !== s.after) stop(`Not taken back: ${at(s.file)} has been changed since "${last.what}".`);
    // nothing is thrown away: what this step had brought in goes to .taken-back
    const away = (rel) => { const to = path.join(TAKEN, String(Date.now()), rel); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.renameSync(at(rel), to); };
    const made = last.files.filter((s) => s.before === null && s.file.endsWith('/brand.json')).map((s) => path.dirname(s.file)); // a brand this step made goes whole, with what was copied into it
    for (const f of last.copies ?? []) if (!made.some((d) => f.startsWith(d + '/')) && fs.existsSync(at(f))) away(f); for (const s of last.files) store(at(s.file), s.before);
    for (const [d, [before]] of Object.entries(last.dirs ?? {})) if (before) P[d] = before; else delete P[d]; if (Object.keys(last.dirs ?? {}).length) store(PROJECTS, pretty(P));
    made.forEach(away);
    store(UNDO, pretty(past.filter((_, i) => i !== n))); return last.what; });
}

// ── what goes into a brand ──
export const hex = (s) => { const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text(s)); return m ? '#' + (m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]).toUpperCase() : null; };
export const hexes = (v) => [...new Set((typeof v === 'string' ? v.split(/[\s,]+/) : Array.isArray(v) ? v : []).map(hex))].filter(Boolean);
const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s + 'T00:00:00Z').toISOString().startsWith(s);
// whole numbers in the proportion of `weights` that add up to `total`, none of them 0; one without a weight counts as little as the smallest
export function shares(weights, total = 100) {
  const known = weights.filter((w) => w > 0), least = known.length ? Math.min(...known) : 1, all = weights.map((w) => (w > 0 ? w : least)), sum = all.reduce((a, w) => a + w, 0), raw = all.map((w) => (w / sum) * total), out = raw.map(Math.floor);
  let rest = total - out.reduce((a, n) => a + n, 0); for (const i of raw.map((_, i) => i).sort((a, b) => (raw[b] % 1) - (raw[a] % 1) || a - b)) if (rest-- > 0) out[i]++;
  for (let i; total >= out.length && (i = out.indexOf(0)) >= 0;) { out[out.indexOf(Math.max(...out))]--; out[i] = 1; } return out;
}
// every colour has a share of the screen and a name
const tidyColours = (b) => { const C = b.colours, s = shares(C.map((c) => Number(c.share))); C.forEach((c, i) => { c.share = s[i]; if (!c.name) for (let n = i + 1; ; n++) if (!C.some((o) => same(o.name, `Colour ${n}`))) { c.name = `Colour ${n}`; break; } }); };

// one entry, tidied; `bad` collects what is wrong with it, `out` the keys that have no place in a brand
function entry(k, x0, at, bad, out) {
  const x = entryOf(k, x0), e = {}; if (!isMap(x)) { bad.push(`${at} is not something a brand can hold`); return null; }
  for (const [n, v] of Object.entries(x)) if (n === 'check' || v === null || v === undefined || v === '') continue; else if (LISTS[k].includes(n)) e[n] = typeof v === 'string' ? text(v) : v; else out.push(`${at}.${n}`);
  const main = LISTS[k][0], list = (v) => hexes(v).filter((c) => c !== e.hex);
  if (typeof e[main] !== 'string' || !e[main]) { bad.push(`${at} has no ${main}`); return null; }
  for (const n of ['use', 'name', 'what', 'source', 'idea', 'handoff']) if (e[n] !== undefined && typeof e[n] !== 'string') bad.push(`${at}.${n} should be a few words`);
  if (k === 'colours') { const h = hex(e.hex); if (!h) bad.push(`${at}: "${e.hex}" is not a colour like #FF4A1C`); e.hex = h; if (e.share !== undefined && !((e.share = Number(String(e.share).replace(/\s*%$/, ''))) > 0 && e.share <= 100)) bad.push(`${at}: its share of the screen is a number from 1 to 100`); if (e.near) e.near = list(e.near); }
  if (k === 'films' && e.colours) e.colours = list(e.colours);
  for (const n of ['until', 'date']) if (e[n] !== undefined && !(typeof e[n] === 'string' && isDay(e[n]))) bad.push(`${at}: a day is written like 2026-12-31, not "${e[n]}"`);
  return e;
}
const equalFiles = (a, b) => { const A = fs.openSync(a, 'r'), B = fs.openSync(b, 'r'), p = Buffer.alloc(1 << 20), q = Buffer.alloc(1 << 20); try { if (fs.fstatSync(A).size !== fs.fstatSync(B).size) return false; for (let n; (n = fs.readSync(A, p, 0, p.length, null)) > 0;) if (fs.readSync(B, q, 0, q.length, null) !== n || !p.subarray(0, n).equals(q.subarray(0, n))) return false; return true; } finally { fs.closeSync(A); fs.closeSync(B); } };
// a file is copied into the brand's folder, once; one that is in there already stays where it is
function bring(id, k, src, base, at) {
  if (/^[a-z][a-z\d+.-]+:\/\//i.test(src)) stop(`${at}: ${src} is an address. Download it, then give the file.`);
  const from = path.resolve(base, src), inside = path.relative(path.join(folder(id), DIRS[k]), from); let st; try { st = fs.statSync(from); } catch { stop(`${at}: there is no file ${from}`); } if (!st.isFile()) stop(`${at}: ${from} is a folder, not a file`);
  if (inside && !inside.startsWith('..') && !path.isAbsolute(inside)) return `${DIRS[k]}/${slashes(inside)}`;
  const p = path.parse(from), name = p.name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/^\.+/, '') || 'file', to = path.join(folder(id), DIRS[k]); fs.mkdirSync(to, { recursive: true });
  for (let n = 1; ; n++) { const called = (n > 1 ? `${name}-${n}` : name) + p.ext, f = path.join(to, called); if (!fs.existsSync(f)) { copies.push(f); fs.copyFileSync(from, f); } else if (!equalFiles(from, f)) continue; return `${DIRS[k]}/${called}`; }
}
// is it the same thing, told again?
const twin = { logos: (a, b) => a.file === b.file || (!!a.use && same(a.use, b.use)), colours: (a, b) => a.hex === b.hex || (!!a.name && same(a.name, b.name)), type: (a, b) => (a.use && b.use ? same(a.use, b.use) : same(a.family, b.family)), facts: (a, b) => same(a.text, b.text), materials: (a, b) => a.file === b.file, films: (a, b) => (a.id && b.id ? a.id === b.id : a.folder && b.folder ? a.folder === b.folder : same(a.name, b.name) && (!a.date || !b.date || a.date === b.date)), rules: (a, b) => same(a.text, b.text) };
const bare = ({ check, ...x }) => x;
export const label = (x) => x.text ?? x.name ?? x.use ?? x.what ?? x.family ?? x.file ?? x.hex;

// Puts what `data` says into brand `b`. sure: the person said so. If not, it was read somewhere and waits for them.
// Returns what stayed as the person had it (kept) and what has no place in a brand (out).
function put(id, b, data, base, sure) {
  const kept = [], bad = [], out = [], words = {}, lists = {}; if (!isMap(data)) stop('Nothing was changed: that is not a description of a brand');
  for (const [k0, v] of Object.entries(data)) { const k = listName(k0);
    if (v === null || k === 'v' || k === 'check') continue; else if (WORDS.includes(k)) { if (typeof v !== 'string') bad.push(`${k} should be a few words`); else if (text(v)) words[k] = text(v); }
    else if (k === 'flow') { if (!Array.isArray(v) || v.some((s) => typeof s !== 'string')) bad.push('flow should be a list of steps'); else if (v.some(text)) words.flow = v.map(text).filter(Boolean); }
    else if (k in LISTS) { if (!Array.isArray(v)) bad.push(`${k} should be a list`); else lists[k] = v.map((x, i) => entry(k, x, `${k}.${i + 1}`, bad, out)).filter(Boolean); }
    else out.push(k0); }
  if (bad.length) stop('Nothing was changed:\n' + bad.map((s) => '  ' + s).join('\n'));
  const say = (v) => [v].flat().join(' > ');
  for (const [k, v] of Object.entries(words)) { const has = b[k].length > 0, waits = b.check.includes(k), again = markWord(k, v);
    if (!sure && (b.gone.includes(again) || (has && !waits))) { if (say(b[k]) !== say(v)) kept.push(`${k}: ${has ? say(b[k]) : '(empty)'}   not: ${say(v)}`); continue; }
    b[k] = v; b.check = b.check.filter((x) => x !== k); b.gone = b.gone.filter((g) => g !== again); if (!sure) b.check.push(k); }
  for (const [k, L] of Object.entries(lists)) for (const e of L) { const at = `${k} "${label(e)}"`; if (e.file) e.file = bring(id, k, e.file, base, at);
    const sameHex = k === 'colours' ? b.colours.findIndex((c) => c.hex === e.hex) : -1, i = sameHex >= 0 ? sameHex : b[k].findIndex((x) => twin[k](x, e)), was = b[k][i], again = mark(k, e), byName = k === 'films' ? mark(k, { name: e.name }) : again;
    if (k === 'colours' && e.name && b.colours.some((c, j) => j !== i && same(c.name, e.name))) { if (sure) stop(`Another colour is called "${e.name}" already.`); delete e.name; }
    if (sure) { b.gone = b.gone.filter((g) => g !== again && g !== byName); if (was) b[k][i] = { ...bare(was), ...e }; else b[k].push(e); continue; }
    if (b.gone.includes(again) || b.gone.includes(byName)) { kept.push(`${at}: was taken out before, and stays out`); continue; }
    if (!was) { b[k].push({ ...e, check: true }); continue; } if (was.check) { b[k][i] = { ...was, ...e }; continue; }
    // confirmed before: only what changes nothing the person can see is added
    for (const n of ['near', 'source', 'file']) if (was[n] === undefined && e[n] !== undefined) was[n] = e[n];
    const other = Object.keys(e).filter((n) => !['near', 'source', 'share'].includes(n) && !(typeof e[n] === 'string' ? same(e[n], was[n]) : JSON.stringify(e[n]) === JSON.stringify(was[n]))); if (other.length) kept.push(`${at}: ${other.map((n) => `${n} ${was[n] ?? '(none)'}   not: ${e[n]}`).join(', ')}`); }
  if (b.colours.length > MOST_COLOURS) stop(`${b.colours.length} colours are too many: keep the ones that fill the screen, ${MOST_COLOURS} at most`); tidyColours(b); return { kept, out };
}

// a new brand; dir: the project that uses it from now on. It may begin with what the person has seen and kept (sure) and with
// what was read and waits for them (guess): one step, so that taking it back takes back all of it.
export function create(name, dir, { sure, guess, base = '.' } = {}) {
  return change(`${text(name)}: made`, (write) => { if (!text(name)) stop('A brand needs a name.'); const taken = called(name); if (taken) stop(`There is a brand "${nameOf(taken)}" already.`);
    let id = slug(name); for (let n = 2; fs.existsSync(folder(id)); n++) id = `${slug(name)}-${n}`; const b = whole(id, { name: text(name) }, fileOf(id));
    try { if (sure) put(id, b, sure, base, true); if (guess) put(id, b, guess, base, false); } catch (e) { fs.rmSync(folder(id), { recursive: true, force: true }); throw e; }
    settle(id, b, []); write(fileOf(id), saved(b)); if (dir) write(PROJECTS, { ...projects(), [dir]: id }); return id; });
}
export const give = (id, data, base, sure) => edit(id, `${nameOf(id)}: ${sure ? 'added to' : 'read'} ${Object.keys(data ?? {}).join(' ')}`, (b) => put(id, b, data, base, sure));

// The place a person or the panel names: "say", "facts.2", "colours.Main", "colours.Main.share"
function spot(b, address) {
  const [head, ...tail] = String(address).split('.'), k = listName(head);
  if (!(WORDS.includes(k) || k === 'flow' || k in LISTS) || (tail.length && !(k in LISTS))) stop(`A brand has no "${address}".`); if (!tail.length) return { k };
  const L = b[k], field = tail.length > 1 && LISTS[k].includes(tail.at(-1)) ? tail.pop() : undefined, key = tail.join('.'), i = /^\d+$/.test(key) ? +key - 1 : L.findIndex((x) => [x.name, x.use, x.text, x.what, x.family, x.hex, x.file].some((s) => s && same(s, key)));
  return { k, i: L[i] ? i : -1, key, field };
}
const there = (b, address) => { const s = spot(b, address); return s.i === -1 ? stop(`There is no ${address}.`) : s; };

// the person's own word for one place
export function set(id, address, values, base) {
  const v = values.map(text).filter(Boolean); if (!v.length) stop(`Say what it should be. To take it out: tl brand drop ${address}`);
  return edit(id, `${nameOf(id)}: set ${address}`, (b) => { const { k, i, key, field: f } = spot(b, address), word = v.join(' '), field = f ?? { logos: 'use', materials: 'what' }[k] ?? LISTS[k]?.[0];
    if (i === undefined) { if (k in LISTS) stop(`${k} is a list. Name one, such as ${k}.1, or add one: tl brand add ${k} …`); put(id, b, { [k]: k === 'flow' ? v : word }, base, true); return; }
    // "colours.Main" and "type.Headings" come into being when they are set
    if (i < 0) { if (!['colours', 'type'].includes(k) || /^\d+$/.test(key) || field !== LISTS[k][0]) stop(`There is no ${address}.`); put(id, b, { [k]: [{ [field]: word, [k === 'type' ? 'use' : 'name']: key }] }, base, true); return; }
    const bad = [], e = entry(k, { ...b[k][i], [field]: ['near', 'colours'].includes(field) ? v : word }, address, bad, []); if (bad.length) stop(bad.join('\n')); if (field === 'file') e.file = bring(id, k, word, base, address);
    // a detail of a guess does not make the guess true; and what was corrected must not be read in again
    const was = b[k][i], before = mark(k, was), after = mark(k, e); if (was.check && field !== LISTS[k][0]) e.check = true; if (before !== after) b.gone = [...b.gone.filter((g) => g !== after), before];
    b[k][i] = e;
    if (k === 'colours') { if (b.colours.some((c, j) => j !== i && twin.colours(c, e))) stop(`Another colour is ${e.hex} or called "${e.name}" already.`); if (field === 'share' && b.colours.length > 1) { const others = b.colours.filter((c) => c !== e); e.share = Math.min(Math.max(Math.round(e.share), 1), 100 - others.length); const s = shares(others.map((c) => c.share), 100 - e.share); others.forEach((c, j) => { c.share = s[j]; }); } tidyColours(b); } });
}
export function confirm(id, places) {
  return edit(id, `${nameOf(id)}: confirmed ${places.join(' ')}`, (b) => { let n = 0; const yes = (x) => { if (x.check) { delete x.check; n++; } }, word = (k) => { if (b.check.includes(k)) { b.check = b.check.filter((x) => x !== k); n++; } };
    for (const p of places) if (p === 'all') { [...b.check].forEach(word); for (const k in LISTS) b[k].forEach(yes); } else { const { k, i } = there(b, p); if (i !== undefined) yes(b[k][i]); else if (k in LISTS) b[k].forEach(yes); else word(k); } return n; });
}
// Takes something out for good: reading the same thing again does not bring it back.
export function drop(id, places) {
  return edit(id, `${nameOf(id)}: took out ${places.join(' ')}`, (b) => { const S = places.map((p) => there(b, p)), gone = new Set();
    for (const { k, i, field } of S) if (field) { if (field === LISTS[k][0]) stop(`Without its ${field} nothing is left: drop ${k}.${i + 1} instead.`); delete b[k][i][field]; } else if (i !== undefined) gone.add(b[k][i]); else if (k in LISTS) b[k].forEach((x) => gone.add(x)); else if (k === 'name') stop('A brand keeps its name.'); else if (b[k].length) { b.gone.push(markWord(k, b[k])); b[k] = k === 'flow' ? [] : ''; b.check = b.check.filter((x) => x !== k); }
    for (const k in LISTS) { b.gone.push(...b[k].filter((x) => gone.has(x)).flatMap((x) => (k === 'films' ? [mark(k, x), mark(k, { name: x.name })] : [mark(k, x)]))); b[k] = b[k].filter((x) => !gone.has(x)); } tidyColours(b); });
}

// ── brands and projects ──
export const use = (id, dir) => change(id ? `${nameOf(id)}: used by ${path.basename(dir)}` : `${path.basename(dir)}: uses no brand`, (write) => { const { [dir]: _, ...rest } = projects(); write(PROJECTS, id ? { ...projects(), [dir]: id } : rest); });
// a film with a brand of its own, whatever its project uses; kept in the film, so it is not among the steps back
export const useInFilm = (id, film) => inFilm(film, { brand: id });
// "brand" and "id" stand at the top of film.json; the rest of the file keeps the shape it was written in
export function inFilm(film, change) {
  const [f, t, { brand, id, ...rest }] = filmJson(film), was = { brand, id }, head = Object.fromEntries(Object.entries({ ...was, ...change }).filter(([, v]) => v ?? false)), want = { ...head, ...rest }; if (['brand', 'id'].every((k) => (was[k] ?? null) === (head[k] ?? null))) return;
  const pad = /^\s*\{\s*\n([ \t]+)/.exec(t)?.[1] ?? ' ', nl = /\r\n/.test(t) ? '\r\n' : '\n', H = Object.entries(head).map(([k, v]) => `${nl}${pad}${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',');
  let bare = t; for (let old; old !== bare;) { old = bare; bare = bare.replace(/^(\s*\{)\s*"(?:brand|id)"\s*:\s*(?:"(?:[^"\\]|\\.)*"|[^,}\]"]*)\s*(?:,|(?=\}))/, '$1'); }
  const next = H ? bare.replace('{', () => `{${H}${Object.keys(rest).length ? ',' : nl}`) : bare; let ok = false; try { ok = JSON.stringify(JSON.parse(next)) === JSON.stringify(want); } catch { /* written in another shape */ } store(f, ok ? next : JSON.stringify(want, null, pad) + '\n');
}
// A film's own mark. It travels with the folder, so a film that was moved is known again; a copy beside the film it was made
// from is another film and gets another mark.
export function filmId(film, b) {
  const idIn = (dir) => { try { return filmJson(dir)[2].id; } catch { return undefined; } }, id = filmJson(film)[2].id; if (typeof id === 'string' && id && !b.films.some((x) => x.id === id && x.folder && x.folder !== film && idIn(x.folder) === id)) return id;
  const made = crypto.randomBytes(5).toString('hex'); inFilm(film, { id: made }); return made;
}
export const hide = (id, on) => edit(id, `${nameOf(id)}: ${on ? 'hidden' : 'brought back'}`, (b) => { b.hidden = on; if (!on) b.into = ''; });
// What a has and b does not goes into b, and a is put away. Where both have something b's stays, unless only a's is confirmed.
export function merge(a, b) {
  if (a === b) stop('That is one and the same brand.');
  return change(`${nameOf(a)}: merged into ${nameOf(b)}`, (write) => { const A = load(a), B = load(b), had = files(B), P = projects();
    for (const k of [...WORDS, 'flow']) { const mine = B[k].length > 0, waits = A.check.includes(k); if (k === 'name' || !A[k].length || (mine && !(B.check.includes(k) && !waits))) continue; B[k] = A[k]; B.check = B.check.filter((x) => x !== k); if (waits) B.check.push(k); }
    // two sets of colours or typefaces do not add up to one
    for (const k in LISTS) { if (['colours', 'type'].includes(k) && B[k].length) continue; for (const e of A[k].map((x) => ({ ...x }))) { if (e.file && !fileThere(a, e.file)) { if (k !== 'type') continue; delete e.file; } if (e.file) e.file = bring(b, k, path.join(folder(a), e.file), '.', k); const i = B[k].findIndex((y) => twin[k](y, e)); if (i < 0) B[k].push(e); else if (B[k][i].check && !e.check) B[k][i] = e; } }
    A.hidden = true; A.into = b; settle(b, B, had); write(fileOf(a), saved(A)); write(fileOf(b), saved(B)); write(PROJECTS, Object.fromEntries(Object.entries(P).map(([dir, id]) => [dir, id === a ? b : id]))); });
}
