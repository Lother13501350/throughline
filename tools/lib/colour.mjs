// Colours as code writes them (#abc, rgb(), hsl(), oklch()), how far apart two of them look, and which few of a project's many are its brand.
const clip = (x) => Math.min(1, Math.max(0, x)), toHex = (rgb) => '#' + rgb.map((x) => Math.round(clip(x) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const parts = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), linear = (c) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4), curved = (c) => (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055);
// OKLab: equal steps in its numbers look like equal steps to the eye
export function lab(hex) { const [r, g, b] = parts(hex).map(linear), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; }
const fromLab = (L, a, b) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return toHex([4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map((x) => curved(clip(x)))); };
const fromHsl = (h, s, l) => { const f = (n) => { const k = (n + (((h % 360) + 360) % 360) / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return toHex([f(0), f(8), f(4)]); };
export const light = (hex) => { const [r, g, b] = parts(hex).map(linear); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => (Math.max(light(a), light(b)) + .05) / (Math.min(light(a), light(b)) + .05);
export const chroma = (hex) => { const [, a, b] = lab(hex); return Math.hypot(a, b); };
// the hue counts for more than the lightness: a pale and a deep green are one family, a pale green and a pale pink are two
export const apart = (x, y) => { const [a, b, c] = lab(x), [p, q, r] = lab(y); return .5 * (a - p) ** 2 + 4 * ((b - q) ** 2 + (c - r) ** 2); };

const HEX = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![0-9a-z_-])/i, CALL = /\b(rgb|hsl|oklch|oklab)a?\(\s*([^()]*)\)/i;
export const LITERAL = new RegExp(`${HEX.source}|${CALL.source}`, 'gi');
// One written colour as "#FF4A1C". What can hardly be seen through is no colour of its own: null. argb: the first two digits of eight are the opacity.
export function parse(s, argb = false) {
  let m = new RegExp(`^${HEX.source}$`, 'i').exec(s); if (m) { let h = m[1]; if (h.length < 6) h = [...h].map((c) => c + c).join(''); const a = h.length < 8 ? 'ff' : argb ? h.slice(0, 2) : h.slice(6); return parseInt(a, 16) < 128 ? null : '#' + (h.length < 8 ? h : argb ? h.slice(2) : h.slice(0, 6)).toUpperCase(); }
  m = new RegExp(`^${CALL.source}$`, 'i').exec(s); if (!m) return null;
  const v = m[2].split(/[\s,/]+/).filter(Boolean), n = (i, whole = 1) => (v[i] === 'none' ? 0 : /%$/.test(v[i]) ? parseFloat(v[i]) / 100 * whole : parseFloat(v[i])); if (v.length < 3 || v.slice(0, 4).some((_, i) => Number.isNaN(n(i))) || (v[3] !== undefined && n(3) < .5)) return null;
  switch (m[1].toLowerCase()) { case 'rgb': return toHex([0, 1, 2].map((i) => n(i, 255) / 255)); case 'hsl': return fromHsl(n(0), n(1), n(2)); case 'oklab': return fromLab(n(0), n(1, .4), n(2, .4)); default: { const h = n(2) * Math.PI / 180, c = n(1, .4); return fromLab(n(0), c * Math.cos(h), c * Math.sin(h)); } }
}

const GROUND = /^(app-?|page-?|site-?|body-?)?(bg|background|paper|canvas|page|base|ground|backdrop)(-?(color|default|page|base|primary|1|0))?$/, INK = /^(ink|text|fg|foreground|font|copy)(-?(color|default|primary|base|main|1))?$/, MAIN = /^(brand|primary|main|accent|cta|tint|theme)(-?(color|default|main|500|600))?$/;
const WARN = /(^|-)(error|err|danger|warn(ing)?|destructive|success|ok|info|alert)($|-)/;
const HUES = [[20, 'Pink'], [45, 'Red'], [75, 'Orange'], [112, 'Yellow'], [165, 'Green'], [215, 'Teal'], [285, 'Blue'], [325, 'Purple'], [361, 'Pink']];
const lookOf = (hex) => { const [L, a, b] = lab(hex), h = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360; return Math.hypot(a, b) < .03 ? (L > .85 ? 'Light' : L < .35 ? 'Dark' : 'Grey') : L > .88 && h > 45 && h < 112 ? 'Warm' : (L > .88 ? 'Pale ' : L < .35 ? 'Deep ' : '') + HUES.find(([to]) => h < to)[1].replace(/^./, (c) => (L > .88 || L < .35 ? c.toLowerCase() : c)); };

// From every colour that was seen to the few a film needs. seen: hex -> { w: how often, bg, fg: as a ground, as text, state: on warnings,
// logo, body: 'bg' | 'fg' of the page itself, names }. Each of the few keeps the colours that look like it, most used first.
export function families(seen, most = 5) {
  const all = [...seen].map(([hex, x]) => ({ hex, w: 0, bg: 0, fg: 0, state: 0, names: [], ...x })).sort((a, b) => b.w - a.w || (a.hex < b.hex ? -1 : 1)), named = (x, re) => x.names.some((n) => re.test(n));
  const isState = (x) => (named(x, WARN) || (x.state > 0 && x.state >= x.w * .6)) && !x.body && !named(x, MAIN) && chroma(x.hex) > .05, left = all.filter(isState), C = all.filter((x) => !isState(x)); if (!C.length) return { families: [], left: left.map((x) => x.hex), rest: [] };
  const best = (L, score) => L.reduce((top, x) => { const s = score(x); return s > (top?.s ?? 0) ? { x, s } : top; }, null)?.x, sum = C.reduce((n, x) => n + x.w, 0) || 1, picked = [];
  const pick = (x, name) => { if (x && !picked.some((p) => p.x === x)) picked.push({ x, name }); return x; }, far = (x) => Math.min(...picked.map((p) => apart(p.x.hex, x.hex)));
  const ground = pick(best(C, (x) => (x.body === 'bg' ? 3 * sum : 0) + (named(x, GROUND) ? sum : 0) + (x.bg || x.w * .1) + (x.logo ? sum * .02 : 0)), 'Background');
  pick(best(C.filter((x) => x !== ground && contrast(x.hex, ground.hex) >= 4.5), (x) => ((x.body === 'fg' ? 3 * sum : 0) + (named(x, INK) ? sum : 0) + (x.fg || x.w * .1)) * Math.min(contrast(x.hex, ground.hex), 14) / (1 + 8 * chroma(x.hex))), 'Text');
  pick(best(C.filter((x) => chroma(x.hex) > .07 && far(x) > .01), (x) => ((x.logo ? sum * .08 : 0) + (named(x, MAIN) ? sum * .25 : 0) + x.w) * Math.min(chroma(x.hex), .2)), 'Main');
  // the rest by how much they are used and how much they add to what is there
  while (picked.length < most) { const x = best(C.filter((c) => far(c) > (chroma(c.hex) < .03 ? .03 : .012) && (c.logo || c.w >= sum * .005)), (c) => Math.sqrt(c.w || .5) * Math.min(far(c), .15) * (c.logo ? 2 : 1)); if (!x) break; pick(x); }
  const own = (x) => { const n = x.names.find((s) => /^[a-z]{3,12}$/.test(s) && !GROUND.test(s) && !INK.test(s) && !MAIN.test(s) && !/^(border|muted?|dim|faint|soft|strong|subtle|line|panel|card|surface|hover|focus|raised|sub|white|black|default|input|ring|fill|stroke|color|colour)$/.test(s)); return n ? n[0].toUpperCase() + n.slice(1) : lookOf(x.hex); };
  const used = new Set(), F = picked.map(({ x, name }) => { const base = name ?? own(x); let n = base; for (let i = 2; used.has(n); i++) n = `${base} ${i}`; used.add(n); return { name: n, hex: x.hex, all: [], bg: 0, w: 0 }; });
  // a colour goes to the one it looks like; a lone green belongs neither to white nor to orange, and is told apart
  const isStray = (x, f) => { if (x.hex === f.hex || chroma(x.hex) < .07) return false; const [, a, b] = lab(x.hex), [, c, d] = lab(f.hex); return chroma(f.hex) < chroma(x.hex) * .3 || (a * c + b * d) / (chroma(x.hex) * chroma(f.hex)) < .6; }, rest = [];
  const isDrawn = C.some((x) => x.area); for (const x of C) { const f = F.reduce((a, b) => (apart(b.hex, x.hex) < apart(a.hex, x.hex) ? b : a)); if (isStray(x, f)) { rest.push(x.hex); continue; } f.all.push(x.hex); f.bg += x.area ?? (isDrawn ? 0 : x.bg); f.w += x.w; }
  for (const f of F) f.all.sort((a, b) => (b === f.hex) - (a === f.hex));
  // how much of the screen each fills: by what lies behind things, with the page's own ground in front
  const share = F.map((f) => Math.max(f.bg + f.w * .15, .01)), top = Math.max(...share.slice(1), 0); if (share[0] < top * 1.5) share[0] = top * 1.5 || 1;
  return { families: F.map(({ name, hex, all }, i) => ({ name, hex, all, share: share[i] })), left: left.map((x) => x.hex), rest };
}
