// tl habits                      how this person wants every film: their habits, the picture, the voice, and the built-in style as it holds for them
// tl habits add "..."            one more, in their own words   (--at 3: as the third one)
// tl habits set <n> "..."        tl habits drop <n>
// tl habits picture 9:16         the shape of every film: 16:9, 9:16, 1:1, 4:5
// tl habits voice English        the language of every voice; "any": they pick one for each film
// tl habits off <rule>           a rule of the built-in style that does not hold for them: black, sans, scifi, prices, interface   (on <rule>: it holds again)
// It all stands in ~/.throughline/taste.md, which they may write in as they like. What holds for one brand only:  tl brand add rules "..."
// The panel asks in the same words:  tl habits -  reads { "_": ["drop", "2"], "was": "what stood there" } from its input and answers with everything as it is then.
import fs from 'node:fs'; import { opts } from './lib/core.mjs'; import { stop } from './lib/files.mjs'; import { home } from './lib/brand.mjs';
import { FILE, STYLE, WIDE, add, builtIn, drop, picture, read, set, size, turn, voice } from './lib/habits.mjs';
const argv = process.argv.slice(2), isPanel = argv[0] === '-', o = isPanel ? JSON.parse(fs.readFileSync(0, 'utf8')) : opts(argv), [cmd = 'show', ...rest] = o._, say = isPanel ? () => {} : console.log, quoted = (s) => `"${s.replace(/["$`\\]/g, '\\$&')}"`;
const want = (n, how) => { if (rest.length < n) stop(how); };

function show() {
  const h = read(), { w, h: high } = size(h.picture), out = ['How this person wants their films. What they ask for in this film comes first, then the rules of its brand, then their habits, then the built-in style.', '', 'Their habits'];
  h.habits.forEach((t, i) => out.push(`  ${String(i + 1).padStart(2)}  ${t}`)); if (!h.habits.length) out.push('  none yet. When they say what they like or dislike in general:  tl habits add "..."');
  out.push('', 'Every time', `  Picture   ${h.picture}, ${w} x ${high}`, `  Voice     ${h.voice || 'a language they pick. Until they have, the one they write to you in: say which with the storyboard'}`);
  if (h.off.length) out.push('', 'Turned off by them. These are no rules for their films, also where another page of this skill states them:', ...h.off.map((k) => `  ${STYLE[k]}`));
  out.push('', 'The built-in style, as it holds for them', '', builtIn(h), '', `Theirs stand in ${home(FILE)}`); say(out.join('\n'));
}
const DO = {
  show,
  add() { want(1, 'tl habits add "..."'); const r = add(rest.join(' '), o.at); say(r.setting ? `Kept for every film from now on:  tl habits` : `Kept as habit ${r.n}, for every film from now on.`); },
  set() { want(2, 'tl habits set <n> "..."'); set(rest[0], rest.slice(1).join(' '), o.was); say('Changed.'); },
  drop() { want(1, 'tl habits drop <n>'); const r = drop(rest[0], o.was); say(`Taken out: ${r.text}\nTo have it back:  tl habits add ${quoted(r.text)} --at ${r.n}`); return { took: r }; },
  picture() { want(1, 'tl habits picture <16:9|9:16|1:1>'); const r = picture(rest[0]), { w, h } = size(r); say(`Every new film is ${r}, ${w} x ${h}.${r === WIDE ? '' : ' One that is under way keeps its shape.'}`); },
  voice() { want(1, 'tl habits voice <language|any>'); const v = voice(rest.join(' ')); say(v ? `The voice of every film speaks ${v}.` : 'They pick the language of the voice for each film.'); },
  off() { want(1, `tl habits off <${Object.keys(STYLE).join('|')}>`); say(`Turned off for their films: ${STYLE[turn(rest.join(' '), false)]}`); },
  on() { want(1, `tl habits on <${Object.keys(STYLE).join('|')}>`); say(`Holds for their films again: ${STYLE[turn(rest.join(' '), true)]}`); },
};
const answer = (more) => { let now; try { now = read(); } catch (e) { now = { habits: [], picture: WIDE, voice: '', off: [], error: e.message }; } console.log(JSON.stringify({ ...now, ...more })); };
try { if (!Object.hasOwn(DO, cmd)) stop(`tl habits ${cmd}? There are: ${Object.keys(DO).join(', ')}`); const more = DO[cmd](); if (isPanel) answer(more); }
catch (e) { if (isPanel && e.plain) answer({ error: e.message, stale: e.stale }); else console.error(e.plain ? e.message : e.stack); process.exitCode = e.plain ? 2 : 1; }
