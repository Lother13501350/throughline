// tl library                         every finished film: its day, what is posted, what waits   (tl final puts a film in by itself)
// tl library add [folder]            puts this film in, or brings its files up to date   (--name "...", --alt "what the cover says")
// tl library day 2026-12-28          the day it goes out; "none": no day yet
// tl library places                  where they post   (tl library place "IG Reels" 22:00: one more, for every film that is not out yet.
//                                    --after 1: a day later, --picture wide|upright, --asks "Title, Description"; off: no longer; --film: for one film only)
// tl library people America/New_York where the people are that the films should reach; "none"
// tl library posts <posts.json|->    the words: { "X": { "Post": "...", "First reply": "..." } }; what is not named stays
// tl library check "..."             what to look at before it goes out   (--link https://...); "none"
// tl library posted "X"              it is out there; "all"   (--not: it is not)
// tl library colour "#2F5FEB"        the colour it is shown in; "auto"
// tl library drop                    takes the film out of the library. Its files stay where they are;  tl library add  brings it back
// tl library open                    the library as a page, in this computer's browser
// All but `places`, `place` and `people` are about the film whose folder this is, or  --film "Name".  Nothing here is posted anywhere, and nothing leaves the computer.
// The panel asks in the same words:  tl library -  reads { "_": ["posted", "X"], "film": id } from its input and answers with everything as it is then.
import fs from 'node:fs'; import { opts } from './lib/core.mjs'; import { hex, home, today } from './lib/brand.mjs'; import { stop, text } from './lib/files.mjs';
import { add, change, clock, files, free, inOrder, isZone, left, load, need, next, plus, said, setDay, setDone, setPlace, setWords, take, there, told } from './lib/library.mjs';
const argv = process.argv.slice(2), isPanel = argv[0] === '-', o = isPanel ? JSON.parse(fs.readFileSync(0, 'utf8')) : opts(argv), [cmd = 'show', ...rest] = o._, say = isPanel ? () => {} : console.log;
const want = (n, how) => { if (rest.length < n) stop(how); }, given = (k) => (typeof o[k] === 'string' ? o[k] : undefined), one = (L) => need(L, o.film), isNone = (s) => /^(none|off|-)$/i.test(text(s));

