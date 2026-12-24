// tl new <folder> ["Title"]: a film folder with the kit, empty documents and an empty film. Nothing from another film comes along.
// If the project around it has a brand, docs/00_brand.md says what the film may start from.
import fs from 'node:fs'; import path from 'node:path'; import { SKILL } from './lib/core.mjs'; import { brandOf, where } from './lib/brand.mjs'; import { brandOfFilm, brief, tellBrief } from './lib/brief.mjs';
const [, , dir, title = path.basename(dir || '')] = process.argv; if (!dir) { console.error('tl new <folder> ["Title"]'); process.exit(2); }
if (fs.existsSync(dir) && fs.readdirSync(dir).some((f) => !f.startsWith('.'))) { console.error(dir + ' is not empty'); process.exit(2); }
fs.cpSync(path.join(SKILL, 'template'), dir, { recursive: true }); for (const d of ['research', 'raw', 'clips/prev', 'clips/final', 'audio/in', 'assets', 'work', 'delivery']) fs.mkdirSync(path.join(dir, d), { recursive: true });
const f = path.join(dir, 'film.json'), j = fs.readFileSync(f, 'utf8'), name = title.normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '') || 'Film';
fs.writeFileSync(f, j.replace('"title": "Untitled"', '"title": ' + JSON.stringify(title)).replace('"file": "Untitled"', '"file": ' + JSON.stringify(name))); console.log('made ' + path.resolve(dir));
try { const id = brandOfFilm(dir); if (id) tellBrief(id, brief(id, dir)); else if (!brandOf(where(dir))) console.log('This project has no brand yet. What this film finds out can stay for the next one:  tl brand new "Name"'); } catch (e) { console.log(`The film is there, but its brand could not be read: ${e.message}`); }
