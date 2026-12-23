// Throughline kit: timing, paths, type, footage. It has no look of its own on purpose - the look belongs in look.js.
// Everything is a pure function of time: the same t always gives the same picture, in any order, in any browser page.
const { w: W = 1920, h: H = 1080, fps: FPS = 60, dur: DUR } = FILM, TAU = Math.PI * 2;
let c;            // the 2D context everything draws into, in film units (W x H) whatever the output size
let PX = 1;       // output pixels per film unit
let DRY = false;  // true while the film is "drawn" only to find out which footage frames it needs

// ---- numbers and timing ---------------------------------------------------------------------------------------------
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k;
const rp = (t, a, b) => cl((t - a) / (b - a));                       // 0 -> 1 while t goes from a to b
const E = {                                                          // easing: in, out, in-out; the number is how strong
  i2: (x) => x * x, i3: (x) => x ** 3, i5: (x) => x ** 5, o2: (x) => 1 - (1 - x) ** 2, o3: (x) => 1 - (1 - x) ** 3, o5: (x) => 1 - (1 - x) ** 5,
  io: (x) => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, io5: (x) => x < .5 ? 16 * x ** 5 : 1 - (2 - 2 * x) ** 5 / 2, s: (x) => x * x * (3 - 2 * x),
  oe: (x) => x >= 1 ? 1 : x <= 0 ? 0 : 1 - 2 ** (-10 * x), back: (x, s = 1.7) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2,
};
const spr = (t, f = 2.4, z = .42) => { if (t <= 0) return 0; const w = TAU * f, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };  // springs to 1
const ring = (t, f = 3, k = 5) => t <= 0 ? 0 : Math.exp(-k * t) * Math.sin(TAU * f * t);     // wobble after a hit, dies to 0
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };   // same i, same number: never Math.random()
const BEAT = 60 / (FILM.bpm || 120), BEAT0 = FILM.offset || 0;
const beats = (t) => (t - BEAT0) / BEAT, onBeat = (n) => BEAT0 + n * BEAT;                    // film time <-> beat number
const pulse = (t, every = 1, k = 7) => { const b = beats(t) / every; return b < 0 ? 0 : Math.exp(-k * (b - Math.floor(b)) * every * BEAT); };  // 1 on the beat, falls away
// keys(t, [[t0, v...], [t1, v..., ease], ...]) -> [v...]  several values along one set of key times
const keys = (t, K) => { const nums = (k) => k.slice(1).filter((v) => typeof v === 'number'); if (t <= K[0][0]) return nums(K[0]);
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const e = K[i][K[i].length - 1], p = (typeof e === 'function' ? e : E.io)(rp(t, K[i - 1][0], K[i][0])), b = nums(K[i]); return nums(K[i - 1]).map((v, j) => mix(v, b[j], p)); }
  return nums(K[K.length - 1]); };

// ---- colour ---------------------------------------------------------------------------------------------------------
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const blend = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], cl(k))).toString(16).padStart(2, '0')).join(''); };

// ---- drawing --------------------------------------------------------------------------------------------------------
const fill = (col) => { c.fillStyle = col; c.fillRect(-W, -H, 3 * W, 3 * H); }, black = () => fill('#000000');
const at = (x, y, f, s = 1, r = 0, sy = s) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1 || sy !== 1) c.scale(s, sy); f(); c.restore(); };
const fade = (a, f) => { if (a <= 0) return; if (a >= 1) return f(); c.save(); c.globalAlpha *= a; f(); c.restore(); };
const inside = (shape, f) => { c.save(); shape(); c.clip(); f(); c.restore(); };              // shape() leaves a path; f draws only inside it
const circ = (x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
const rect = (x, y, w, h, r = 0) => { c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); };
const path = (p, close) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); };

