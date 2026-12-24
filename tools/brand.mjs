// tl brand                        the brand of this project: everything a film starts from, and what waits to be confirmed
// tl brand new "Name"             start one for this project   (--from <folder|address>: with what can be read there)
// tl brand find [folder|address]  what a project's files or a website say about its brand: logo, colours, typefaces, words. Only looks
//                                 A folder that only holds projects is not read: they are listed, to name one   (--whole: read it as one all the same)
// tl brand list | show <brand>    all of them | another one
// tl brand use <brand|none>       which one this project uses   (--here: this folder only, --film: this film only, --for <folder>: another project)
// tl brand set <place> <words>    the person's word for one place: say, what, who, apart, flow, line, tone, narrator, facts.2, colours.Main.share
// tl brand add <list> <value>     one more: logos, colours, type, facts, materials, films, rules   (--until 2026-12-31, --use, --name, --share ...)
// tl brand read <found.json|-|folder|address>   what was found out; it waits to be confirmed and never replaces what the person said
// tl brand confirm <place ...|all>     tl brand drop <place ...>
// tl brand brief                  in a film's folder: docs/00_brand.md, what this film may use and what not; logo and fonts go to assets/brand
// tl brand record                 in a film's folder: its line in the brand   (--idea --colours --handoff; `tl final` does the rest by itself)
// tl brand merge <brand> <into>   tl brand hide <brand>   tl brand unhide <brand>   tl brand undo
// Every command takes --brand <name> for another brand than this project's. Nothing here leaves the computer; to read a website, its address is opened as a visitor would.
// The panel asks in the same words:  tl brand -  reads { "_": ["set", "say", "..."], "brand": id, "rev": ..., "json": true } from its input, so that
// whatever a person types is a value and never an option.  --json, as the last word, answers with all brands and projects,  --rev  refuses a brand that has changed
// since,  use --for <folder>  names another project,  undo --step <key>  takes back that step only.  Its brands are ids, and  use -  is no brand
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { opts } from './lib/core.mjs';
import { WORDS, hexes, rev, expect, lastStep, LISTS, listName, load, ids, need as called, nameOf, folder, fileThere, aside, ended, home, waiting, where, projects, brandOf, create, give, set, confirm, drop, use, useInFilm, hide, merge, undo, stop } from './lib/brand.mjs';
import { brandOfFilm, brief, record, tellBrief, tellRecord } from './lib/brief.mjs'; import { inside, isAddress, look, said, seen } from './lib/find.mjs';
const argv = process.argv.slice(2), o = argv[0] === '-' ? JSON.parse(fs.readFileSync(0, 'utf8')) : opts(argv), [cmd = o.json ? 'list' : 'show', ...rest] = o._, panel = argv[0] === '-';
// a person says a brand's name; the panel says its id, which another brand may have for a name
const need = (name) => (panel && ids().includes(name) ? name : called(name));
// `use --film fofun` means the same as `use fofun --film`
for (const f of ['film', 'here', 'whole']) if (typeof o[f] === 'string') { rest.push(o[f]); o[f] = true; }
const HOW = 'tl brand new "Name"  starts one  (--from . reads it from the files here),  tl brand use <brand>  takes one there is';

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
// a reading may have been open for days: a file that is gone since does not hold up the rest
const there = (d) => { if (!d || typeof d !== 'object') return d; const has = (x) => typeof x?.file !== 'string' || fs.existsSync(x.file); return { ...d, ...(Array.isArray(d.logos) ? { logos: d.logos.filter(has) } : {}), ...(Array.isArray(d.type) ? { type: d.type.map((x) => (has(x) ? x : { ...x, file: undefined })) } : {}) }; };
const mine = (at) => { try { return project(at); } catch { return null; } }; // the home folder is no project
const want = (n, how) => { if (rest.length < n) stop(how); };
const told = (id, r) => { if (r.kept.length) console.log('Stays as the person had it:\n' + r.kept.map((s) => '  ' + s).join('\n')); if (r.out.length) console.log('Left out, a brand has no place for it: ' + r.out.join(', ')); const W = waiting(load(id)); console.log(W.length ? `${nameOf(id)}: ${W.length} to check with the person: ${W.join(' ')}` : `${nameOf(id)}: nothing waits to be checked.`); };
// what a person names: an address, a folder by its path, or by its name if it is this project, one beside it, one that has a brand, or one in a folder that only holds projects
const place = (s, at) => { const t = String(s).trim(), full = path.resolve(t.replace(/^~(?=$|[/\\])/, os.homedir())), isDir = (d) => { try { return fs.statSync(d).isDirectory(); } catch { return false; } }; if (isAddress(t) && !isDir(full)) return t; if (/^[.~]|[/\\]/.test(t)) return full;
  let beside = []; for (const d of [...(inside(at.root) ? [at.root] : []), path.dirname(at.root)]) try { beside.push(...fs.readdirSync(d).map((n) => path.join(d, n))); } catch { /* it cannot be listed */ } return [at.root, ...Object.keys(projects()), ...beside].find((d) => path.basename(d).toLowerCase() === t.toLowerCase() && isDir(d) && d !== os.homedir()); };
