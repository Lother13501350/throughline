// How a person wants every film of theirs: ~/.throughline/taste.md. The file is theirs. They, Claude and the panel all write in
// it, so each change touches one line and leaves the rest as it was, and whatever stands in it counts, bullet or not.
// Three kinds of line say something that the tools act on as well; every other one is a habit in the person's own words:
//   - Every film is 9:16.                 the picture; without it 16:9
//   - The voice speaks English.           the voice; without it a language they pick for each film
//   - Turned off: No cheap sci-fi look.   a rule of references/taste.md that does not hold for them
import fs from 'node:fs'; import path from 'node:path'; import { HOME, SKILL } from './core.mjs'; import { fold, locked, readText, same, stop, store, text } from './files.mjs';

export const FILE = path.join(HOME, 'taste.md'), WIDE = '16:9';
// the rules of the built-in style that a person can turn off; in references/taste.md their lines end in <!-- the key -->
export const STYLE = { black: 'Pure black for dark scenes', sans: 'Sans-serif for Chinese type', scifi: 'No cheap sci-fi look', prices: 'No prices, no tutorials', interface: 'Rebuild the real interface' };

const styleOf = (s) => Object.keys(STYLE).find((k) => k === fold(s) || same(STYLE[k], s));
const WORD = String.raw`(?:\p{Lu}|\p{Lo}|\()[\p{L}\p{M}\p{N}()'’-]*`, LANGUAGE = new RegExp(`^${WORD}(?: ${WORD}){0,3}$`, 'u');
const ratio = (s) => { const m = /^(\d{1,2}(?:\.\d+)?)\s*[:x×/]\s*(\d{1,2}(?:\.\d+)?)$/i.exec(text(s)), [a, b] = m ? [Number(m[1]), Number(m[2])] : []; return a > 0 && b > 0 && a / b <= 3 && b / a <= 3 ? `${a}:${b}` : null; };
// the setting that a line is, if it is one
export function setting(line) {
  const t = text(line).replace(/[.。]$/, ''), of = (re) => re.exec(t)?.[1], shape = ratio(of(/^every film is (.+)$/i) ?? ''), voice = of(/^the voice speaks (.+)$/i), off = styleOf(of(/^turned off: (.+)$/i) ?? '');
  return shape ? { kind: 'picture', value: shape } : voice && LANGUAGE.test(voice) ? { kind: 'voice', value: voice } : off ? { kind: 'off', value: off } : null;
}
const LINE = { picture: (v) => `Every film is ${v}.`, voice: (v) => `The voice speaks ${v}.`, off: (v) => `Turned off: ${STYLE[v]}.` };
// a film's size: its short side is 1080
export function size(picture) { const r = ratio(picture) ?? stop(`"${picture}" is not a picture like 16:9, 9:16 or 1:1.`), [a, b] = r.split(':').map(Number), long = Math.round((1080 * Math.max(a, b)) / Math.min(a, b) / 2) * 2; return a >= b ? { w: long, h: 1080 } : { w: 1080, h: long }; }

