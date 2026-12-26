// The library: every finished film, and when and where it goes out. The commands, the panel and the page work on the same
// files, in ~/.throughline/library (THROUGHLINE_LIBRARY names another folder):
//   library.json       the films, the places they are posted to, and where the people are that they should reach
//   <id>/cover.jpg     a film's cover, kept here so that it outlives the film's own folder
// The films themselves stay where they were made; the library only knows the way to them.
import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { HOME, TOOLS, run } from './core.mjs'; import { chroma, contrast } from './colour.mjs'; import { filmId, hex, today, where } from './brand.mjs'; import { fold, locked, patient, readText, same, stop, store, text } from './files.mjs';

export const LIBRARY = process.env.THROUGHLINE_LIBRARY || path.join(HOME, 'library'), FILE = path.join(LIBRARY, 'library.json'), FORMAT = 1;
const isMap = (x) => x !== null && typeof x === 'object' && !Array.isArray(x), list = (x) => (Array.isArray(x) ? x.filter(isMap) : []), slashes = (p) => p.split(path.sep).join('/');
// words that a person posts keep their lines
const words = (s) => String(s ?? '').replace(/\r\n?/g, '\n').trim();

// ── days and times ──
export const isDay = (s) => /^\d{4}-\d\d-\d\d$/.test(s) && new Date(s + 'T00:00:00Z').toJSON()?.slice(0, 10) === s;
export const plus = (day, n) => { const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const clock = (s) => { const m = /^(\d{1,2})(?::(\d\d))?$/.exec(text(s)); return m && m[1] < 24 && (m[2] ?? 0) < 60 ? `${m[1].padStart(2, '0')}:${m[2] ?? '00'}` : null; };
export const said = (day) => new Date(day + 'T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });
// what the clock says where the people are, when it is this time here
export const there = (day, time, zone) => { const d = new Date(`${day}T${time}:00`), at = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d), of = (k) => at.find((p) => p.type === k)?.value; return `${of('weekday')} ${of('hour')}:${of('minute')} in ${zone.split('/').at(-1).replace(/_/g, ' ')}`; };

// ── what is in it ──
const PLACE = { time: '20:00', after: 0, picture: 'upright', asks: ['Post'] };
const place = (p) => ({ name: text(p.name), time: clock(p.time) ?? PLACE.time, after: Math.max(0, Math.min(30, Math.round(Number(p.after)) || 0)), picture: p.picture === 'wide' ? 'wide' : 'upright' });
const field = (f) => ({ label: text(f.label) || 'Post', text: words(f.text), ...(f.isNew ? { isNew: true } : {}) });
const film = (f) => ({ ...f, id: String(f.id), name: text(f.name) || 'Untitled', colour: hex(f.colour) ?? '#222222', day: isDay(f.day) ? f.day : null, posts: list(f.posts).map((p) => ({ ...place(p), done: !!p.done, fields: list(p.fields).map(field) })).filter((p) => p.name), check: text(f.check?.text) ? { text: text(f.check.text), ...(/^https?:\/\//i.test(f.check.link) ? { link: f.check.link } : {}) } : null });
export function load() {
  const t = readText(FILE); let L = {}; if (t !== null) try { L = JSON.parse(t); } catch (e) { stop(`${FILE} cannot be read: ${e.message}`); }
  if (!isMap(L)) stop(`${FILE} is not a library`); if (L.v > FORMAT) stop(`${FILE} was written by a newer Throughline. Update this one first: tl update`);
  return { ...L, v: FORMAT, places: list(L.places).map((p) => ({ ...place(p), asks: (Array.isArray(p.asks) ? p.asks : PLACE.asks).map(text).filter(Boolean) })).filter((p) => p.name), people: (Array.isArray(L.people) ? L.people : []).filter(isZone), films: list(L.films).filter((f) => f.id).map(film), out: list(L.out).filter((f) => f.id).map(film) };
}
export const isZone = (z) => { try { return typeof z === 'string' && !!new Intl.DateTimeFormat('en-US', { timeZone: z }); } catch { return false; } };
export const change = (fn) => locked(path.join(LIBRARY, '.lock'), 'The library', () => { const L = load(), out = fn(L); store(FILE, JSON.stringify(L, null, 1) + '\n'); return out; });

export const left = (f) => f.posts.filter((p) => !p.done).length, isOut = (f) => f.posts.length > 0 && !left(f);
const when = (f) => (f.day ?? '9999') + (f.posts.map((p) => p.after + p.time).sort()[0] ?? '');
export const inOrder = (films) => films.toSorted((a, b) => (when(a) < when(b) ? -1 : 1));
// the one that goes out next: planned, and first with a place it has not reached yet. Without a place there is nothing to tick off, so
// such a film counts until its day is over.
const dueAt = (f) => f.posts.filter((p) => !p.done).map((p) => `${plus(f.day, p.after)} ${p.time}`).sort()[0] ?? f.day;
export const next = (films, now = today()) => films.filter((f) => f.day && (f.posts.length ? left(f) : f.day >= now)).toSorted((a, b) => (dueAt(a) < dueAt(b) ? -1 : 1))[0] ?? null;
export const free = (films, n = 3, from = today()) => { const used = new Set(films.map((f) => f.day)), out = []; for (let d = from; out.length < n; d = plus(d, 1)) if (!used.has(d)) out.push(d); return out; };
// a film by its name or id; without either the one whose folder this is
export function need(L, name, cwd = process.cwd()) {
  const all = L.films.map((f) => f.name).join(', ') || 'none yet';
  if (text(name) && name !== true) return L.films.find((f) => f.id === name) ?? L.films.find((f) => same(f.name, name)) ?? L.films.find((f) => fold(f.name).includes(fold(name))) ?? stop(`There is no film "${name}" in the library. There are: ${all}`);
  const dir = where(cwd).film; if (!dir) return stop(`Which film? Run this in its folder, or add  --film "Name". There are: ${all}`);
  let id; try { id = JSON.parse(readText(path.join(dir, 'film.json'))).id; } catch { /* then its folder has to do */ } return L.films.find((f) => f.id === id) ?? L.films.find((f) => f.folder === dir) ?? stop('This film is not in the library yet:  tl library add');
}
export const placeOf = (f, name) => f.posts.find((p) => same(p.name, name)) ?? stop(`${f.name} does not go to "${name}". It goes to: ${f.posts.map((p) => p.name).join(', ') || 'no place yet'}`);

// ── its files ──
const inside = (f, file) => (file ? (path.isAbsolute(file) ? file : path.join(f.folder ?? '', file)) : null);
export const coverOf = (f) => path.join(LIBRARY, f.id, 'cover.jpg');
// where each file is, and whether it is still there. Of the cover there is a copy here.
export const files = (f) => Object.fromEntries(['upright', 'wide', 'cover'].map((k) => { let file = inside(f, f[k]); if (k === 'cover' && !(file && fs.existsSync(file))) file = coverOf(f); return [k, file ? { file, isThere: fs.existsSync(file) } : null]; }));

// ── putting a film in ──
export const shapeOf = (F) => { const w = F.w || 1920, h = F.h || 1080; return h > w * 1.05 ? 'upright' : 'wide'; };
// the version with the voice, if it is the newer one
export const finalOf = (dir, F) => { const size = `${F.h || 1080}p${F.fps || 60}.mp4`, at = (f) => fs.statSync(path.join(dir, f), { throwIfNoEntry: false })?.mtimeMs ?? 0; return [`delivery/${F.file}_${size}`, `delivery/${F.file}_VO_${size}`].filter(at).sort((x, y) => at(y) - at(x))[0] ?? null; };
// The colour a film is shown in: the one its cover has most of, where a strong colour counts for more than a grey one.
async function colourIn(sharp, img) {
  const { data } = await sharp(img).resize(72, 72, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true }), bins = new Map();
  for (let i = 0; i < data.length; i += 3) { const k = (data[i] >> 4 << 8) | (data[i + 1] >> 4 << 4) | (data[i + 2] >> 4), b = bins.get(k) ?? [0, 0, 0, 0]; b[0]++; for (let j = 0; j < 3; j++) b[j + 1] += data[i + j]; bins.set(k, b); }
  const all = [...bins.values()].map(([n, ...rgb]) => ({ n, hex: '#' + rgb.map((x) => Math.round(x / n).toString(16).padStart(2, '0')).join('').toUpperCase() })); return all.reduce((a, b) => { const s = (x) => x.n * (.25 + 6 * Math.min(chroma(x.hex), .2)); return s(b) > s(a) ? b : a; }).hex;
}
// one picture of a film: the one at `t`, else the richest of three moments, not a black one
export function frameOf(file, dur, t) { let best = null; for (const at of t !== undefined ? [t] : dur > 0 ? [.3, .5, .7].map((k) => k * dur) : [0]) { const p = frame(file, at); if (p?.length > (best?.length ?? 0)) best = p; } return best; }
const frame = (file, t) => spawnSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', "scale='min(1920,iw)':-2", '-f', 'image2pipe', '-c:v', 'png', '-'], { maxBuffer: 1 << 26 }).stdout;
// Puts the film of this folder in, or brings one that is there up to date: its files, its cover and what it is called. The day, the
// places and the words stay. A film that was taken out by the person comes back only when somebody asks for it by name (`isAsked`).
export async function add(from, { name, alt, isAsked = true } = {}) {
  const dir = where(from).film ?? stop('This is not a film folder.'), F = JSON.parse(readText(path.join(dir, 'film.json'))), final = finalOf(dir, F); if (!final) stop('There is no finished film in delivery/ yet:  tl final');
  const own = `delivery/${F.file}_cover.jpg`, isOwn = fs.existsSync(path.join(dir, own)), up = `delivery/${F.file}_upright.mp4`, at = (f) => fs.statSync(path.join(dir, f), { throwIfNoEntry: false })?.mtimeMs ?? 0, { default: sharp } = await import('sharp');
  const img = isOwn ? path.join(dir, own) : frameOf(path.join(dir, final), F.dur) ?? stop(`${final} has no picture that could be read.`);
  const jpg = await sharp(img).resize(1080, 1920, { fit: 'inside', withoutEnlargement: true }).flatten({ background: '#000' }).jpeg({ quality: 86 }).toBuffer(), colour = await colourIn(sharp, img);
  return change((L) => { const id = filmId(dir, { films: L.films }), gone = L.out.find((f) => f.id === id); if (gone && !isAsked) return { film: gone, isGone: true };
    let f = L.films.find((x) => x.id === id), isNew = !f; if (gone) { L.out = L.out.filter((x) => x !== gone); L.films.push(f = gone); isNew = false; }
    if (!f) L.films.push(f = { id, day: isDay(F.day) ? F.day : null, posts: L.places.map(({ asks, ...p }) => ({ ...p, done: false, fields: asks.map((label) => ({ label, text: '' })) })), check: null });
    const shape = shapeOf(F), isSquare = shape === 'wide' && (F.w || 1920) <= (F.h || 1080) * 1.05;
    Object.assign(f, { name: text(name) || (f.isNamed && f.name) || text(F.title) || path.basename(dir), folder: dir, made: today(), dur: F.dur, wide: shape === 'wide' ? final : undefined, upright: shape === 'upright' ? final : at(up) ? up : undefined, cover: isOwn ? own : undefined, colour: f.isColoured ? f.colour : colour });
    for (const [k, on] of [['isSquare', isSquare], ['isStill', !isOwn && shape === 'wide']]) if (on) f[k] = true; else delete f[k]; if (text(name)) f.isNamed = true; if (text(alt)) f.alt = text(alt); const to = coverOf(f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to + '.part', jpg); patient(() => fs.renameSync(to + '.part', to)); return { film: f, isNew, isOwn, isOld: f.upright === up && at(up) < at(final) }; });
}

// After a tool has made one of its files. What goes wrong here is told, and is no failure of that file.
export const shelve = () => { if (run(process.execPath, [path.join(TOOLS, 'library.mjs'), 'add', '.', '--by-itself'])) console.log('The file is finished, but the library could not take it in.'); };

// ── what the page and the panel show ──
export const ink = (colour) => (contrast(colour, '#FFFFFF') >= contrast(colour, '#111111') ? '#FFFFFF' : '#111111');
export const rev = () => { const t = readText(FILE); return t === null ? '' : crypto.createHash('sha256').update(t).digest('hex').slice(0, 16); };
export function told() {
  const L = load(), N = next(L.films);
  return { places: L.places.map((p) => p.name), next: N?.id ?? null, films: inOrder(L.films).map((f) => { const at = files(f), cover = coverOf(f), s = fs.statSync(cover, { throwIfNoEntry: false });
    return { id: f.id, name: f.name, folder: f.folder ?? '', alt: f.alt ?? '', colour: f.colour, ink: ink(f.colour), day: f.day, dur: f.dur ?? 0, isSquare: !!f.isSquare, isStill: !!f.isStill, check: f.check, posts: f.posts, cover, coverAt: s ? Math.round(s.mtimeMs) : 0, files: Object.fromEntries(Object.entries(at).map(([k, x]) => [k, x ? x.isThere : null])) }; }) };
}

// ── changes that the page and the commands both make ──
export const setDay = (f, day) => { f.day = day === null ? null : isDay(day) ? day : stop(`"${day}" is not a day like 2026-12-28.`); };
export const setDone = (f, name, isDone) => { for (const p of name === null ? f.posts : [placeOf(f, name)]) p.done = isDone; };
// the person has copied these words: they have seen what was new in them
export const setSeen = (f, name, label) => { for (const x of placeOf(f, name).fields) if (same(x.label, label)) delete x.isNew; };
export function setPlace(L, name, { off, ...given }, only) {
  const n = text(name) || stop('Which place?'), was = L.places.find((p) => same(p.name, n)), set = Object.fromEntries(Object.entries(given).filter(([, v]) => v !== undefined));
  const into = (f) => { const p = f.posts.find((x) => same(x.name, n)); if (off) { if (p && !p.done) f.posts = f.posts.filter((x) => x !== p); return; } if (p) { if (!p.done || only) Object.assign(p, place({ ...p, ...set, name: p.name })); }
    else f.posts.push({ ...place({ ...PLACE, ...was, ...set, name: n }), done: false, fields: (set.asks ?? was?.asks ?? PLACE.asks).map((label) => ({ label, text: '' })) }); };
  if (only) return into(only);
  if (off) { L.places = L.places.filter((p) => p !== was); } else if (was) Object.assign(was, place({ ...was, ...set, name: was.name }), set.asks ? { asks: set.asks } : {}); else L.places.push({ ...place({ ...PLACE, ...set, name: n }), asks: set.asks ?? PLACE.asks });
  L.isAsked = true; for (const f of L.films) if (!isOut(f)) into(f);
}
// { "X": { "Post": "...", "First reply": "..." } }: what is not named stays; an empty text takes the field out
export function setWords(f, data) {
  if (!isMap(data) || !Object.keys(data).length) stop('The words come as { "place": { "Post": "..." } }.'); const all = Object.entries(data).map(([name, W]) => [placeOf(f, name), typeof W === 'string' ? { Post: W } : isMap(W) ? W : stop(`"${name}" needs { "Post": "..." }.`)]), changed = [];
  for (const [p, W] of all) for (const [label, t] of Object.entries(W)) { const now = words(t), x = p.fields.find((y) => same(y.label, label)); if (!now) { p.fields = p.fields.filter((y) => y !== x); continue; } if (x?.text === now) continue; if (!changed.includes(p.name)) changed.push(p.name);
    if (x) { if (x.text) x.isNew = true; x.text = now; } else p.fields.push({ label: text(label), text: now }); }
  return changed;
}
export const take = (L, f) => { L.films = L.films.filter((x) => x !== f); L.out = [...L.out.filter((x) => x.id !== f.id), f]; };