const many = (p) => (o.whole || !path.isAbsolute(p) ? null : inside(p)), ago = (n) => (n ? n === 1 ? 'yesterday' : `${n} days ago` : 'today');
const lookAt = (s) => { const at = where(), p = s ? place(s, at) : project(at) ?? at.here, I = p && many(p); if (I) { const P = I.projects, w = Math.min(40, Math.max(...P.slice(0, 12).map((x) => x.name.length))); stop(`${home(I.dir)} is not one product, it holds ${P.length} projects:\n${P.slice(0, 12).map((x) => `  ${x.name.padEnd(w)}   ${ago(x.days)}`).join('\n')}${P.length > 12 ? `\n  and ${P.length - 12} more` : ''}\nName the one it is about instead, for example  ${home(P[0].dir).includes(' ') ? `"${P[0].dir}"` : home(P[0].dir)}\nTo read all of it as one:  --whole`); } return p ? look(p) : stop(`There is no folder "${s}" here. Give its path, or an address like example.com.`); };
const tell = (r) => { const row = (n, v) => console.log(`  ${n.padEnd(20)} ${v}`); console.log(`${r.name}   found in ${r.dir ? home(r.dir) : r.from}\n\n${r.count} colours, brought down to ${r.families.length}`); for (const f of r.families) row(`${f.hex}  ${f.share} %`, `${f.name}${f.all.length > 1 ? `   like it: ${f.all.slice(1, 7).join(' ')}${f.all.length > 7 ? ` and ${f.all.length - 7} more` : ''}` : ''}`); for (const [L, why] of [[r.left, 'only on warnings'], [r.rest, 'unlike any of these']]) if (L.length) row('left out', `${why}: ${L.slice(0, 8).join(' ')}${L.length > 8 ? ` and ${L.length - 8} more` : ''}`);
  console.log('\nLogo'); for (const l of r.logos) row(l.use, home(l.file)); if (!r.logos.length) console.log('  none found'); console.log('\nType'); for (const t of r.type) row(t.use, [t.family, t.weight].filter(Boolean).join('   ')); if (!r.type.length) console.log('  none found'); console.log('\nIn its own words'); for (const [k, v] of Object.entries(r.words)) row(k, v); if (!Object.keys(r.words).length) console.log('  none found'); };