// ---- things a person can point at --------------------------------------------------------------------------------------
// thing('Bottle', x, y, f, s, r) draws f standing at x, y, exactly as at() does, and gives it a name. In the preview a person
// can click it, say what should change, drag it or resize it. Name what a person would point at, in their language, and use
// one name for one thing in the whole film. Lines of type(), footage and pictures that stand outside a thing have a name
// already. What a person changed by hand is in film.json under "edits" and is applied here, so the final shows it too.
const EDITS = FILM.edits ||= [];   // { key, t: [from, to] or null, in, out: seconds to ease, x, y, s, hide, text, grow }
let _now = 0, _seen = null, _pick = null;
const thing = (name, x, y, f, s = 1, r = 0, sy = s) => { named('thing:' + name, x, y, () => at(x, y, f, s, r, sy)); };
const editOf = (key) => { let r = null; for (const e of EDITS) { const part = e.grow && key !== e.key && key.length > 5 && e.key.startsWith(key); if (key !== e.key && !part) continue; let k = 1;
  if (e.t) { const [a, b] = e.t; if (_now < a - 1e-6 || _now >= b - 1e-6) continue; k = Math.min(e.in ? E.s(rp(_now, a, a + e.in)) : 1, e.out ? 1 - E.s(rp(_now, b - e.out, b)) : 1); }
  r ||= { x: 0, y: 0, s: 1, a: 1, text: null }; r.x += (e.x || 0) * k; r.y += (e.y || 0) * k; r.s *= 1 + ((e.s || 1) - 1) * k; if (e.hide) r.a *= 1 - k;
  if (e.text != null) { const L = [...e.text]; r.text = part ? L.slice(0, Math.round(L.length * (key.length - 5) / (e.key.length - 5))).join('') : e.text; } } return r; };
function named(key, x, y, f) { if (_seen) _seen.add(key); const e = EDITS.length ? editOf(key) : null; if (e && e.a <= 0) return;
  const go = !e ? f : () => { const T = c.getTransform(), k = DRY ? 1 : PX, D = T.a * T.d - T.b * T.c || 1, dx = (T.d * e.x - T.c * e.y) * k / D, dy = (T.a * e.y - T.b * e.x) * k / D;   // moved as seen on screen, whatever it stands in
    c.save(); c.translate(x + dx, y + dy); c.scale(e.s, e.s); c.translate(-x, -y); if (e.a < 1) c.globalAlpha *= e.a; try { f(e); } finally { c.restore(); } };
  if (DRY || !_pick || _strip || c.canvas !== _pick.at) return go();
  // pointing: the thing is drawn on a sheet of its own, so its exact outline is known, then laid where it belongs
  const K = _pick, c0 = c, at0 = K.at, d = K.d, V = K.sheets[d] ||= Object.assign(document.createElement('canvas'), { width: K.w, height: K.h }), g = V.getContext('2d', { willReadFrequently: true }), T = c.getTransform();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, K.w, K.h); for (const q of ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'font', 'textAlign', 'textBaseline', 'globalAlpha', 'filter']) g[q] = c[q]; g.setTransform(T);
  const o = { key, d, x: (T.a * x + T.c * y + T.e) / PX + (e ? e.x : 0), y: (T.b * x + T.d * y + T.f) / PX + (e ? e.y : 0) }, n = K.L.push(o) - 1; c = g; K.at = V; K.d = d + 1; try { go(); } finally { c = c0; K.at = at0; K.d = d; g.restore(); }
  const A = g.getImageData(0, 0, K.w, K.h).data, m = o.m = new Uint8Array(K.w * K.h); let x0 = K.w, y0 = K.h, x1 = -1, y1 = -1; for (let i = 0; i < m.length; i++) if (A[i * 4 + 3] > 40) { m[i] = 1; const u = i % K.w, v = (i - u) / K.w; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.drawImage(V, 0, 0); c.restore();
  if (x1 < 0) { K.L.length = n; return; } o.box = [x0, y0, x1 + 1, y1 + 1].map((v) => v / PX);
  if (!d) { const B = c.getImageData(0, 0, K.w, K.h).data; o.dots = []; const all = []; for (let i = 0; i < m.length; i++) if (m[i]) all.push(i); for (let i = 0; i < 40; i++) { const j = all[Math.floor((i + .5) * all.length / 40)]; o.dots.push([j, B[j * 4], B[j * 4 + 1], B[j * 4 + 2]]); } } }
