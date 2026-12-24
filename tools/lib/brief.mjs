// Between a brand's folder and one film: what the film starts from (docs/00_brand.md), whether that still holds when the
// final is made, and the film's own line in the brand once it is finished.
import fs from 'node:fs'; import path from 'node:path';
import { brandOf, edit, ended, fileThere, filmId, folder, hexes, home, load, nameOf, stop, text, today, useInFilm, waiting, where } from './brand.mjs';

const PAGE = 'docs/00_brand.md', FACTS = '## Facts it may state';
// the brand a film uses, or null
export const brandOfFilm = (film) => { const h = brandOf(where(film)); return h?.id && !h.hidden ? h.id : null; };

// Writes what this film may use, apart from what it may not, and copies logo and fonts to where the film can load them.
export function brief(id, dir) {
  const film = where(dir).film, b = load(id), sure = (k) => b[k].filter((x) => !x.check), out = [], part = (title, lines) => { const L = lines.filter((x) => x || x === '').map((x) => x.replace(/[\r\n]+/g, ' ')); if (L.length) out.push('', title, '', ...L); }, word = (n, k) => b[k].length && !b.check.includes(k) && `- **${n}:** ${[b[k]].flat().join(' > ')}`;
  // a logo that waits is copied too: comparing it with the brand's own site is part of the research
  const mine = (f) => { const to = `assets/brand/${f}`; if (!fileThere(id, f)) return `${f} (the file is gone)`; fs.mkdirSync(path.dirname(path.join(film, to)), { recursive: true }); fs.copyFileSync(path.join(folder(id), f), path.join(film, to)); fs.chmodSync(path.join(film, to), 0o644); /* a read-only original must not stop the next copy */ return to; };
  const at = { logos: (x) => `${x.use ? x.use + ': ' : ''}${mine(x.file)}`, colours: (x) => `${x.hex}  ${x.share} %  ${x.name}`, type: (x) => [x.use && `${x.use}:`, x.family, x.weight, x.file && `(${mine(x.file)})`].filter(Boolean).join(' '), facts: (x) => [`"${x.text}"`, x.until && `until ${x.until}`, x.source && `from ${text(x.source)}`].filter(Boolean).join('   '), materials: (x) => `${x.what ? x.what + ': ' : ''}${home(path.join(folder(id), x.file))}${x.source ? `   from ${x.source}` : ''}`, rules: (x) => x.text };
  const list = (k, L = sure(k)) => L.map((x) => '- ' + at[k](x)), mark = filmId(film, b), films = b.films.filter((x) => (x.id ? x.id !== mark : x.folder !== film));
  out.push(`# What this film starts from: ${b.name}`, '', 'Written by `tl brand brief`, which writes it anew each time. To change something, change the brand (`tl brand set ...`), not this page.');
  part('## The product', [word('Kind', 'kind'), word('Name is said like', 'say'), word('What it does', 'what'), word('For', 'who'), word('What sets it apart', 'apart'), word('What people go through', 'flow')]);
  part('## Rules for this brand', list('rules')); part('## Logo', list('logos')); part('## Colours, with their share of the screen', list('colours')); part('## Type', list('type'));
  part('## Voice', [word('A line of it', 'line'), word('Tone', 'tone'), word('Narrator', 'narrator')]);
  part(FACTS, list('facts', sure('facts').filter((x) => !ended(x)))); part('## Materials', list('materials'));
  part('## Earlier films: do not repeat them', films.map((x) => '- ' + [`**${x.name}**`, x.idea, x.colours?.length && `colours ${x.colours.join(' ')}`, x.handoff && `handoff: ${x.handoff}`, x.date].filter(Boolean).join('; ')));
  const W = waiting(b), place = (p) => { const [k, i] = p.split('.'); return `- ${p}: ${i ? at[k] ? at[k](b[k][i - 1]) : b[k][i - 1].name : [b[k]].flat().join(' > ')}`; };
  part('## Not confirmed', W.length ? ['Read somewhere, and nobody has said that it is right. A fact in this list is neither said nor shown. Anything else here is a lead: check it on the product\'s own pages before the film builds on it. Ask the person about all of them once, when you show them the storyboard.', '', ...W.map(place)] : []);
  part('## Not true any more', b.facts.filter((x) => ended(x)).map((x) => `- "${x.text}" ended ${x.until}. Leave it out, also where an old page still says it.`));
  if (out.length === 3) out.push('', 'The brand\'s folder is still empty: start from the research, then hand over what you found with `tl brand read`.');
  const page = path.join(film, PAGE); fs.mkdirSync(path.dirname(page), { recursive: true }); fs.writeFileSync(page, out.join('\n') + '\n'); useInFilm(id, film); return { page: PAGE, waits: W };
}
export const tellBrief = (id, r) => console.log(`${r.page} says what this film starts from (${nameOf(id)}).${r.waits.length ? ` To check with the person: ${r.waits.join(' ')}` : ''}`);

