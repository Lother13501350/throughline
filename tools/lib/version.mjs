// Which version this is, which one is newest, and what a person has written into a copy of the skill.
import fs from 'node:fs'; import path from 'node:path'; import { SKILL, HOME } from './core.mjs';
const PLUGIN = JSON.parse(fs.readFileSync(path.join(SKILL, '.claude-plugin/plugin.json'), 'utf8'));
export const VERSION = PLUGIN.version, REPO = PLUGIN.repository;
// THROUGHLINE_UPDATES: "off" never asks the network; an address is used in place of GitHub's (the self-test does that)
const FROM = process.env.THROUGHLINE_UPDATES || REPO.replace('github.com', 'raw.githubusercontent.com');
const read = async (at, file) => { if (FROM === 'off') return null; try { const r = await fetch(`${FROM}/${at}/${file}`, { signal: AbortSignal.timeout(4000) }); return r.ok ? await r.text() : null; } catch { return null; } };
const parts = (v) => (/^(\d+)\.(\d+)\.(\d+)$/.exec(v) || []).slice(1).map(Number);
export const newer = (a, b) => { const x = parts(a), y = parts(b); if (!x.length || !y.length) return false; const i = x.findIndex((n, i) => n !== y[i]); return i >= 0 && x[i] > y[i]; };
// the newest version, or null when that cannot be known now
export const latest = async () => { try { const v = JSON.parse(await read('main', '.claude-plugin/plugin.json')).version; return parts(v).length ? v : null; } catch { return null; } };
// the changelog between this version and that one
export const changes = async (to) => ((await read('main', 'CHANGELOG.md')) || '').split(/^(?=## \[)/m).filter((s) => { const v = /^## \[(.+?)\]/.exec(s)?.[1]; return v && newer(v, VERSION) && !newer(v, to); }).join('').trim();
// Updating a plugin puts a new folder in place of the old one. Lines someone added to these two files of the old folder move
// to ~/.throughline, where no update reaches. What was added is found by comparing with the file as that version shipped.
// kept.txt remembers what was moved, so a line the person rewords or deletes there later does not come back from the old folder.
export async function keep(folder, version) { const saved = [];
  for (const name of ['taste.md', 'ledger.md']) { let mine; const lines = (s) => s.split(/\r?\n/), file = `references/${name}`; try { mine = fs.readFileSync(path.join(folder, file), 'utf8'); } catch { continue; }
    if (folder !== SKILL && mine === fs.readFileSync(path.join(SKILL, file), 'utf8')) continue;
    const shipped = await read('v' + version, file); if (shipped === null) continue;
    const text = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '', to = path.join(HOME, name), done = path.join(HOME, 'kept.txt'), had = text(to), known = new Set([...lines(shipped), ...lines(had), ...lines(text(done))]), add = lines(mine).filter((l) => l.trim() && !known.has(l)); if (!add.length) continue;
    fs.mkdirSync(HOME, { recursive: true }); fs.writeFileSync(to, had + (had && !had.endsWith('\n') ? '\n' : '') + add.join('\n') + '\n'); fs.appendFileSync(done, add.join('\n') + '\n'); saved.push(`${add.length} line(s) of yours from ${name} are now in ${to}`); }
  return saved; }