// things(t) -> what can be pointed at, back to front: { key, d: how deep inside another thing, x, y: where it stands, box: [x0, y0, x1, y1], hit(x, y) }
function things(t, w = 480) { const c0 = c, px0 = PX, v = document.createElement('canvas'), h = Math.round(w * H / W), L = []; v.width = w; v.height = h; const g = v.getContext('2d', { willReadFrequently: true });
  c = g; PX = w / W; _pick = { at: v, d: 0, w, h, L, sheets: [] }; _now = cl(t, 0, DUR - 1e-4); try { c.setTransform(PX, 0, 0, PX, 0, 0); c.save(); draw(_now); c.restore(); } finally { c = c0; PX = px0; _pick = null; TEXT.length = 0; }
  const Z = g.getImageData(0, 0, w, h).data; let hidden = false;   // a thing painted over since is not there to be clicked
  return L.filter((o) => { if (!o.d) hidden = o.dots.filter(([j, ...q]) => q.some((u, k) => Math.abs(u - Z[j * 4 + k]) > 30)).length > 36; return !hidden && o.box; }).map((o) => ({ ...o, hit: (x, y, r = 2) => { const u = Math.floor(x * w / W), q = Math.floor(y * w / W); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (u + a >= 0 && u + a < w && q + b >= 0 && q + b < h && o.m[(q + b) * w + u + a]) return true; return false; } })); }
const seen = (t) => { _seen = new Set(); try { wants(t); return _seen; } finally { _seen = null; } };   // the names on screen at t, without drawing

// ---- depth: a camera, points in space, flat panels seen in perspective -------------------------------------------------
// Space uses film units: x right, y down, z away from the viewer. With cam() unturned, a point at z = 0 lands exactly on
// its own x, y, so a flat film and a spatial one share coordinates. yaw turns the view sideways, pitch up and down
// (radians); fov is the vertical field of view in degrees. Move the camera only when the move tells something.
const cam = ({ x = W / 2, y = H / 2, z, yaw = 0, pitch = 0, fov = 35 } = {}) => { const f = H / 2 / Math.tan(fov * Math.PI / 360);
  return { x, y, z: z ?? -f, f, cy: Math.cos(yaw), sy: Math.sin(yaw), cp: Math.cos(pitch), sp: Math.sin(pitch) }; };
// proj(V, [x, y, z]) -> [screen x, screen y, scale, depth], or null behind the camera. Draw far things first: sort by depth.
const proj = (V, [x, y, z]) => { const dx = x - V.x, dy = y - V.y, dz = z - V.z, x1 = dx * V.cy - dz * V.sy, z1 = dx * V.sy + dz * V.cy,
  y2 = dy * V.cp - z1 * V.sp, z2 = dy * V.sp + z1 * V.cp; if (z2 < 1) return null; const s = V.f / z2; return [W / 2 + x1 * s, H / 2 + y2 * s, s, z2]; };
const turn = ([x, y, z], rx = 0, ry = 0, rz = 0) => { let a = Math.cos(rz), b = Math.sin(rz); [x, y] = [x * a - y * b, x * b + y * a];
  a = Math.cos(ry); b = Math.sin(ry); [x, z] = [x * a + z * b, z * a - x * b]; a = Math.cos(rx); b = Math.sin(rx); [y, z] = [y * a - z * b, y * b + z * a]; return [x, y, z]; };
// plane(V, [x, y, z], w, h, { rx, ry, rz, strips }, f): f draws a w x h panel in its own units (0..w, 0..h); the panel is
// centred on x, y, z and turned by rx, ry, rz. Canvas can only shear, so a turned panel is first drawn flat, then laid down
// in strips, each fitted to its true outline. strips 1 suits a panel facing the camera (drawn directly, sharpest); one
// turned 30-60 degrees needs about 16-24, and then sits within a pixel or two of true perspective. The frame check does
// not see words on a panel drawn in strips: look at those yourself. Returns the depth of the centre, for sorting.
let _strip = 0; const _panes = [];
function _fit(S) { const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], X = [0, 0, 0], Y = [0, 0, 0];   // least squares: local -> screen
  for (const [u, v, x, y] of S) { const r = [u, v, 1]; for (let i = 0; i < 3; i++) { X[i] += r[i] * x; Y[i] += r[i] * y; for (let j = 0; j < 3; j++) M[i][j] += r[i] * r[j]; } }
  const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(M), solve = (B) => [0, 1, 2].map((k) => det(M.map((row, i) => row.map((v, j) => j === k ? B[i] : v))) / D); return [solve(X), solve(Y)]; }
