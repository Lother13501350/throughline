// tl brand                        the brand of this project: everything a film starts from, and what waits to be confirmed
// tl brand new "Name"             start one for this project
// tl brand list | show <brand>    all of them | another one
// tl brand use <brand|none>       which one this project uses   (--here: this folder only, --film: this film only)
// tl brand set <place> <words>    the person's word for one place: say, what, who, apart, flow, line, tone, narrator, facts.2, colours.Main.share
// tl brand add <list> <value>     one more: logos, colours, type, facts, materials, films, rules   (--until 2026-12-31, --use, --name, --share ...)
// tl brand read <found.json|->    what Claude found out; it waits to be confirmed and never replaces what the person said
// tl brand confirm <place ...|all>     tl brand drop <place ...>
// tl brand brief                  in a film's folder: docs/00_brand.md, what this film may use and what not; logo and fonts go to assets/brand
// tl brand record                 in a film's folder: its line in the brand   (--idea --colours --handoff; `tl final` does the rest by itself)
// tl brand merge <brand> <into>   tl brand hide <brand>   tl brand unhide <brand>   tl brand undo
// Every command takes --brand <name> for another brand than this project's. Nothing here leaves the computer.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { opts } from './lib/core.mjs';
import { LISTS, listName, load, ids, need, nameOf, folder, fileThere, aside, ended, home, waiting, where, projects, brandOf, create, give, set, confirm, drop, use, useInFilm, hide, merge, undo, stop } from './lib/brand.mjs';
import { brandOfFilm, brief, record, tellBrief, tellRecord } from './lib/brief.mjs';
const argv = process.argv.slice(2), o = opts(argv), [cmd = 'show', ...rest] = o._;
// `use --film fofun` means the same as `use fofun --film`
for (const f of ['film', 'here']) if (typeof o[f] === 'string') { rest.push(o[f]); o[f] = true; }
const HOW = 'tl brand new "Name"  starts one,  tl brand use <brand>  takes one there is';

function show(id, by) {
  const b = load(id), W = waiting(b), out = [], row = (n, v, ask) => out.push(`  ${n.padEnd(20)} ${v}${ask ? '   [to check]' : ''}`), word = (n, k) => { if (b[k].length) row(n, [b[k]].flat().join('  >  '), b.check.includes(k)); };
  const list = (k, f) => b[k].forEach((x, i) => { const [n, ...more] = f(x), lost = x.file && !fileThere(id, x.file); row(`${k}.${i + 1}`, [n, ...more].filter(Boolean).join('   ') + (lost ? '   (the file is gone)' : ''), x.check); });
  const part = (title, fill) => { const n = out.length; out.push('', title); fill(); if (out.length === n + 2) out.push('  -'); };
  out.push(`${b.name}${b.kind ? ` (${b.kind})` : ''}${by ? `   the brand of this ${by}` : ''}${b.into ? `   merged into ${nameOf(b.into)}` : b.hidden ? '   hidden' : ''}`, home(folder(id)));
  part('Logo', () => { list('logos', (x) => [x.use, x.file]); word('say', 'say'); });
  part('Product', () => { word('what', 'what'); word('who', 'who'); word('apart', 'apart'); word('flow', 'flow'); });
  part('Colours and type', () => { list('colours', (x) => [x.hex, `${x.share} %`, x.name]); list('type', (x) => [x.use, x.family, x.weight, x.file]); });
  part('Voice', () => { word('line', 'line'); word('tone', 'tone'); word('narrator', 'narrator'); });
  part('Facts', () => list('facts', (x) => [x.text, x.until && (ended(x) ? `(ended ${x.until}: do not use)` : `(until ${x.until})`), x.source && `from ${x.source}`]));
  part('Materials', () => list('materials', (x) => [x.what, x.file, x.source && `from ${x.source}`]));
  part('Films', () => list('films', (x) => [x.name, x.idea, x.colours?.join(' '), x.handoff, x.length > 0 ? `${Math.round(x.length)} s` : x.length, x.date, x.folder && home(x.folder)]));
  part('Only for this brand', () => list('rules', (x) => [x.text]));
  const off = aside(id, b); if (off.length) out.push('', `In its folder, but taken out or replaced: ${off.join(', ')}\nTo have one count again:  tl brand add logos|materials <file>,  tl brand add type <family> --file <file>`);
  out.push('', W.length ? `To check with the person: ${W.join(' ')}\nUntil then these are guesses.  tl brand confirm <place ...|all>   tl brand set <place> "..."   tl brand drop <place ...>` : 'Nothing waits to be checked.'); console.log(out.join('\n'));
}
const missing = (at) => { const h = brandOf(at); return h?.missing ? `This film asks for the brand "${h.missing}", which is not on this computer.` : h?.hidden ? `The brand of this ${h.by}, ${nameOf(h.id)}, is hidden:  tl brand unhide "${nameOf(h.id)}"` : ''; };
const current = () => { if (typeof o.brand === 'string') return need(o.brand); const at = where(), h = brandOf(at); return h?.id && !h.hidden ? h.id : stop(`${missing(at) || 'This project has no brand yet.'}\n${HOW},  --brand <name>  names another one.`); };
// the folder that gets the brand. A film that lies directly in the home folder has no project around it: null, the film keeps it
const project = (at) => { const dir = o.here ? at.here : at.root; return ![os.homedir(), path.parse(dir).root].some((d) => { try { return path.relative(fs.realpathSync.native(d), dir) === ''; } catch { return false; } }) ? dir : at.film ? null : stop('Run this inside the project.'); };
const want = (n, how) => { if (rest.length < n) stop(how); };
const told = (id, r) => { if (r.kept.length) console.log('Stays as the person had it:\n' + r.kept.map((s) => '  ' + s).join('\n')); if (r.out.length) console.log('Left out, a brand has no place for it: ' + r.out.join(', ')); const W = waiting(load(id)); console.log(W.length ? `${nameOf(id)}: ${W.length} to check with the person: ${W.join(' ')}` : `${nameOf(id)}: nothing waits to be checked.`); };

