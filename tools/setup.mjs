// tl setup [--portable-matte]: Node packages, a Python environment in ~/.throughline, a browser if there is none.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { TOOLS, HOME, WIN, MAC, run, has, chrome, opts } from './lib/core.mjs';
const o = opts(process.argv.slice(2)), step = (s) => console.log('\n== ' + s); fs.mkdirSync(HOME, { recursive: true });
step('Node packages'); if (run(WIN ? 'npm.cmd' : 'npm', ['install', '--no-save', '--no-audit', '--no-fund', '--silent'], { cwd: TOOLS, shell: WIN })) process.exit(1); console.log('ok');
step('Python environment'); const venv = path.join(HOME, 'venv'), py = path.join(venv, ...(WIN ? ['Scripts', 'python.exe'] : ['bin', 'python']));
if (!fs.existsSync(py)) { // the packages with compiled parts arrive late for a brand-new Python, so the well-covered versions go first
  const c = ['python3.12', 'python3.13', 'python3.11', 'python3.14', 'python3', 'python'].find((p) => { const r = spawnSync(p, ['-c', 'import sys;print(sys.version_info[0]*100+sys.version_info[1])'], { encoding: 'utf8' }); return !r.error && +r.stdout >= 310; });
  if (!c) { console.error('Python 3.10 or newer is needed: https://www.python.org/downloads/'); process.exit(1); } console.log('using', c); if (run(c, ['-m', 'venv', venv])) process.exit(1); }
const need = ['numpy', 'scipy', 'opencv-python-headless', 'soundfile', 'certifi']; if (!MAC || o['portable-matte']) need.push('onnxruntime');
if (run(py, ['-m', 'pip', 'install', '--quiet', '--disable-pip-version-check', ...need])) process.exit(1); console.log('ok:', need.join(', '));
step('Browser'); if (!chrome()) run(process.execPath, [path.join(TOOLS, 'node_modules/playwright-core/cli.js'), 'install', '--only-shell', 'chromium']); console.log(chrome() || 'none found: install Google Chrome');
step('ffmpeg'); console.log(has('ffmpeg') && has('ffprobe') ? 'ok' : 'missing. macOS: brew install ffmpeg   Windows: winget install ffmpeg   Linux: sudo apt install ffmpeg');
console.log('\nNow run:  tl doctor'); 