const BULLET = /^( {0,1})([-*+•]|\d{1,3}[.)])(\s+)(?=\S)/, RULE = /^\s*([-*_=])(\s*\1){2,}\s*$/;
// The file in pieces: { from, to, text }, the lines a habit stands on. Headings, comments and rules are none.
function pieces(lines) {
  const out = []; let last = null, note = false;
  for (const [i, line] of lines.entries()) {
    if (note || /^\s*<!--/.test(line)) { note = !line.includes('-->'); last = null; continue; }
    // a line of = or - under a sentence makes that sentence a heading
    if (/^#{1,6}(\s|$)/.test(line) || RULE.test(line)) { if (last && !last.isBullet && last.to === i - 1 && /^\s*[-=]/.test(line)) out.pop(); last = null; continue; }
    if (!line.trim()) { if (last && !last.isBullet) last = null; else if (last) last.isOver = true; continue; }
    const m = BULLET.exec(line), isDeep = /^(\s{2,}|\t)/.test(line);
    if (m) out.push(last = { from: i, to: i, isBullet: true, text: line.slice(m[0].length) });
    // the rest of a sentence, or of a list inside a habit; after an empty line only what is indented still belongs to it
    else if (last && (!last.isOver || isDeep)) { last.to = i; last.isOver = false; last.text += ' ' + line.trim(); }
    else out.push(last = { from: i, to: i, isBullet: false, text: line.replace(/^\s*[-*+•]\s+/, '') });
  }
  return out.map((p) => ({ ...p, text: text(p.text).replace(/\*\*(.+?)\*\*/g, '$1') })).filter((p) => p.text);
}
const load = () => { let t; try { t = readText(FILE); } catch (e) { stop(`${FILE} cannot be read: ${e.message}`); } const eol = /\r\n/.test(t ?? '') ? '\r\n' : '\n'; return { eol, lines: (t ?? '').split(/\r?\n/) }; };
function sort(lines) { const all = pieces(lines), habits = [], set = { picture: [], voice: [], off: [] }; for (const p of all) { const s = setting(p.text); if (s) set[s.kind].push({ ...p, value: s.value }); else habits.push(p); } return { all, habits, set }; }
const told = ({ habits, set }) => ({ habits: habits.map((p) => p.text), picture: set.picture[0]?.value ?? WIDE, voice: set.voice[0]?.value ?? '', off: Object.keys(STYLE).filter((k) => set.off.some((p) => p.value === k)) });
export const read = () => told(sort(load().lines));

// one change to the file, as it is at that moment
function change(fn) {
  return locked(path.join(HOME, '.habits-lock'), 'The habits', () => { const { eol, lines } = load(), out = fn(lines, sort(lines)); while (lines.length && !lines.at(-1).trim()) lines.pop();
    // a file that is kept somewhere else and linked from here stays where it is
    let to = FILE; try { to = fs.realpathSync(FILE); } catch { /* there is none yet */ } store(to, lines.length ? lines.join(eol) + eol : ''); return out; });
}
const cut = (lines, p) => { lines.splice(p.from, p.to - p.from + 1); if (p.from > 0 && !lines[p.from - 1].trim() && !(lines[p.from] ?? '').trim()) lines.splice(p.from, 1); };
const words = (s) => { const t = text(s).replace(/^[-*+•](\s+|$)/, ''); return t && pieces([`- ${t}`]).length ? t : stop('It needs a few words.'); };
// A new line goes before `at`, or behind the last one. Beside a paragraph it needs an empty line to be one of its own.
function put(lines, line, at, last) {
  if (!lines.some((l) => l.trim())) return lines.splice(0, lines.length, '# My habits', '', `- ${line}`);
  if (at) return lines.splice(at.from, 0, `- ${line}`, ...(at.isBullet ? [] : ['']));
  while (!last && lines.length && !lines.at(-1).trim()) lines.pop();
  return last ? lines.splice(last.to + 1, 0, ...(last.isBullet ? [] : ['']), `- ${line}`) : lines.push('', `- ${line}`);
}
// A place is a number. `was` is what stood there when it was read: the file may have changed since, and only that line is meant.
function spot(habits, n, was) {
  const i = Number(n) - 1; if (was === undefined) return habits[i] ?? stop(habits.length ? `There is no habit ${n}. There are ${habits.length}.` : 'There are no habits yet:  tl habits add "..."');
  return habits[i]?.text === was ? habits[i] : habits.find((p) => p.text === was) ?? stop('That line has been changed since. Look again.', { stale: true });
}

// The one line of a setting. Without a value it holds no longer, and neither does a second line that says the same.
function settle(kind, value, isOff = false) {
  return change((lines, { all, set: S }) => { const mine = S[kind].filter((p) => kind !== 'off' || p.value === value), [first, ...more] = mine; for (const p of (isOff ? mine : more).toReversed()) cut(lines, p); if (isOff || first?.value === value) return;
    if (first) lines.splice(first.from, first.to - first.from + 1, `- ${LINE[kind](value)}`); else put(lines, LINE[kind](value), undefined, all.at(-1)); });
}
export const picture = (s) => { const r = ratio(s) ?? stop(`"${s}" is not a picture like 16:9, 9:16 or 1:1.`); settle('picture', r, r === WIDE); return r; };
export const voice = (s) => { const v = text(s).replace(/(^|\s)\p{Ll}/gu, (c) => c.toUpperCase()), isAny = !v || /^(any|none|-)$/i.test(v); if (!isAny && !LANGUAGE.test(v)) stop(`"${s}" is not the name of a language.`); settle('voice', v, isAny); return isAny ? '' : v; };
export const turn = (s, isOn) => { const k = styleOf(s) ?? stop(`There is no "${s}" in the built-in style. There are: ${Object.keys(STYLE).join(', ')}`); settle('off', k, isOn); return k; };
const act = ({ kind, value }) => { if (kind === 'off') turn(value, false); else (kind === 'picture' ? picture : voice)(value); return { setting: kind }; };

export function add(s, n) {
  const t = words(s), one = setting(t); if (one) return act(one);
  return change((lines, { all, habits }) => { const had = habits.findIndex((p) => same(p.text, t)); if (had >= 0) stop(`That is there already, as habit ${had + 1}.`); const k = Math.min(Math.max(1, Math.round(Number(n)) || 1), habits.length + 1); put(lines, t, habits[k - 1] ?? (habits.length ? undefined : all[0]), habits.at(-1)); return { n: k }; });
}
export const drop = (n, was) => change((lines, { habits }) => { const p = spot(habits, n, was); cut(lines, p); return { n: habits.indexOf(p) + 1, text: p.text }; });
export function set(n, s, was) {
  const t = words(s), one = setting(t); if (one) { drop(n, was); return act(one); }
  return change((lines, { habits }) => { const p = spot(habits, n, was); lines.splice(p.from, p.to - p.from + 1, (BULLET.exec(lines[p.from])?.[0] ?? '- ') + t); return { n: habits.indexOf(p) + 1 }; });
}

// the skill's own preferences as they hold for this person: without the lines they turned off, and with their picture
export function builtIn({ off, picture: shape }) {
  const { w, h } = size(shape), page = fs.readFileSync(path.join(SKILL, 'references/taste.md'), 'utf8').replace(/^[^]*?(?=^## )/m, '').split(/\r?\n/), key = (l) => /\s*<!-- (\w+) -->\s*$/.exec(l);
  return page.filter((l) => !off.includes(key(l)?.[1])).map((l) => (key(l)?.[1] === 'picture' && shape !== WIDE ? `- ${w}x${h}, 60 fps, ${shape}: they asked for it for every film. Composed for this shape from the first sketch, never cropped from another.` : l.replace(key(l)?.[0] ?? '', ''))).join('\n').trim();
}