// Facts that the film was allowed to state when its page was written, and that do not hold now. Where the brand cannot be
// asked, `why` says so, and only the last days on the page count.
export function stale(film) {
  let page, now, why; try { page = fs.readFileSync(path.join(film, PAGE), 'utf8'); } catch { return { old: [] }; }
  try { const id = brandOfFilm(film); if (id) now = load(id).facts; else why = 'its brand is hidden or not on this computer'; } catch (e) { why = e.message; }
  const old = (page.split(/\r?\n(?=## )/).find((s) => s.startsWith(FACTS)) ?? '').split(/\r?\n/).flatMap((l) => { const [head, ...more] = l.split('   '), t = /^- "(.*)"$/.exec(head)?.[1], until = more.find((m) => m.startsWith('until '))?.slice(6) ?? ''; if (t === undefined) return [];
    const f = now ? now.find((x) => x.text === t && !x.check) : { until }; return !f ? [`"${t}" was taken out or changed`] : ended(f) ? [`"${t}" ended ${f.until}`] : String(f.until ?? '') !== until ? [`"${t}" holds ${f.until ? `until ${f.until}` : 'without a last day'}, not ${until ? `until ${until}` : 'without one'}`] : []; });
  return { old, why };
}

// The film's own line in a brand. Made again, or after its folder moved, it is still the same film.
export function record(dir, F, { colours, ...more } = {}, id = brandOfFilm(dir)) {
  if (!id) return null; const film = where(dir).film;
  if (colours && !(more.colours = hexes(colours)).length) stop(`"${colours}" has no colour like #FF4A1C in it.`); const mine = { name: text(F.title) || path.basename(film), date: today(), length: F.dur, folder: film, id: filmId(film, load(id)) };
  return edit(id, `${nameOf(id)}: finished film ${mine.name}`, (b) => { let i = b.films.findIndex((x) => x.id === mine.id);
    // written into the list by hand, or read somewhere
    if (i < 0) i = b.films.findIndex((x) => !x.id && x.folder === film); if (i < 0) i = b.films.findIndex((x) => !x.id && !x.folder && text(x.name) === mine.name);
    const out = [`films:${mine.id}`, `films:${film}`]; if (i < 0 && out.some((g) => b.gone.includes(g))) return { id, name: mine.name }; b.gone = b.gone.filter((g) => !out.includes(g)); if (i < 0) i = b.films.push({}) - 1;
    const { check, ...was } = b.films[i]; b.films[i] = { ...was, ...mine, ...more }; return { id, i: i + 1, film: b.films[i] }; });
}
export function tellRecord(r) {
  if (!r.i) return console.log(`${nameOf(r.id)}: this film was taken out of its list, and stays out. To list it again:  tl brand add films "${r.name}"`);
  const open = ['idea', 'colours', 'handoff'].filter((k) => !r.film[k]?.length); console.log(`${nameOf(r.id)}: this film is films.${r.i}.${open.length ? ` So that the next one does not repeat it:  tl brand record ${open.map((k) => `--${k} "${k === 'colours' ? '#... #...' : '...'}"`).join(' ')}` : ''}`);
}
