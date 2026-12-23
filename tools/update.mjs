// tl update          is there a newer Throughline? Changes nothing in it. Offline it says so and gets out of the way.
// tl update --now    install it, then what its tools need. Only after the person has said yes, and never in the middle of a film.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { SKILL, HOME, WIN, opts } from './lib/core.mjs'; import { VERSION, REPO, newer, latest, changes, keep } from './lib/version.mjs';
const o = opts(process.argv.slice(2)), git = (...a) => { const r = spawnSync('git', ['-C', SKILL, ...a], { encoding: 'utf8' }); return r.status ? '' : r.stdout.trim(); }, real = (p) => { try { return fs.realpathSync(p); } catch { return p; } };
// An installed plugin sits in <plugins>/cache/<marketplace>/<plugin>/<version>, and <plugins>/installed_plugins.json knows it.
const installed = () => { try { const { plugins } = JSON.parse(fs.readFileSync(path.resolve(SKILL, '../../../../installed_plugins.json'), 'utf8')), all = Object.entries(plugins).flatMap(([id, L]) => L.map((e) => ({ id, ...e }))).filter((e) => real(path.dirname(e.installPath)) === real(path.dirname(SKILL))); return all.sort((a, b) => newer(b.version, a.version) - newer(a.version, b.version))[0] || null; } catch { return null; } };
const plugin = installed(), clone = !plugin && fs.existsSync(path.join(SKILL, '.git')), own = clone && !(git('rev-parse', '--abbrev-ref', 'HEAD') === 'main' && git('config', '--get', 'remote.origin.url').replace(/(\.git)?\/?$/, '').toLowerCase().endsWith(new URL(REPO).pathname.slice(1).toLowerCase()));
const yours = () => console.log('The person\'s own files: ' + ['taste.md', 'ledger.md'].map((f) => path.join(HOME, f)).map((f) => f + (fs.existsSync(f) ? '' : ' (not there yet)')).join('  '));
const goOn = (folder) => console.log(`\nFrom here on use ${folder}\nRead its SKILL.md again and run its tools.${plugin ? ' The button and the panel change after /reload-plugins, or when Claude Code is opened again.' : ''}`);

async function main() {
  // what was written into folders of earlier versions, however they were updated
  if (plugin) for (const v of fs.readdirSync(path.dirname(SKILL))) { const f = path.join(path.dirname(SKILL), v); if (newer(VERSION, v)) for (const s of await keep(f, v)) console.log(s); }
  if (plugin && newer(plugin.version, VERSION)) { console.log(`Throughline ${plugin.version} is already installed; this is the folder of ${VERSION}.`); yours(); goOn(plugin.installPath); return 0; }
  const v = await latest();
  if (!v) { console.log(`Throughline ${VERSION}. Could not look for a newer version; that is no reason to wait.`); yours(); return o.now ? 1 : 0; }
  if (!newer(v, VERSION)) { console.log(`Throughline ${VERSION} is the newest version.`); yours(); return 0; }
  if (!o.now) { console.log(`Throughline ${v} is out; this is ${VERSION}.\n\n${(await changes(v)) || 'What changed: ' + REPO + '/blob/main/CHANGELOG.md'}\n`);
    console.log(own ? 'This folder is a working copy of its own (another branch or another origin), so updating it is up to its owner.' : !plugin && !clone ? `This copy did not come from git or a plugin. To update, download it again: ${REPO}` : 'Ask the person first. If they say yes:  tl update --now'); yours(); return 0; }

  if (own || (!plugin && !clone)) { console.error('Not updated: this folder is neither the installed plugin nor a clone on main. ' + REPO); return 1; }
  let folder = SKILL;
  if (clone) { const r = spawnSync('git', ['-C', SKILL, 'pull', '--ff-only'], { stdio: 'inherit' }); if (r.status) { console.error(`\nNot updated; ${VERSION} still works. Git says why above.`); return 1; } }
  else { for (const s of await keep(SKILL, VERSION)) console.log(s);
    const exe = process.env.CLAUDE_CODE_EXECPATH, claude = (...a) => spawnSync(exe || 'claude', ['plugin', ...a], { stdio: 'inherit', shell: !exe && WIN, cwd: plugin.projectPath && fs.existsSync(plugin.projectPath) ? plugin.projectPath : undefined }).status === 0;
    const ok = claude('marketplace', 'update', plugin.id.split('@')[1]) && claude('update', plugin.id, '--scope', plugin.scope), now = installed();
    if (!ok || !now || !newer(now.version, VERSION)) { console.error(`\nNot updated; ${VERSION} still works. By hand:  claude plugin marketplace update ${plugin.id.split('@')[1]}  and then  claude plugin update ${plugin.id}`); return 1; } folder = now.installPath; }
  const s = spawnSync(process.execPath, [path.join(folder, 'tools/tl.mjs'), 'setup'], { stdio: 'inherit' }); console.log(`\nThroughline ${JSON.parse(fs.readFileSync(path.join(folder, '.claude-plugin/plugin.json'), 'utf8')).version} is installed.${s.status ? ' Its tools are not ready: run  tl setup  there.' : ''}`); yours(); goOn(folder); return s.status ? 1 : 0;
}
// no process.exit(): on Windows, Node can abort when it is called while a request is still closing
process.exitCode = await main();