function plane(V, [x, y, z], w, h, o, f) { const { rx = 0, ry = 0, rz = 0, strips = 1 } = o || {}, n = Math.max(1, strips | 0), across = Math.abs(rx) > Math.abs(ry),
    P = (u, v) => { const q = turn([u * w - w / 2, v * h - h / 2, 0], rx, ry, rz); return proj(V, [x + q[0], y + q[1], z + q[2]]); },
    fit = (a, b) => { const S = []; for (let s = 0; s <= 2; s++) for (let t = 0; t <= 2; t++) { const [u, v] = across ? [t / 2, a + (b - a) * s / 2] : [a + (b - a) * s / 2, t / 2], q = P(u, v); if (!q) return null; S.push([u * w, v * h, q[0], q[1]]); } return _fit(S); },
    m = proj(V, [x, y, z]), depth = m ? m[3] : Infinity;
  if (DRY) { f(); return depth; }
  if (n === 1) { const F = fit(0, 1); if (F) { const [[ux, vx, ex], [uy, vy, ey]] = F; c.save(); c.transform(ux, uy, vx, vy, ex, ey); try { f(); } finally { c.restore(); } } return depth; }
  const big = Math.max(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => (P(u, v) || [0, 0, 0])[2])); if (!big) return depth;
  const k = PX * 2 ** (Math.round(4 * Math.log2(Math.min(4, big))) / 4), tw = Math.ceil(w * k), th = Math.ceil(h * k), d = _strip;
  const L = _panes[d] ||= document.createElement('canvas'); if (L.width !== tw || L.height !== th) { L.width = tw; L.height = th; }   // exact size: edges then sample the same texels in every page
  const g = L.getContext('2d'), c0 = c, px0 = PX; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, L.width, L.height); g.setTransform(k, 0, 0, k, 0, 0);
  c = g; PX = k; _strip = d + 1; try { f(); } finally { c = c0; PX = px0; _strip = d; }
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, F = fit(a, b); if (!F) continue; const [[ux, vx, ex], [uy, vy, ey]] = F, e = .5 / k;
    const [lx, ly, lw, lh] = across ? [0, a * h - e, w, (b - a) * h + 2 * e] : [a * w - e, 0, (b - a) * w + 2 * e, h], X0 = Math.max(0, lx), Y0 = Math.max(0, ly), X1 = Math.min(w, lx + lw), Y1 = Math.min(h, ly + lh);
    c.save(); c.transform(ux, uy, vx, vy, ex, ey); c.drawImage(L, X0 * k, Y0 * k, (X1 - X0) * k, (Y1 - Y0) * k, X0, Y0, X1 - X0, Y1 - Y0); c.restore(); }
  return depth; }

// ---- lines and outlines as lists of points, so one thing can become another ------------------------------------------
const plen = (p) => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
const smooth = (p, n = 14) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
  for (let j = 0; j < n; j++) { const t = j / n, q = (k) => .5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t ** 3); o.push([q(0), q(1)]); } } o.push(p[p.length - 1]); return o; };
const along = (p, k) => { let s = cl(k) * plen(p); for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === p.length - 1) { const u = l ? cl(s / l) : 0; return [mix(a[0], b[0], u), mix(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; } s -= l; } return [...p[0], 0]; };
const part = (p, a, b) => { const L = plen(p); a = cl(a) * L; b = cl(b) * L; if (b - a < .5) return []; const o = []; let s = 0; for (let i = 1; i < p.length; i++) { const q = p[i - 1], r = p[i], l = Math.hypot(r[0] - q[0], r[1] - q[1]), u = (a - s) / l, v = (b - s) / l;
  if (l && v >= 0 && u <= 1) { if (!o.length) o.push([mix(q[0], r[0], cl(u)), mix(q[1], r[1], cl(u))]); o.push([mix(q[0], r[0], cl(v)), mix(q[1], r[1], cl(v))]); if (v <= 1) break; } s += l; } return o; };
