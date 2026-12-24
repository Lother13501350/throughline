// What everything that writes into ~/.throughline shares: files that are never left half written, one writer at a time, and
// messages that are meant for the person.
import fs from 'node:fs'; import path from 'node:path';
export const stop = (message, more = {}) => { throw Object.assign(Error(message), { plain: true, ...more }); };
export const text = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
export const fold = (s) => text(s).normalize('NFKC').toLowerCase();
export const same = (a, b) => fold(a) === fold(b);
export const readText = (f) => { try { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
export const store = (file, t) => { if (t === null) return fs.rmSync(file, { force: true }); fs.mkdirSync(path.dirname(file), { recursive: true }); const part = `${file}.${process.pid}.part`; fs.writeFileSync(part, t); fs.renameSync(part, file); };
const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
// one writer at a time: the panel and Claude may both be at it. `lock` is a folder that only one of them can make.
export function locked(lock, what, fn) {
  fs.mkdirSync(path.dirname(lock), { recursive: true });
  for (let i = 0; ; i++) { try { fs.mkdirSync(lock); break; } catch (e) { if (!['EEXIST', 'EPERM'].includes(e.code)) throw e; if (i > 200) stop(`${what} are being changed by another command. If none is running, remove ${lock}`);
    // left behind by a command that was cut off
    try { if (Date.now() - fs.statSync(lock).mtimeMs > 120000) fs.rmdirSync(lock); } catch { /* it has just been given back */ } nap(50); } }
  try { return fn(); } finally { try { fs.rmdirSync(lock); } catch { /* gone already */ } }
}
