// What everything that writes into ~/.throughline shares: files that are never left half written, one writer at a time, and
// messages that are meant for the person.
import fs from 'node:fs'; import path from 'node:path';
export const stop = (message, more = {}) => { throw Object.assign(Error(message), { plain: true, ...more }); };
export const text = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
export const fold = (s) => text(s).normalize('NFKC').toLowerCase();
export const same = (a, b) => fold(a) === fold(b);
const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
// Windows refuses to replace, read or remove a file for the moment in which another program has its hands on it, so there it is tried
// again for up to two seconds. Elsewhere such a refusal means what it says.
export const patient = (fn) => { for (let i = 0; ; i++) try { return fn(); } catch (e) { if (process.platform !== 'win32' || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code) || i >= 100) throw e; nap(20); } };
export const readText = (f) => { try { return patient(() => fs.readFileSync(f, 'utf8')).replace(/^\uFEFF/, ''); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
export const store = (file, t) => { if (t === null) return patient(() => fs.rmSync(file, { force: true })); fs.mkdirSync(path.dirname(file), { recursive: true }); const part = `${file}.${process.pid}.part`; fs.writeFileSync(part, t); patient(() => fs.renameSync(part, file)); };
// one writer at a time: the panel and Claude may both be at it. `lock` is a folder that only one of them can make.
export function locked(lock, what, fn) {
  fs.mkdirSync(path.dirname(lock), { recursive: true });
  for (let i = 0; ; i++) { try { fs.mkdirSync(lock); break; } catch (e) { if (!['EEXIST', 'EPERM', ...(process.platform === 'win32' ? ['EACCES', 'EBUSY'] : [])].includes(e.code)) throw e; if (i > 200) stop(`${what} are being changed by another command. If none is running, remove ${lock}`);
    // left behind by a command that was cut off
    try { if (Date.now() - fs.statSync(lock).mtimeMs > 120000) fs.rmdirSync(lock); } catch { /* it has just been given back */ } nap(50); } }
  try { return fn(); } finally { try { patient(() => fs.rmdirSync(lock)); } catch { /* gone already */ } }
}