const even = (p, n, close) => { const q = close ? [...p, p[0]] : p, L = plen(q), m = close ? n : n - 1, o = []; let j = 1, s = 0, l = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); for (let i = 0; i < n; i++) { const d = L * i / m; while (j < q.length - 1 && s + l < d) { s += l; j++; l = Math.hypot(q[j][0] - q[j - 1][0], q[j][1] - q[j - 1][1]); } const u = l ? cl((d - s) / l) : 0; o.push([mix(q[j - 1][0], q[j][0], u), mix(q[j - 1][1], q[j][1], u)]); } return o; };
const _svg = {}; const outline = (d, n = 220, close = true) => _svg[d + n + close] ||= (() => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); const L = e.getTotalLength(), o = []; for (let i = 0; i < n; i++) { const q = e.getPointAtLength(L * i / (close ? n : n - 1)); o.push([q.x, q.y]); } return o; })();  // an SVG path (one subpath) as points
const _al = {}; // morph(a, b, k, key): closed outlines with the same number of points. Give a key so the best start point is worked out once
const morph = (a, b, k, key) => { const area = (p) => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0), n = a.length; let m = key && _al[key];
  if (!m) { const box = (p) => { const x = p.map((q) => q[0]), y = p.map((q) => q[1]), x0 = Math.min(...x), y0 = Math.min(...y), sx = Math.max(...x) - x0 || 1, sy = Math.max(...y) - y0 || 1; return p.map((q) => [(q[0] - x0) / sx, (q[1] - y0) / sy]); }; const flip = area(a) * area(b) < 0, A = box(a), B = box(flip ? [...b].reverse() : b); let best = 1e18, at = 0; for (let s = 0; s < n; s++) { let d = 0; for (let i = 0; i < n; i += 3) { const q = B[(i + s) % n]; d += (A[i][0] - q[0]) ** 2 + (A[i][1] - q[1]) ** 2; } if (d < best) { best = d; at = s; } } m = { flip, at }; if (key) _al[key] = m; }
  const b2 = m.flip ? [...b].reverse() : b; return a.map((q, i) => { const r = b2[(i + m.at) % n]; return [mix(q[0], r[0], k), mix(q[1], r[1], k)]; }); };

// ---- type -----------------------------------------------------------------------------------------------------------
// type('Words.', x, y, 180, { color, font, weight, align: 'l'|'c'|'r', track, fn })   y = baseline.
// fn(q) moves each letter: q = { ch, i, n, word, x, w }; return null to hide it, or { x, y, s, sx, sy, r, a, color } offsets. Entrances are the film's own job.
const TEXT = [];  // boxes of every line drawn this frame, in film units; the scan tool uses them to find text that overlaps or leaves the frame
const face = (f) => /^(system-ui|sans-serif|monospace)$/.test(f) ? f : `"${f}"`;
const _mc = document.createElement('canvas').getContext('2d'), _lay = {};
function lay(s, font, weight, track) { const k = [s, font, weight, track].join('|'); if (_lay[k]) return _lay[k]; _mc.font = `${weight} 100px ${face(font)}`; const L = [...s], g = []; let pre = '', word = 0;
  L.forEach((ch, i) => { const w = _mc.measureText(ch).width, x = _mc.measureText(pre + ch).width - w + i * track * 100; if (ch === ' ') word++; g.push({ ch, i, n: L.length, word, x, w }); pre += ch; }); const z = g[g.length - 1] || { x: 0, w: 0 }; return _lay[k] = { g, w: z.x + z.w }; }
const fontOf = (o) => [o.font || (FILM.fonts && FILM.fonts[0] ? FILM.fonts[0].name : 'system-ui'), o.weight || 700, o.track ?? -.03];
const textW = (s, size, o = {}) => lay(s, ...fontOf(o)).w * size / 100;
function type(s, x, y, size, o = {}) { let r; named('text:' + s, x, y, (e) => { r = _type(e && e.text !== null ? e.text : s, x, y, size, o); }); if (r) return r; const w = textW(s, size, o), x0 = o.align === 'c' ? x - w / 2 : o.align === 'r' ? x - w : x; return { x0, x1: x0 + w, w }; }
function _type(s, x, y, size, o) { const [f, wt, tr] = fontOf(o), L = lay(s, f, wt, tr), k = size / 100, w = L.w * k, x0 = o.align === 'c' ? x - w / 2 : o.align === 'r' ? x - w : x; let shown = 0, all = 0;
  c.save(); c.font = `${wt} ${size}px ${face(f)}`; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  for (const q of L.g) { if (q.ch === ' ') continue; all++; const m = o.fn ? o.fn({ ...q, x: x0 + q.x * k, w: q.w * k }) : {}; if (!m) continue; const a = m.a ?? 1; if (a <= 0) continue; if (a > .95 && Math.hypot(m.x || 0, m.y || 0) < size * .1) shown++;
    const cx = x0 + (q.x + q.w / 2) * k, cy = y - size * .36; c.save(); c.globalAlpha *= a; c.fillStyle = m.color || o.color || '#FFFFFF'; c.translate(cx + (m.x || 0), cy + (m.y || 0)); if (m.r) c.rotate(m.r); c.scale((m.s ?? 1) * (m.sx ?? 1), (m.s ?? 1) * (m.sy ?? 1)); c.fillText(q.ch, -q.w * k / 2, size * .36); c.restore(); }
  if (shown === all && all && !o.quiet && !_strip) { const T = c.getTransform(), P = [[x0, y - size * .74], [x0 + w, y - size * .74], [x0 + w, y + (/[gjpqy,;]/.test(s) ? size * .2 : 0)], [x0, y]].map(([a, b]) => [(T.a * a + T.c * b + T.e) / PX, (T.b * a + T.d * b + T.f) / PX]), X = P.map((q) => q[0]), Y = P.map((q) => q[1]); TEXT.push([s, Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]); }
  c.restore(); return { x0, x1: x0 + w, w }; }