const DO = {
  async find() { const r = await lookAt(rest.join(' ')); tell(r); console.log('\nNothing was saved. To keep it:  tl brand new "Name" --from <the same>,  or  tl brand read <the same>  for the brand this project has.'); },
  show() { if (rest[0] || typeof o.brand === 'string') return show(need(rest.join(' ') || o.brand)); const at = where(), h = brandOf(at); if (h?.id && !h.hidden) return show(h.id, h.by);
    const all = ids().filter((id) => { try { return !load(id).hidden; } catch { return true; } }).map(nameOf); console.log(`${missing(at) || 'This project has no brand yet.'}${all.length ? `\nBrands: ${all.join(', ')}` : ''}\n${HOW}`); },
  list() { const all = ids(), P = Object.entries(projects()); if (!all.length) return console.log(`No brands yet. ${HOW}`);
    for (const id of all) { let b; try { b = load(id); } catch (e) { console.log(`${id}   ${e.message}`); continue; } const W = waiting(b).length; console.log(`${b.name.padEnd(20)} ${home(folder(id))}${b.into ? `   merged into ${nameOf(b.into)}` : b.hidden ? '   hidden' : W ? `   ${W} to check` : ''}`); for (const [dir, to] of P) if (to === id) console.log(`${' '.repeat(21)}used by ${home(dir)}${fs.existsSync(dir) ? '' : '   (not there any more)'}`); } },
  async new() { const r = typeof o.from === 'string' ? await lookAt(o.from) : null; if (r && !rest.length) rest.push(r.name); want(1, 'tl brand new "Name"');
    // read out of one of the projects in this folder, a copy of one or a part of one, it is the brand of that one and not of them all
    if (!panel && r?.dir && typeof o.for !== 'string' && !o.here) { const top = where().root, own = where(r.dir).root, holds = (d) => own.startsWith(d + path.sep), I = holds(top) && inside(top); if (I) o.for = I.projects.find((x) => x.dir === own || holds(x.dir))?.dir ?? own; }
    const at = where(typeof o.for === 'string' ? o.for : undefined), dir = panel && typeof o.for !== 'string' ? mine(at) : project(at), had = brandOf(dir ? { ...at, film: undefined } : at), id = create(rest.join(' '), had?.id && !had.hidden ? undefined : dir, r ? { guess: { ...seen(r), ...said(r) } } : panel ? { sure: there(o.sure), guess: there(o.guess) } : {}); if (!dir && at.film && !(had?.id && !had.hidden)) useInFilm(id, at.film); console.log(`Made ${home(folder(id))}\n${had?.id && !had.hidden ? `This project still uses ${nameOf(had.id)}; to change that:  tl brand use "${nameOf(id)}"${!panel && typeof o.for === 'string' ? ` --for "${dir}"` : ''}` : `${dir ? home(dir) : 'This film'} uses it from now on.`}\nLogos, fonts and pictures can be dropped into its folders: logo, fonts, materials.`); if (r) told(id, { kept: [], out: [] }); for (const d of ['logo', 'fonts', 'materials']) fs.mkdirSync(path.join(folder(id), d), { recursive: true }); },
  use() { want(1, 'tl brand use <brand|none>'); const name = rest.join(' '), id = (panel ? name === '-' : /^none$/i.test(name)) ? null : need(name), at = where(); if (id && load(id).hidden) stop(load(id).into ? `${nameOf(id)} was merged into ${nameOf(load(id).into)}.` : `${nameOf(id)} is hidden:  tl brand unhide "${nameOf(id)}"`);
    if (!panel && typeof o.for === 'string') { if (!fs.existsSync(o.for) && !(o.for in projects())) stop(`There is no folder "${o.for}" here.`); if (fs.existsSync(o.for)) o.for = project(where(o.for)); }
    if (panel && typeof o.for === 'string' && !(o.for in projects()) && o.for !== at.root) stop(`${o.for} is not a project with a brand.`); const dir = typeof o.for === 'string' ? o.for : o.film ? null : project(at);
    if (!dir) { if (!at.film) stop('This is not a film folder.'); useInFilm(id, at.film); return console.log(id ? `This film uses ${nameOf(id)}.` : 'This film uses the brand of its project.'); }
    use(id, dir); const own = at.film && brandOf(at)?.by === 'film'; console.log(`${home(dir)} uses ${id ? nameOf(id) : 'no brand'}.${own ? ' This film keeps the brand of its own:  tl brand use none --film  gives that up.' : ''}`); },
  set() { want(2, 'tl brand set <place> <words>'); const id = current(); set(id, rest[0], rest.slice(1), process.cwd()); const W = waiting(load(id)); console.log(`${nameOf(id)}: ${rest[0]} is set.${W.length ? ` To check with the person: ${W.join(' ')}` : ''}`); },
  add() { const k = listName(rest[0]); if (!(k in LISTS) || rest.length < 2) stop(`tl brand add <${Object.keys(LISTS).join('|')}> <value>`); const id = current(), { _, brand, json, rev, ...more } = o; told(id, give(id, { [k]: [{ ...more, [LISTS[k][0]]: rest.slice(1).join(' ') }] }, process.cwd(), true)); },
  async read() { want(1, 'tl brand read <found.json|-|folder|address>'); const id = current(), f = rest[0]; let t, d; if (f !== '-' && !/\.json$/i.test(f)) { const r = await lookAt(rest.join(' ')); tell(r); console.log(); return told(id, give(id, { ...seen(r), ...said(r) }, '.', false)); } try { t = fs.readFileSync(f === '-' ? 0 : f, 'utf8'); } catch { stop(`There is no file ${f}`); } try { d = JSON.parse(t.replace(/^\uFEFF/, '')); } catch (e) { stop(`${f} is not valid JSON: ${e.message}`); } told(id, give(id, d, f === '-' ? process.cwd() : path.dirname(path.resolve(f)), false)); },
  confirm() { want(1, 'tl brand confirm <place ...|all>'); const id = current(), n = confirm(id, rest), W = waiting(load(id)).length; console.log(`${nameOf(id)}: ${n} confirmed${W ? `, ${W} still to check` : ', nothing waits to be checked'}.`); },
  drop() { want(1, 'tl brand drop <place ...>'); const id = current(); drop(id, rest); console.log(`${nameOf(id)}: taken out. To have it back:  tl brand undo`); },
  brief() { const { film } = where(); if (!film) stop('Run this in a film folder.'); const id = current(); tellBrief(id, brief(id, film)); },
  record() { const { film } = where(); if (!film) stop('Run this in a film folder.'); const id = typeof o.brand === 'string' ? current() : brandOfFilm(film) ?? current(), more = Object.fromEntries(['idea', 'colours', 'handoff'].filter((k) => typeof o[k] === 'string').map((k) => [k, o[k].trim()])); tellRecord(record(film, JSON.parse(fs.readFileSync(path.join(film, 'film.json'), 'utf8').replace(/^\uFEFF/, '')), more, id)); },
  merge() { want(2, 'tl brand merge <brand> <into>'); const [a, b] = rest.map(need); for (const x of [a, b]) if (load(x).hidden) stop(`${nameOf(x)} is ${load(x).into ? 'merged into another brand already' : 'hidden'}.`); merge(a, b); console.log(`${nameOf(a)} is now part of ${nameOf(b)}, and so are its projects. To have both back:  tl brand undo`); },
  hide() { want(1, 'tl brand hide <brand>'); const id = need(rest.join(' ')); hide(id, true); console.log(`${nameOf(id)} is hidden and not used; its folder stays.  tl brand unhide "${nameOf(id)}"`); },
  unhide() { want(1, 'tl brand unhide <brand>'); const id = need(rest.join(' ')); hide(id, false); console.log(`${nameOf(id)} is back.`); },
  undo() { if (typeof o.step === 'string') return console.log(`Taken back: ${undo(undefined, [], o.step)}`); const at = where(), h = typeof o.brand === 'string' ? { id: need(o.brand) } : brandOf(at); console.log(`Taken back: ${undo(h?.id, typeof o.brand === 'string' ? [] : [at.here, at.root])}`); },
};
// everything at once, for the panel: all brands with what waits in them, and which project uses which
function all() {
  const at = where(), P = projects(), uses = (dir) => { try { return brandOf({ here: dir })?.id ?? null; } catch { return P[dir] ?? null; } }, row = (dir) => ({ dir, name: path.basename(dir) || dir, brand: uses(dir), there: fs.existsSync(dir) }); const here = mine(at);
  const one = (id) => { let b; try { b = load(id); } catch (e) { return { id, name: id, folder: folder(id), error: e.message }; } const lost = (x) => (x.file && !fileThere(id, x.file) ? { ...x, lost: true } : x);
    // a brand.json written by hand may hold anything: the panel gets texts, and a line without its main word keeps its number
    const plain = (k, x) => ({ ...Object.fromEntries(Object.entries(x).map(([n, v]) => [n, n === 'near' ? hexes(v) : ['check', 'share', 'weight', 'length'].includes(n) && typeof v !== 'object' ? v : ['string', 'number'].includes(typeof v) ? String(v) : undefined])), [LISTS[k][0]]: ['string', 'number'].includes(typeof x[LISTS[k][0]]) && String(x[LISTS[k][0]]).trim() || '?' });
    return { id, folder: folder(id), rev: rev(id), hidden: !!b.hidden, into: b.into && nameOf(b.into), waits: waiting(b), ...Object.fromEntries([...WORDS, 'flow'].map((k) => [k, b[k]])), ...Object.fromEntries(Object.keys(LISTS).map((k) => [k, b[k].map((x) => plain(k, x)).map((x) => (k === 'facts' && ended(x) ? { ...x, over: true } : lost(x)))])) }; };
  return { here: here && row(here), brands: ids().map(one), projects: Object.keys(P).filter((d) => d !== here).map(row) };
}
const say = console.log, answer = (more) => { let now; try { now = all(); } catch (e) { now = { brands: [], projects: [], here: null, error: e.message }; } say(JSON.stringify({ ...now, ...more })); };
if (o.json) console.log = () => {};
// the panel shows what was found and lets the person choose before anything is kept
async function found() { const at = where(), s = rest.join(' '), p = s ? place(s, at) : mine(at), I = p && many(p); say(JSON.stringify(I ? { found: null, inside: I } : { found: p ? await look(p) : null })); }
try { if (!Object.hasOwn(DO, cmd)) stop(`tl brand ${cmd}? There are: ${Object.keys(DO).join(', ')}`); if (typeof o.rev === 'string') expect(need(o.brand), o.rev); if (panel && cmd === 'find') await found(); else { await DO[cmd](); if (o.json) answer({ step: lastStep() }); } }
catch (e) { if (o.json && e.plain) answer({ error: e.message, stale: e.stale, why: e.why }); else console.error(e.plain ? e.message : e.stack); process.exitCode = e.plain ? 2 : 1; }
