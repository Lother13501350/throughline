// Small readers for text that somebody else wrote. A pattern that looks for an end which never comes tries every start again,
// and a broken file then takes minutes; these go through a text once.

// what stands between two marks is taken out; one that is never closed runs to the end
export const without = (t, open, close) => { let out = '', i = 0; for (let a; (a = t.indexOf(open, i)) >= 0;) { out += t.slice(i, a) + ' '; const z = t.indexOf(close, a + open.length); if (z < 0) return out; i = z + close.length; } return out + t.slice(i); };
// where the tag that begins at `a` ends: a > inside quotes ends nothing. -1: it does not
export function tagEnd(t, a, most = Infinity) { let q = ''; for (let i = a + 1, z = Math.min(t.length, a + most); i < z; i++) { const c = t[i]; if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '>') return i; } return -1; }
const attributes = (tag) => Object.fromEntries([...tag.matchAll(/(?<![\w:-])([\w:-]{1,60})\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/g)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4]]));
// every <link …> or <meta …>, as its attributes
export function tagsOf(t, name) { const L = [], re = new RegExp(`<${name}(?=[\\s/>])`, 'gi'); for (let m; (m = re.exec(t)) && L.length < 2000;) { const z = tagEnd(t, m.index, 6000); if (z < 0) continue; L.push(attributes(t.slice(m.index, z + 1))); re.lastIndex = z; } return L; }
// the inside of every <style>, and the text without them
export function styles(t) { const css = []; let out = '', i = 0; const re = /<style(?=[\s>])/gi, end = /<\/style\s*>/gi; for (let m; (m = re.exec(t));) { const z = tagEnd(t, m.index, 3000); if (z < 0) continue; end.lastIndex = z; const e = end.exec(t); if (!e) break; css.push(t.slice(z + 1, e.index)); out += t.slice(i, m.index) + ' '; i = re.lastIndex = e.index + e[0].length; } return { css, rest: out + t.slice(i) }; }
// addresses in a stylesheet become a plain word: they may hold ; and {}, which end nothing. keep: the ones that may stay
export function noAddress(t, keep = () => false) { let out = '', i = 0; const re = /url\(\s*/gi; for (let m; (m = re.exec(t));) { const a = m.index + m[0].length, q = /["']/.test(t[a] ?? '') ? t[a] : '', shut = q ? t.indexOf(q, a + 1) : a, z = shut < 0 ? -1 : t.indexOf(')', shut); if (z < 0) return out + t.slice(i, m.index) + 'none'; out += t.slice(i, m.index) + (keep(t.slice(q ? a + 1 : a, q ? shut : z).trim()) ? t.slice(m.index, z + 1) : 'none'); i = re.lastIndex = z + 1; } return out + t.slice(i); }

// A drawing from somewhere else is a picture and nothing more. Only what draws is copied over: no script, nothing that acts, and
// no address that leads out of the file. '' where it is not a whole drawing.
const DRAWS = new Set('svg g defs path circle rect ellipse line polygon polyline text tspan textPath title desc use symbol clipPath mask pattern linearGradient radialGradient stop filter style image'.split(' '));
const inFile = (v) => /^#/.test(v) || /^data:image\/(png|jpe?g|webp);/i.test(v), escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// what the letters mean, so that an address written as &#117;rl( is seen for what it is
const plain = (s) => s.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|(amp|lt|gt|quot|apos));/gi, (_, d, x, n) => { if (n) return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[n.toLowerCase()]; const c = d ? +d : parseInt(x, 16); return c > 31 && c < 0x110000 ? String.fromCodePoint(c) : ' '; });
// a style that hides its letters behind \ or names an address without url() is not worth the risk
const css = (t) => (/\\|image-set\(|\bsrc\(/i.test(t) ? '' : noAddress(t, inFile).replace(/@import[^;]*;?/gi, ' '));
export function harmless(svg) {
  const low = svg.toLowerCase(); let out = '', i = 0, off = '', deep = 0, isStyle = false, sheet = ''; const say = (t) => { if (off) return; if (isStyle) sheet += t; else out += escape(t); }, past = (mark, a) => { const z = svg.indexOf(mark, a); return z < 0 ? svg.length : z + mark.length; };
  while (i < svg.length) {
    const a = svg.indexOf('<', i); if (a < 0) break; say(plain(svg.slice(i, a)));
    if (svg.startsWith('<!--', a)) { i = past('-->', a); continue; } if (svg.startsWith('<?', a)) { i = past('?>', a); continue; } if (svg.startsWith('<![CDATA[', a)) { i = past(']]>', a); say(svg.slice(a + 9, i - 3)); continue; }
    if (svg[a + 1] === '!') { const z = tagEnd(svg, a), s = svg.indexOf('[', a); i = z < 0 ? svg.length : s > 0 && s < z ? past('>', past(']', s)) : z + 1; continue; }
    const z = tagEnd(svg, a); if (z < 0) break; i = z + 1; const m = /^<(\/?)([A-Za-z][\w:.-]*)/.exec(svg.slice(a, a + 80)); if (!m) continue; const [, close, name] = m, lower = name.toLowerCase(), alone = svg[z - 1] === '/';
    if (isStyle && !(close && name === 'style')) continue; if (off) { if (lower === off) deep += close ? -1 : alone ? 0 : 1; if (!deep) off = ''; continue; }
    if (!DRAWS.has(name) && !/^fe[A-Z][A-Za-z]*$/.test(name)) { if (close || alone) continue; off = lower; deep = 1; if (lower === 'script') { const e = low.indexOf('</script', i); i = e < 0 ? svg.length : e; } continue; }
    if (close) { if (name === 'style') { isStyle = false; out += escape(css(sheet)); sheet = ''; } out += `</${name}>`; continue; }
    let tag = `<${name}`; if (name === 'svg') tag += ' xmlns="http://www.w3.org/2000/svg"' + (/xlink:href/.test(svg) && !/<svg/.test(out) ? ' xmlns:xlink="http://www.w3.org/1999/xlink"' : '');
    for (const [, k, x, y] of svg.slice(a + name.length + 1, z).matchAll(/(?<![\w:.-])([A-Za-z_][\w:.-]{0,60})\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) { const v = plain(x ?? y), isLink = /^(xlink:)?href$/i.test(k); if (/^on/i.test(k) || (/:|^xmlns/.test(k) && !isLink) || (isLink && !inFile(v.trim()))) continue; tag += ` ${k}="${escape(isLink ? v.trim() : css(v)).replace(/"/g, '&quot;')}"`; }
    out += tag + (alone ? '/>' : '>'); if (name === 'style' && !alone) isStyle = true;
  }
  return /<svg[\s>][\s\S]*<\/svg>\s*$/.test(out) ? out.trim() : '';
}