// ---- still pictures ---------------------------------------------------------------------------------------------------
// A picture drawn much smaller than its file is smoothed by some browser pages and not by others, so its sharpness flickers
// in the final. art() makes one good copy per size, in software, and draws that.
const IM = {}, _art = new Map();
function art(im, x, y, w, h) { const n = Object.keys(IM).find((k) => IM[k] === im); if (n) named('image:' + n, x + w / 2, y + h / 2, () => _draw(im, x, y, w, h)); else _draw(im, x, y, w, h); }
function _draw(im, x, y, w, h) { if (DRY || !im) return; const L = [Math.max(1, Math.ceil(w * PX)), Math.max(1, Math.ceil(h * PX))]; let m = _art.get(im); if (!m) _art.set(im, m = {}); const k = L.join('x');
  if (!m[k]) { const v = document.createElement('canvas'); [v.width, v.height] = L; const g = v.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, ...L); m[k] = v; } c.drawImage(m[k], x, y, w, h); }

// ---- footage ----------------------------------------------------------------------------------------------------------
// tl clips turns every shot into one picture per frame: colour on top; below it, at half size, the cut-out mask (left)
// and the distance to its edge (right). The filter below recolours, cuts out, outlines and - through look.js - transforms it live.
const CL = {}; let missed = [], want = null, _src;
class Clip {
  constructor(name, m) { Object.assign(this, m); this.name = name; this.k = new Map(); }
  load(i) { let e = this.k.get(i); if (!e) { e = { bm: null }; this.k.set(i, e); e.p = _src(this.name, i).then((b) => createImageBitmap(b)).then((b) => { if (e.dead) b.close(); else e.bm = b; }); } return e; }
  trim(keep) { for (const [i, e] of this.k) if (!keep.has(i)) { e.dead = 1; if (e.bm) e.bm.close(); this.k.delete(i); } }
  get(i) { const e = this.k.get(i); if (e && e.bm) return e.bm; missed.push(this.name + ' ' + i); let b = null, d = 1e9; for (const [j, x] of this.k) if (x.bm && Math.abs(j - i) < d) { d = Math.abs(j - i); b = x.bm; } return b; }
}
// which frame of a clip to show: hold() stops on the last one, loop() starts again, pingpong() runs back and forth
const hold = (n, i) => cl(Math.floor(i), 0, CL[n].n - 1), loop = (n, i) => ((Math.floor(i) % CL[n].n) + CL[n].n) % CL[n].n;
const pingpong = (n, i) => { const L = CL[n].n, m = 2 * (L - 1) || 1; i = ((Math.floor(i) % m) + m) % m; return i < L ? i : m - i; };
// the clip's frame at film time t, started at t0. Always pick footage frames with this: it keeps to whole film frames, so motion blur
// never mixes two pictures of the clip into a ghost
const frameAt = (n, t, t0 = 0, { speed = 1, from = 0, run = hold } = {}) => run(n, from + (Math.round(t * FPS) / FPS - t0) * CL[n].fps * speed + 1e-3);
let gl, gc, pg; const U = {}, tex = new Map();
const FS = (look) => `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D s; uniform vec4 src, crop, pa, pb; uniform vec2 sz; uniform float hasM, cut, flip, sat, gain, con, ol, k, duo, full, time, mip; uniform vec2 pic; uniform vec3 wb, olc, d0, d1;
vec2 uv(vec2 q){ q = clamp(q, 0., 1.); if (flip > .5) q.x = 1. - q.x; return src.xy + q * src.zw; }
// colour, mask and edge distance share one picture, kept apart by GAP pixels so that neither compression nor shrinking mixes them
const float GAP = 16.; vec2 whole(){ return hasM > .5 ? vec2(pic.x, pic.y * 1.5 + 2. * GAP) : pic; }
vec3 raw(vec2 q){ return textureLod(s, uv(q) * pic / whole(), mip).rgb; }
float low(vec2 u, float x0){ return textureLod(s, (vec2(x0 * pic.x + GAP, pic.y + 2. * GAP) + u * vec2(pic.x * .5 - 2. * GAP, pic.y * .5)) / whole(), max(0., mip - 1.)).r; }
float matte(vec2 q){ if (hasM < .5) return 1.; return low(uv(q), 0.); }
float edge(vec2 q){ if (hasM < .5) return 1e3; return (low(uv(q), .5) - .5) * .05 * full; } // distance to the outline in film units, + = inside
float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
vec3 grade(vec3 c){ c = clamp(c * wb, 0., 1.); c = mix(vec3(lum(c)), c, sat); c = clamp((c - .5) * con + .5 + gain, 0., 1.); if (duo > 0.) c = mix(c, mix(d0, d1, smoothstep(.04, .9, lum(c))), duo); return c; }
${look || 'vec4 look(vec4 c, vec2 q){ return c; }'}
void main(){ vec2 q = crop.xy + v * crop.zw; vec4 c = vec4(grade(raw(q)), cut > .5 ? matte(q) : 1.); if (k > 0.) c = look(c, q); vec4 r = vec4(c.rgb * c.a, c.a);
 if (ol > 0. && hasM > .5) { float a = smoothstep(-ol - 1., -ol + 1., edge(q)); r += vec4(olc * a, a) * (1. - r.a); } o = r; }`;
