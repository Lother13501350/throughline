// node serve.mjs <preview.html>   serves that one file to this computer only and prints its address: the desktop app's browser opens no file over 20 MB.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const file = path.resolve(process.argv[2] || ''), at = '/' + encodeURIComponent(path.basename(file)); if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) { console.error('no file ' + file); process.exit(1); }
const s = http.createServer((q, r) => { if (q.headers.host !== `127.0.0.1:${s.address().port}` || q.url.split('?')[0] !== at) { r.writeHead(404); return r.end(); }
  const f = fs.createReadStream(file); f.on('open', () => r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })); f.on('error', () => { if (!r.headersSent) r.writeHead(404); r.end(); }); f.pipe(r); });
s.listen(0, '127.0.0.1', () => console.log(`http://127.0.0.1:${s.address().port}${at}`));