const DO = {
  show() { if (rest[0] || typeof o.brand === 'string') return show(need(rest.join(' ') || o.brand)); const at = where(), h = brandOf(at); if (h?.id && !h.hidden) return show(h.id, h.by);
    const all = ids().filter((id) => { try { return !load(id).hidden; } catch { return true; } }).map(nameOf); console.log(`${missing(at) || 'This project has no brand yet.'}${all.length ? `\nBrands: ${all.join(', ')}` : ''}\n${HOW}`); },
  list() { const all = ids(), P = Object.entries(projects()); if (!all.length) return console.log(`No brands yet. ${HOW}`);
    for (const id of all) { let b; try { b = load(id); } catch (e) { console.log(`${id}   ${e.message}`); continue; } const W = waiting(b).length; console.log(`${b.name.padEnd(20)} ${home(folder(id))}${b.into ? `   merged into ${nameOf(b.into)}` : b.hidden ? '   hidden' : W ? `   ${W} to check` : ''}`); for (const [dir, to] of P) if (to === id) console.log(`${' '.repeat(21)}used by ${home(dir)}${fs.existsSync(dir) ? '' : '   (not there any more)'}`); } },
  new() { want(1, 'tl brand new "Name"'); const at = where(), dir = project(at), had = brandOf(dir ? { ...at, film: undefined } : at), id = create(rest.join(' '), had?.id && !had.hidden ? undefined : dir); if (!dir && !(had?.id && !had.hidden)) useInFilm(id, at.film); console.log(`Made ${home(folder(id))}\n${had?.id && !had.hidden ? `This project still uses ${nameOf(had.id)}; to change that:  tl brand use "${nameOf(id)}"` : `${dir ? home(dir) : 'This film'} uses it from now on.`}\nLogos, fonts and pictures can be dropped into its folders: logo, fonts, materials.`); for (const d of ['logo', 'fonts', 'materials']) fs.mkdirSync(path.join(folder(id), d), { recursive: true }); },
  use() { want(1, 'tl brand use <brand|none>'); const name = rest.join(' '), id = /^none$/i.test(name) ? null : need(name), at = where(); if (id && load(id).hidden) stop(load(id).into ? `${nameOf(id)} was merged into ${nameOf(load(id).into)}.` : `${nameOf(id)} is hidden:  tl brand unhide "${nameOf(id)}"`);
    const dir = o.film ? null : project(at);
    if (!dir) { if (!at.film) stop('This is not a film folder.'); useInFilm(id, at.film); return console.log(id ? `This film uses ${nameOf(id)}.` : 'This film uses the brand of its project.'); }
    use(id, dir); const own = at.film && brandOf(at)?.by === 'film'; console.log(`${home(dir)} uses ${id ? nameOf(id) : 'no brand'}.${own ? ' This film keeps the brand of its own:  tl brand use none --film  gives that up.' : ''}`); },
  set() { want(2, 'tl brand set <place> <words>'); const id = current(); set(id, rest[0], rest.slice(1), process.cwd()); const W = waiting(load(id)); console.log(`${nameOf(id)}: ${rest[0]} is set.${W.length ? ` To check with the person: ${W.join(' ')}` : ''}`); },
  add() { const k = listName(rest[0]); if (!(k in LISTS) || rest.length < 2) stop(`tl brand add <${Object.keys(LISTS).join('|')}> <value>`); const id = current(), { _, brand, ...more } = o; told(id, give(id, { [k]: [{ ...more, [LISTS[k][0]]: rest.slice(1).join(' ') }] }, process.cwd(), true)); },
  read() { want(1, 'tl brand read <found.json|->'); const id = current(), f = rest[0]; let t, d; try { t = fs.readFileSync(f === '-' ? 0 : f, 'utf8'); } catch { stop(`There is no file ${f}`); } try { d = JSON.parse(t.replace(/^\uFEFF/, '')); } catch (e) { stop(`${f} is not valid JSON: ${e.message}`); } told(id, give(id, d, f === '-' ? process.cwd() : path.dirname(path.resolve(f)), false)); },
  confirm() { want(1, 'tl brand confirm <place ...|all>'); const id = current(), n = confirm(id, rest), W = waiting(load(id)).length; console.log(`${nameOf(id)}: ${n} confirmed${W ? `, ${W} still to check` : ', nothing waits to be checked'}.`); },
  drop() { want(1, 'tl brand drop <place ...>'); const id = current(); drop(id, rest); console.log(`${nameOf(id)}: taken out. To have it back:  tl brand undo`); },
  brief() { const { film } = where(); if (!film) stop('Run this in a film folder.'); const id = current(); tellBrief(id, brief(id, film)); },
  record() { const { film } = where(); if (!film) stop('Run this in a film folder.'); const id = typeof o.brand === 'string' ? current() : brandOfFilm(film) ?? current(), more = Object.fromEntries(['idea', 'colours', 'handoff'].filter((k) => typeof o[k] === 'string').map((k) => [k, o[k].trim()])); tellRecord(record(film, JSON.parse(fs.readFileSync(path.join(film, 'film.json'), 'utf8').replace(/^\uFEFF/, '')), more, id)); },
  merge() { want(2, 'tl brand merge <brand> <into>'); const [a, b] = rest.map(need); for (const x of [a, b]) if (load(x).hidden) stop(`${nameOf(x)} is ${load(x).into ? 'merged into another brand already' : 'hidden'}.`); merge(a, b); console.log(`${nameOf(a)} is now part of ${nameOf(b)}, and so are its projects. To have both back:  tl brand undo`); },
  hide() { want(1, 'tl brand hide <brand>'); const id = need(rest.join(' ')); hide(id, true); console.log(`${nameOf(id)} is hidden and not used; its folder stays.  tl brand unhide "${nameOf(id)}"`); },
  unhide() { want(1, 'tl brand unhide <brand>'); const id = need(rest.join(' ')); hide(id, false); console.log(`${nameOf(id)} is back.`); },
  undo() { const at = where(), h = typeof o.brand === 'string' ? { id: need(o.brand) } : brandOf(at); console.log(`Taken back: ${undo(h?.id, typeof o.brand === 'string' ? [] : [at.here, at.root])}`); },
};
try { if (!Object.hasOwn(DO, cmd)) stop(`tl brand ${cmd}? There are: ${Object.keys(DO).join(', ')}`); DO[cmd](); } catch (e) { console.error(e.plain ? e.message : e.stack); process.exitCode = e.plain ? 2 : 1; }