function glStart() { gc = document.createElement('canvas'); gc.width = Math.round(W * PX); gc.height = Math.round(H * PX); gl = gc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) throw Error('this browser has no WebGL 2');
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error('look.js shader: ' + gl.getShaderInfoLog(x)); return x; };
  pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; out vec2 v; void main(){ v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0, 1); }')); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS(window.LOOK))); gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pg)); gl.useProgram(pg);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  for (const n of 'mip pic src crop pa pb sz hasM cut flip sat gain con ol k duo full time wb olc d0 d1'.split(' ')) U[n] = gl.getUniformLocation(pg, n); }
const v3 = (h) => hex(h).map((v) => v / 255);
// foot(clip, frame, x, y, w, h, o): o = { cut: use the mask, src: [x,y,w,h] part of the picture (0..1), flip, sat, gain, con, wb: [r,g,b],
//   duo: [dark, light], duoK, ol: outline width, olc: its colour, k: strength of look() in look.js, a: [4 numbers], b: [4 numbers] for it, t }
function foot(name, i, x, y, w, h, o = {}) { named('clip:' + name, x + w / 2, y + h / 2, () => _foot(name, i, x, y, w, h, o)); }
function _foot(name, i, x, y, w, h, o) { const C = CL[name]; if (!C) throw Error('no clip called ' + name); i = cl(Math.floor(i), 0, C.n - 1); if (w <= 0 || h <= 0) return;
  // only the part inside the frame is filtered, at the size it is really shown
  const T = c.getTransform(), S = DRY ? 1 : PX, z = Math.hypot(T.a, T.b); let a0 = 0, b0 = 0, a1 = 1, b1 = 1;
  if (!_strip && !T.b && !T.c && T.a > 0 && T.d > 0) { a0 = cl((-T.e / T.a - x) / w); a1 = cl(((W * S - T.e) / T.a - x) / w); b0 = cl((-T.f / T.d - y) / h); b1 = cl(((H * S - T.f) / T.d - y) / h); if (a1 <= a0 || b1 <= b0) return; }
  if (DRY) { if (!want.has(name)) want.set(name, new Set()); want.get(name).add(i); return; }
  const bm = C.get(i); if (!bm) return; const vw = w * (a1 - a0), vh = h * (b1 - b0), pw = Math.max(1, Math.min(gc.width, Math.round(vw * z))), ph = Math.max(1, Math.min(gc.height, Math.round(vh * z))), src = o.src || [0, 0, 1, 1];
  let e = tex.get(name); if (!e) { e = { t: gl.createTexture(), bm: null }; tex.set(name, e); } gl.bindTexture(gl.TEXTURE_2D, e.t);
  if (e.bm !== bm) { e.bm = bm; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bm); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  gl.viewport(0, gc.height - ph, pw, ph); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, gc.height - ph, pw, ph); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const f = (n, v) => gl.uniform1f(U[n], v); gl.uniform4f(U.src, ...src); gl.uniform4f(U.crop, a0, b0, a1 - a0, b1 - b0); gl.uniform2f(U.sz, w, h); f('hasM', C.m ? 1 : 0); f('cut', o.cut ? 1 : 0); f('flip', o.flip ? 1 : 0); f('sat', o.sat ?? 1); f('gain', o.gain ?? 0); f('con', o.con ?? 1); f('ol', o.ol || 0); f('k', o.k || 0); f('full', w / src[2]); f('time', o.t || 0); f('mip', Math.max(0, Math.log2(C.w * src[2] / (w * z)))); gl.uniform2f(U.pic, C.w, C.h); gl.uniform3f(U.wb, ...(o.wb || [1, 1, 1])); gl.uniform3f(U.olc, ...v3(o.olc || '#FFFFFF'));
  f('duo', o.duo ? o.duoK ?? 1 : 0); gl.uniform3f(U.d0, ...v3(o.duo ? o.duo[0] : '#000000')); gl.uniform3f(U.d1, ...v3(o.duo ? o.duo[1] : '#FFFFFF')); gl.uniform4f(U.pa, ...(o.a || [0, 0, 0, 0])); gl.uniform4f(U.pb, ...(o.b || [0, 0, 0, 0]));
  gl.drawArrays(gl.TRIANGLES, 0, 3); c.drawImage(gc, 0, 0, pw, ph, x + a0 * w, y + b0 * h, vw, vh); }