// 22:00   IG Reels, X   (Mon 09:00 in New York)
function goes(f, people) {
  const by = new Map(); for (const p of f.posts) { const k = `${p.after} ${p.time}`; by.set(k, [...(by.get(k) ?? []), p]); }
  return [...by].map(([k, P]) => { const [after, time] = k.split(' '), day = f.day && plus(f.day, +after); return `${day ? `${said(day)}, ` : ''}${time}${!day && +after ? ` the day after` : ''}   ${P.map((p) => p.name + (p.done ? ' (posted)' : p.fields.some((x) => x.text) ? '' : ' (no words yet)')).join(', ')}${day && people.length ? `   = ${people.map((z) => there(day, time, z)).join(', ')}` : ''}`; });
}
function tellFilm(f, L) {
  const at = files(f); say(`${f.name}   ${f.day ? said(f.day) : 'no day yet'}${f.posts.length ? `   ${f.posts.length - left(f)} of ${f.posts.length} posted` : ''}`);
  for (const line of goes(f, L.people)) say('  ' + line); if (f.check) say(`  Look first: ${f.check.text}${f.check.link ? `   ${f.check.link}` : ''}`);
  const gone = Object.entries(at).filter(([, x]) => x && !x.isThere).map(([k, x]) => `${k}: ${home(x.file)}`); if (gone.length) say(`  Not there any more: ${gone.join(', ')}`);
}
const PLACES = 'Nobody has said yet where they post. Ask once: which places, at what time, and where are the people they want to reach?  tl library place "IG Reels" 22:00,  tl library people America/New_York.  They post nowhere:  tl library place none';
function show() {
  const L = load(), N = next(L.films); if (!L.films.length) say('The library is empty. A finished film goes in by itself:  tl final.  One that is finished already:  tl library add <its folder>');
  for (const f of inOrder(L.films)) { if (f === N) say('Next:'); tellFilm(f, L); } if (L.films.length) say(`\nFree days: ${free(L.films, 5).map(said).join(' / ')}`); if (!L.places.length) say(L.isAsked ? '\nThey post nowhere.' : '\n' + PLACES);
}
const DO = {
  show, list: show,
  async add() { const r = await add(rest[0] ?? process.cwd(), { name: given('name'), alt: given('alt'), isAsked: !o['by-itself'] }), L = load(); if (r.isGone) return say(`${r.film.name} was taken out of the library. To bring it back:  tl library add`); const f = L.films.find((x) => x.id === r.film.id); say(`${r.isNew ? 'In the library' : 'Up to date'}: ${f.name}`); tellFilm(f, L);
    if (!r.isOwn) say('Its cover is a still of the film. To design one:  src/cover.html,  then  tl cover'); if (!f.upright) say('There is no upright film yet:  tl upright'); else if (r.isOld) say('The film is newer than its upright one:  tl upright'); if (!L.places.length && !L.isAsked) say(PLACES); },
  day() { want(1, 'tl library day <2026-12-28|none>'); const d = isNone(rest[0]) ? null : rest[0]; change((L) => setDay(one(L), d)); const L = load(), f = one(L); tellFilm(f, L); if (d && d < today()) say('That day is over.'); const other = L.films.find((x) => x !== f && x.day && x.day === f.day); if (other) say(`${other.name} goes out on that day as well.`); },
  places() { const L = load(); if (!L.places.length) return say(L.isAsked ? 'They post nowhere.' : PLACES); for (const p of L.places) say(`${p.time}${p.after ? `, ${p.after === 1 ? 'the day after' : `${p.after} days after`}` : ''}   ${p.name}   ${p.picture} film   ${p.asks.join(', ')}`); say(L.people.length ? `The people: ${L.people.join(', ')}` : 'Where the people are is not known:  tl library people America/New_York'); },
  place() { want(1, 'tl library place "IG Reels" 22:00'); if (rest.length === 1 && isNone(rest[0])) { change((L) => { L.places = []; L.isAsked = true; }); return say('They post nowhere. The library keeps their films all the same.'); }
    // the name may come without quotes: what stands last is the time, or "off"
    const last = rest.length > 1 ? rest.pop() : '', off = isNone(last), time = !last || off ? undefined : clock(last) ?? stop(`"${last}" is not a time like 22:00.`), name = rest.join(' '), picture = given('picture'); if (picture && !['wide', 'upright'].includes(picture)) stop('--picture wide  or  --picture upright');
    if (o.after !== undefined && !/^\d{1,2}$/.test(o.after)) stop('--after 1  means the day after'); change((L) => setPlace(L, name, { off, time, after: o.after === undefined ? undefined : Number(o.after), picture, asks: given('asks')?.split(',').map(text).filter(Boolean) }, o.film ? one(L) : undefined)); if (o.film) tellFilm(one(load()), load()); else DO.places(); },
  people() { want(1, 'tl library people America/New_York'); const Z = isNone(rest[0]) ? [] : rest.flatMap((z) => z.split(/[\s,]+/)).filter(Boolean); for (const z of Z) if (!isZone(z)) stop(`"${z}" is not a time zone like America/New_York.`); change((L) => { L.people = Z; }); DO.places(); },
  posts() { want(1, 'tl library posts <posts.json|->'); let data; try { data = JSON.parse(fs.readFileSync(rest[0] === '-' ? 0 : rest[0], 'utf8').replace(/^\uFEFF/, '')); } catch (e) { stop(`${rest[0]} cannot be read: ${e.message}`); } const c = change((L) => setWords(one(L), data)); say(c.length ? `Written: ${c.join(', ')}` : 'These words were there already.'); },
  check() { want(1, 'tl library check "..." --link https://...'); const link = given('link'); if (link && !/^https?:\/\//i.test(link)) stop('--link takes an address that begins with https://'); change((L) => { one(L).check = isNone(rest[0]) ? null : { text: text(rest.join(' ')), ...(link ? { link } : {}) }; }); say(isNone(rest[0]) ? 'Nothing to look at first.' : 'It stands above the posts until they are out.'); },
  posted() { want(1, 'tl library posted <place|all>'); const name = rest.join(' '); change((L) => setDone(one(L), /^all$/i.test(name) ? null : name, !o.not)); const L = load(); tellFilm(one(L), L); },
  colour() { want(1, 'tl library colour "#2F5FEB"'); if (/^auto$/i.test(rest[0])) { change((L) => { delete one(L).isColoured; }); return say('The colour is taken from the cover at the next  tl library add'); } const c = hex(rest[0]) ?? stop(`"${rest[0]}" is not a colour like #2F5FEB.`); change((L) => Object.assign(one(L), { colour: c, isColoured: true })); say(`It is shown in ${c}.`); },
  drop() { say(`Taken out: ${change((L) => { const f = one(L); take(L, f); return f.name; })}. Its files stay where they are.`); },
  async open() { const { openPage } = await import('./serve_library.mjs'); say(await openPage()); },
};
DO.color = DO.colour; DO.remove = DO.drop;
const answer = (more) => { let now; try { now = told(); } catch (e) { now = { films: [], places: [], next: null, error: e.message }; } console.log(JSON.stringify({ ...now, ...more })); };
try { if (!Object.hasOwn(DO, cmd)) stop(`tl library ${cmd}? There are: ${Object.keys(DO).join(', ')}`); await DO[cmd](); if (isPanel) answer(); }
catch (e) { if (isPanel && e.plain) answer({ error: e.message }); else console.error(e.plain ? e.message : e.stack); process.exitCode = e.plain ? 2 : 1; }