// footFill: the clip fills a box, cropped, never stretched. footStand: a cut-out person or thing standing on the line y, w wide
const footFill = (n, i, x, y, w, h, o = {}) => { const C = CL[n], a = C.w / C.h, b = w / h, [fx, fy] = o.focus || [.5, .5], s = a > b ? [0, 0, b / a, 1] : [0, 0, 1, a / b]; s[0] = (1 - s[2]) * fx; s[1] = (1 - s[3]) * fy; foot(n, i, x, y, w, h, { ...o, src: s }); };
const footStand = (n, i, x, y, w, o = {}) => { const C = CL[n], h = w * C.h / C.w; foot(n, i, x - w / 2, y - h, w, h, { cut: 1, ...o }); };

// ---- running it ---------------------------------------------------------------------------------------------------------
const _dry = document.createElement('canvas').getContext('2d'); _dry.canvas.width = _dry.canvas.height = 2;
function wants(t) { const c0 = c; c = _dry; DRY = true; want = new Map(); _now = cl(t, 0, DUR - 1e-4); try { c.save(); draw(_now); c.restore(); } finally { DRY = false; c = c0; TEXT.length = 0; } return want; }  // Map clip -> Set of frames
async function prep(t) { const m = wants(t), L = []; for (const [n, s] of m) for (const i of s) L.push(CL[n].load(i).p); await Promise.all(L); for (const n in CL) { const s = m.get(n); if (!s) { if (CL[n].k.size > 8) CL[n].trim(new Set()); } else if (CL[n].k.size > s.size + 8) CL[n].trim(s); } }
let _main; function paint(t) { c = _main; missed = []; TEXT.length = 0; c.setTransform(PX, 0, 0, PX, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000000'; c.fillRect(0, 0, W, H); c.save(); _now = cl(t, 0, DUR - 1e-4); draw(_now); c.restore(); if (gl && gl.isContextLost()) throw Error('the graphics context was lost'); }
async function kitStart(canvas, { man, asset, frame }) { _main = canvas.getContext('2d'); PX = canvas.width / W; _src = frame; c = _main;
  await Promise.all([...(FILM.fonts || []).map(async (f) => { const x = new FontFace(f.name, `url("${asset(f.file)}")`, { weight: f.weight || '400' }); await x.load(); document.fonts.add(x); }),
    ...Object.entries(FILM.images || {}).map(async ([n, f]) => { const im = new Image(); im.src = asset(f); await im.decode(); IM[n] = im; })]);
  for (const n in man) CL[n] = new Clip(n, man[n]); if (Object.keys(man).length) glStart(); if (typeof start === 'function') await start(); }
