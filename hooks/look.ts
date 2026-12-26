// How the button and its panel look: colours, the small drawings, and the numbers written as code.
export const NIGHT = '#0C0C0E', INK = '#F3F2EE', MUTED = '#8E8E93', LINE = '#3A3A40', ORANGE = '#FF4A1C', ORANGE_LIT = '#FF6A42'

const svg = (w: number, h: number, inside: string, more = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${more}>${inside}</svg>`

// While a film is being made the red dot blinks like a REC light and the corners breathe, on Motiarc's half-second
// beat; for a person who asked for less motion they rest. A moving drawing sits in a frame of its own, so on the
// dark ground it brings that ground along.
const live = (d: number) =>
  `<style>.r{animation:r 1s steps(1) infinite}.a,.b,.c,.d{animation:m .5s cubic-bezier(.65,0,.35,1) infinite alternate}.a{--x:-${d}px;--y:-${d}px}.b{--x:${d}px;--y:-${d}px}.c{--x:${d}px;--y:${d}px}.d{--x:-${d}px;--y:${d}px}@keyframes r{50%{opacity:.15}}@keyframes m{to{transform:translate(var(--x),var(--y))}}@media (prefers-reduced-motion:reduce){.r,.a,.b,.c,.d{animation:none}}</style>`
const under = (w: number, h: number, ground?: string) => (ground ? `<rect width="${w}" height="${h}" fill="${ground}"/>` : '')

// Motiarc's mark, from its official file: camera corners around the red dot. On a film's colour it is all in one `ink`.
export const mark = (isLive: boolean, ground?: string, ink?: string): string =>
  svg(1250.2, 1250.2, `${isLive ? live(100) + under(1250.2, 1250.2, ground) : ''}<g fill="none" stroke="${ink ?? INK}" stroke-width="105.9" stroke-linecap="square"><path class="a" d="M173.9 476.4V173.9H476.4"/><path class="b" d="M773.8 173.9H1076.3V476.4"/><path class="c" d="M1076.3 773.8V1076.3H773.8"/><path class="d" d="M476.4 1076.3H173.9V773.8"/></g><circle class="r" cx="625.1" cy="625.1" r="156.3" fill="${ink ?? ORANGE}"/>`)
// The dot alone, before the step's name.
export const REC = svg(10, 10, `${live(0)}${under(10, 10, NIGHT)}<circle class="r" cx="5" cy="5" r="4" fill="${ORANGE}"/>`)
// The play button over the picture once there is a preview.
export const PLAY = svg(44, 44, `<circle cx="22" cy="22" r="21" fill="#fff"/><path d="M17.5 13.5v17L32 22z" fill="${NIGHT}"/>`)
export const PANEL_ICON = svg(24, 24, `<rect x=".5" y=".5" width="23" height="23" rx="11.5" fill="${NIGHT}" stroke="${LINE}"/><rect x="7" y="7.5" width="10" height="9" rx="1.5" fill="none" stroke="${INK}"/><path d="M13.5 7.5v9" stroke="${INK}"/>`)
// The place of the picture before there is one; while the film is being made, a camera that is recording.
export const emptyFrame = (isLive: boolean, ground?: string): string =>
  svg(320, 180, `<defs><pattern id="d" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="#2E2E34"/></pattern></defs>${isLive ? live(4) + under(320, 180, ground) : ''}<rect width="320" height="180" rx="6" fill="#000"/><rect width="320" height="180" rx="6" fill="url(#d)"/><g fill="none" stroke="${INK}" stroke-width="1.6" opacity=".8"><path class="a" d="M12 32V12h20"/><path class="b" d="M288 12h20v20"/><path class="c" d="M308 148v20h-20"/><path class="d" d="M32 168H12v-20"/></g>${isLive ? `<circle class="r" cx="160" cy="90" r="10" fill="${ORANGE}"/>` : ''}`)

// Eleven steps as a ruler, the playhead on the one the film is at; at step 0 only the ruler.
export const ruler = (step: number): string => {
  const w = 240, h = 12, x = 1 + ((step - 0.5) * (w - 2)) / 11
  const ticks = Array.from({ length: 45 }, (_, k) => `<path d="M${(1 + (k * (w - 2)) / 44).toFixed(1)} ${k % 4 ? 8 : 5}V${h}" stroke="${k % 4 ? '#6A6A70' : MUTED}"/>`).join('')
  if (!step) return svg(w, h, ticks)
  return svg(w, h, `${ticks}<path d="M1 ${h - 0.75}H${x.toFixed(1)}" stroke="${ORANGE}" stroke-width="1.5"/><path d="M${x.toFixed(1)} 0V${h}" stroke="${ORANGE}" stroke-width="1.5"/><path d="M${(x - 3.5).toFixed(1)} 0h7l-3.5 4z" fill="${ORANGE}"/>`)
}
export const rulerText = (step: number): string => `${'━'.repeat(step)}${'┄'.repeat(11 - step)} ${step}/11`

export const code = (step: number): string => `S${String(step).padStart(2, '0')}`
export const clock = (seconds: number): string => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

// ── a brand's folder ──
export const HAIR = '#1E1E22', LIT = '#FF6A42'
const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const isHex = (s: string | undefined): s is string => /^#[0-9A-F]{6}$/i.test(s ?? '')
const parts = (hex: string): number[] => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16))
const light = (hex: string): number => {
  const [r = 0, g = 0, b = 0] = parts(hex).map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contrast = (a: string, b: string): number => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05)

// The colours a folder is drawn in. A brand names its colours as it likes: "Background", "主色". Without such a name
// the largest is the ground, the next one the main colour, and text is what reads best on the ground.
export type Palette = { ground: string; main: string; ink: string; all: string[] }
export function palette(colours: { hex: string; name?: string; share?: number }[]): Palette | undefined {
  const all = colours.filter((c) => isHex(c.hex)).sort((a, b) => (b.share ?? 0) - (a.share ?? 0))
  const called = (re: RegExp) => all.find((c) => re.test(c.name ?? ''))?.hex
  const ground = called(/\bback|(?<!fore)ground|\bbg\b|背景|底/i) ?? all[0]?.hex
  if (!ground) return undefined
  const rest = all.map((c) => c.hex).filter((h) => h !== ground)
  const ink = called(/\btext(?!ure)|\bink\b|foreground|文字|字色/i) ?? [...rest, '#FFFFFF', '#111111'].sort((a, b) => contrast(b, ground) - contrast(a, ground))[0] ?? INK
  return { ground, main: called(/\bmain|primary|主/i) ?? rest.find((h) => h !== ink) ?? ink, ink, all: all.map((c) => c.hex) }
}

export type Cover = { name: string; line: string; colours?: Palette; logo?: string; papers: (string | undefined)[] }
const shade = (hex: string, k: number): string => `#${parts(hex).map((x) => Math.round(x * k).toString(16).padStart(2, '0')).join('')}`
// A folder of a dark brand would vanish on the dark panel: it is lifted a little and wears the main colour on its tab.
const cloth = (c: Cover) => {
  const p = c.colours
  if (!p) return { front: '#26262B', back: '#1A1A1E', tab: '#3A3A40', lip: '#3A3A40', ink: MUTED, a: '#34343A', b: '#2C2C32' }
  if (light(p.ground) < 0.02) return { front: '#1E1E24', back: '#2A2A31', tab: p.main, lip: p.main, ink: INK, a: p.main, b: '#3A3A42' }
  return { front: p.ground, back: shade(p.ground, 0.74), tab: shade(p.ground, 0.74), lip: '#FFFFFF66', ink: contrast(p.ink, p.ground) > 2 ? p.ink : '#111111', a: p.main, b: p.ink }
}
// The front of a folder, seen straight on or tilted towards the viewer: then its upper edge is wider by `s` on each side.
// Always the same commands, so that one shape can turn into the other.
const lid = (w: number, top: number, bottom: number, s: number, r: number, R: number): string =>
  `M${-s} ${top + r}Q${-s} ${top} ${r - s} ${top}L${w + s - r} ${top}Q${w + s} ${top} ${w + s} ${top + r}L${(w + (s * R) / (bottom - top)).toFixed(2)} ${bottom - R}Q${w} ${bottom} ${w - R} ${bottom}L${R} ${bottom}Q0 ${bottom} ${((-s * R) / (bottom - top)).toFixed(2)} ${bottom - R}Z`
const picture = (data: string, x: number, y: number, w: number, h: number, more: string) => `<image href="data:image/${data.startsWith('/9j/') ? 'jpeg' : 'png'};base64,${data}" x="${x}" y="${y}" width="${w}" height="${h}" ${more}/>`
// the logo in the middle of a front, else the name
const badge = (c: Cover, ink: string, x: number, y: number, size: number, room: number): string => {
  if (c.logo) return picture(c.logo, x - room / 2, y - size / 2, room, size, 'preserveAspectRatio="xMidYMid meet"')
  const letters = [...c.name], name = letters.length > 16 ? `${letters.slice(0, 15).join('').trim()}…` : c.name
  return `<text x="${x}" y="${y}" fill="${ink}" font-family="Geist,'Helvetica Neue',Arial,'Noto Sans TC','PingFang TC',sans-serif" font-size="${Math.min(size * 0.5, room / (wide(name) * 0.62)).toFixed(1)}" font-weight="700" text-anchor="middle" dominant-baseline="central">${esc(name)}</text>`
}
// how much room a text takes, in letters: a Chinese character is as wide as two of ours
const wide = (s: string): number => [...s].reduce((n, ch) => n + (ch.charCodeAt(0) > 0x2e7f ? 1.75 : 1), 0) || 1
const EASE = 'cubic-bezier(.2,.9,.2,1)', CALM = '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'

// One folder on the shelf. Under the pointer its papers come up and the front tilts; `shut` plays it closing once.
export const folder = (c: Cover, pose: 'rest' | 'lift' | 'shut', { ground, papers = true }: { ground?: string; papers?: boolean } = {}): string => {
  const k = cloth(c), up = pose === 'lift', rest = lid(176, 46, 132, 0, 10, 12), face = up ? lid(176, 44.4, 132, 5, 10, 12) : rest
  const paper = (n: 0 | 1, x: number, y: number, turn: number, more: number, fill: string) => {
    const at = y - (up ? more : 0), pic = c.papers[n]
    return `<g class="q${n}"><g transform="rotate(${turn} ${x + 49} ${at + 35})"><clipPath id="c${n}"><rect x="${x}" y="${at}" width="98" height="70" rx="6"/></clipPath><rect x="${x}" y="${at}" width="98" height="70" rx="6" fill="${fill}"/>${pic ? picture(pic, x, at, 98, 70, `clip-path="url(#c${n})" preserveAspectRatio="xMidYMid slice"`) : ''}<rect x="${x}" y="${at}" width="98" height="70" rx="6" fill="none" stroke="#000" stroke-opacity=".28"/></g></g>`
  }
  const style = pose === 'shut' ? `<style>.q0,.q1{transform-box:fill-box;transform-origin:50% 50%}.q0{animation:a .42s cubic-bezier(.5,0,.2,1)}.q1{animation:b .42s cubic-bezier(.5,0,.2,1)}.face{animation:f .42s cubic-bezier(.5,0,.2,1)}.on{animation:o .42s}@keyframes a{from{transform:translateY(-26px) rotate(-4deg)}}@keyframes b{from{transform:translateY(-30px) rotate(4deg)}}@keyframes f{from{d:path("${lid(176, 66, 132, 10, 10, 12)}")}}@keyframes o{0%,55%{opacity:0}}${CALM}</style>` : ''
  return svg(188, 150, `${style}${ground ? `<rect x="-6" y="-16" width="188" height="150" fill="${ground}"/>` : ''}<path d="M0 40V20Q0 12 8 12H64Q72 12 72 20V40Z" fill="${k.tab}"/><path d="M0 24H164Q176 24 176 36V120Q176 132 164 132H12Q0 132 0 120Z" fill="${k.back}"/>${papers ? paper(0, 16, 10, up ? -8 : -6, 9, k.a) + paper(1, 62, 6, up ? 7 : 5, 12, k.b) : ''}<path class="face" d="${face}" fill="${k.front}"/><g class="on"><path d="M${up ? 5 : 10} ${up ? 45.2 : 46.8}H${up ? 171 : 166}" stroke="${k.lip}" stroke-width="1.6"/>${badge(c, k.ink, 88, 89, 46, 120)}</g>`).replace('viewBox="0 0 188 150"', 'viewBox="-6 -16 188 150"')
}
export const newFolder = (): string =>
  svg(188, 150, `<g fill="none" stroke="#4A4A52" stroke-width="1.5" stroke-dasharray="5 5"><path d="M1 24V20Q1 12 9 12H64Q72 12 72 24H164Q175 24 175 36V120Q175 131 164 131H12Q1 131 1 120Z"/></g><path d="M88 70v20M78 80h20" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`).replace('viewBox="0 0 188 150"', 'viewBox="-6 -16 188 150"')
// what the pointer presses over a drawing that moves
export const glass = (w: number, h: number): string => svg(w, h, `<rect width="${w}" height="${h}" fill="#000" fill-opacity="0"/>`)

// a text in at most `most` lines of `room` letters; what does not fit ends in "…"
function lines(s: string, room: number, most: number): string[] {
  const out: string[] = ['']
  for (const word of s.match(/[⺀-￿]|[^\s⺀-￿]+\s*|\s+/g) ?? []) {
    const last = out[out.length - 1] ?? ''
    if (last && wide((last + word).trimEnd()) > room) out.push(word)
    else out[out.length - 1] = last + word
  }
  const cut = out.map((l) => l.trim()).filter(Boolean)
  return cut.length > most ? [...cut.slice(0, most - 1), `${cut[most - 1]}…`] : cut
}

// The open folder: its papers have come out, the logo on the main colour and a title card on the ground, and its front lies
// towards the viewer. `isOpening` plays how it opens, once.
export const openFolder = (c: Cover, isOpening = true): string => {
  const k = cloth(c), p = c.colours ?? { ground: '#26262B', main: ORANGE, ink: INK, all: [] }
  const dark = light(p.ground) < 0.05 ? ' stroke="#3A3A40"' : ' stroke="#000" stroke-opacity=".22"'
  const say = lines(c.line || c.name, 16, 3), top = 84 - say.length * 13
  const card = (n: 1 | 2, x: number, y: number, turn: number, fill: string, inside: string) => `<g class="p${n}"><g class="h"><g transform="rotate(${turn} ${x + 119} ${y + 75}) translate(${x} ${y})"><rect width="238" height="150" rx="9" fill="${fill}"${dark}/>${inside}</g></g></g>`
  const text = say.map((l, i) => `<text x="28" y="${top + i * 27}" fill="${contrast(p.ink, p.ground) > 1.5 ? p.ink : k.ink}">${esc(l)}${i === say.length - 1 ? `<tspan dx="7" fill="${p.main}">●</tspan>` : ''}</text>`).join('')
  const squares = p.all.filter((h) => h !== p.ground).slice(0, 5).map((h, i) => `<rect x="${28 + i * 18}" y="112" width="12" height="12" fill="${h}"/>`).join('')
  const style = `<style>.p1,.p2,.h{transform-box:fill-box;transform-origin:50% 50%}.h{transition:transform .3s ${EASE}}.h:hover{transform:translateY(-9px)}${isOpening ? `.p1{animation:a .52s ${EASE}}.p2{animation:b .52s .05s ${EASE} backwards}.face{animation:f .46s cubic-bezier(.3,.9,.3,1)}.on{animation:o .46s}@keyframes a{from{transform:translate(26px,104px) rotate(5deg) scale(.8)}}@keyframes b{from{transform:translate(-30px,84px) rotate(-4deg) scale(.8)}}@keyframes f{from{d:path("${lid(300, 142, 288, 0, 16, 20)}")}}@keyframes o{0%,40%{opacity:0}}` : ''}${CALM}</style>`
  return svg(332, 292, `${style}<rect x="-16" width="332" height="292" fill="${NIGHT}"/><path d="M0 120V88Q0 74 14 74H109Q123 74 123 88V120Z" fill="${k.tab}"/><path d="M0 95H280Q300 95 300 115V268Q300 288 280 288H20Q0 288 0 268Z" fill="${k.back}"/>${card(1, 0, 22, -5, p.main, c.logo ? picture(c.logo, 14, 14, 42, 42, 'preserveAspectRatio="xMinYMin meet"') : '')}${card(2, 60, 42, 4, p.ground, `<g font-family="Geist,'Helvetica Neue',Arial,'Noto Sans TC','PingFang TC',sans-serif" font-size="21" font-weight="800" letter-spacing="-.3">${text}</g>${squares}`)}<path class="face" d="${lid(300, 177, 288, 14.6, 16, 20)}" fill="${k.front}"/><g class="on"><path d="M2 178H298" stroke="${k.lip}" stroke-width="1.6"/><g transform="translate(0 232) scale(1 .76)">${badge(c, k.ink, 150, 0, 72, 210)}</g></g>`).replace('viewBox="0 0 332 292"', 'viewBox="-16 0 332 292"')
}
// the logo on the brand's own ground, on black and on white
export const threeGrounds = (c: Cover): string =>
  svg(300, 78, [c.colours?.ground ?? '#26262B', '#000000', '#FFFFFF'].map((g, i) => `<rect x="${i * 102.5 + 0.5}" y=".5" width="94" height="77" fill="${g}" stroke="#2A2A2E"/>${badge(c, light(g) > 0.4 ? '#111111' : INK, i * 102.5 + 47.5, 39, 40, 76)}`).join(''))
// a word set in the brand's typeface, where this computer has it
export const sample = (family: string, weight: string): string =>
  svg(130, 62, `<text x="0" y="48" fill="${INK}" font-family="'${esc(family.replace(/['"\\]/g, ''))}',sans-serif" font-weight="${/^\d+$/.test(weight) ? weight : /black|heavy/i.test(weight) ? 900 : /bold/i.test(weight) ? 700 : /light/i.test(weight) ? 300 : 500}" font-size="50" letter-spacing="-1">Aa</text>`)

// ── what was read out of a project or a site ──
const LETTERS = "Geist,'Helvetica Neue',Arial,'Noto Sans TC','PingFang TC',sans-serif"
// how many colours there are, as large as the panel allows
export const bigNumber = (n: number): string => svg(String(n).length * 44 + 4, 62, `<text x="-3" y="57" fill="${INK}" font-family="${LETTERS}" font-size="76" font-weight="500" letter-spacing="-3">${n}</text>`)
// Many colours become one: the squares slide into the large one, which grows and gets its name. Played once.
export const gather = (hex: string, name: string, all: string[], isPlaying: boolean): string => {
  const chips = isPlaying ? all.slice(0, 18).map((h, i) => `<rect class="c" x="${78 + (i % 9) * 24}" y="${4 + Math.floor(i / 9) * 30}" width="21" height="21" fill="${h}"/>`).join('') : ''
  const style = isPlaying ? `<style>.w{transform-origin:0 0;animation:w .45s cubic-bezier(.65,0,.35,1)}.c{animation:c .45s cubic-bezier(.65,0,.35,1) forwards}.n{animation:n .42s .12s backwards}@keyframes w{from{transform:scaleX(.372)}}@keyframes c{to{transform:translateX(-70px);opacity:0}}@keyframes n{0%,40%{opacity:0}}@media (prefers-reduced-motion:reduce){.w,.n{animation:none}.c{display:none}}</style>` : ''
  const edge = isHex(hex) && contrast(hex, NIGHT) < 1.3 ? ` stroke="${LINE}"` : ''
  return svg(300, 60, `${style}<rect width="300" height="60" fill="${NIGHT}"/>${chips}<rect class="w" x=".5" y=".5" width="171" height="59" fill="${isHex(hex) ? hex : LINE}"${edge}/><g class="n" font-family="${LETTERS}"><text x="186" y="26" fill="${INK}" font-size="14" font-weight="600">${esc(name)}</text><text x="186" y="46" fill="${MUTED}" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="13">${esc(hex)}</text></g>`)
}
// a logo on the brand's own ground
export const plate = (png: string, ground: string, w: number, h: number): string =>
  svg(w, h, `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" fill="${isHex(ground) ? ground : NIGHT}" stroke="${LINE}"/>${picture(png, 6, 6, w - 12, h - 12, 'preserveAspectRatio="xMidYMid meet"')}`)

// ── the built-in style ──
export type Rule = 'black' | 'sans' | 'scifi' | 'prices' | 'interface'
// What each rule of the built-in style is about, in one picture; one that is turned off has faded.
export const rule = (k: Rule, isOn: boolean): string => {
  const strike = (d: string) => `<path d="${d}" stroke="${ORANGE}" stroke-width="2"/>`
  const window = (x: number) => `<g transform="translate(${x} 16)"><rect x=".5" y=".5" width="47" height="55" fill="#17171A" stroke="#55555C"/><path d="M7 9.5h21" stroke="${MUTED}" stroke-width="5"/><path d="M7 24h34" stroke="${MUTED}" stroke-width="14"/><path d="M7 40h14" stroke="${ORANGE}" stroke-width="8"/></g>`
  const inside = {
    black: `<path d="M150 0h150v88H150z" fill="#1C1C24"/><text x="20" y="72" fill="${INK}" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="12">#000000</text>${strike('M150 88L300 0')}`,
    sans: `<text x="72" y="63" text-anchor="middle" fill="${INK}" font-family="'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif" font-size="52" font-weight="900">字體</text>`,
    scifi: `<g fill="none" stroke="#4FD8FF"><circle cx="72" cy="44" r="14"/><circle cx="72" cy="44" r="24" stroke-dasharray="6 4"/><circle cx="72" cy="44" r="34" stroke-dasharray="20 8"/><path d="M4 44h28M112 44h28M72 2v10M72 76v10"/></g>${strike('M0 88L144 0')}`,
    prices: `<text x="72" y="55" text-anchor="middle" fill="${INK}" font-family="'Archivo Black','Arial Black',${LETTERS}" font-size="30" font-weight="900">NT$</text>${strike('M0 88L144 0')}`,
    interface: `${window(18)}${window(78)}<text x="72" y="49" text-anchor="middle" fill="${INK}" font-family="${LETTERS}" font-size="14">=</text>`,
  }[k]
  const w = k === 'black' ? 300 : 144
  return svg(w, 88, `<rect width="${w}" height="88" fill="#000"/><g${isOn ? '' : ' opacity=".28"'}>${inside}</g>`)
}

// ── the library ──
// The colour of a film as a ground: what is written on it, the same a little quieter, as quiet as it stays easy to read, a button
// under the pointer, and a thin line.
export type Hue = { ground: string; ink: string; quiet: string; lit: string; line: string }
export function hue(colour: string): Hue {
  const ground = isHex(colour) ? colour : '#222222', ink = contrast(ground, '#FFFFFF') >= contrast(ground, '#111111') ? '#FFFFFF' : '#111111'
  const [a, b] = [parts(ink), parts(ground)]
  const mix = (k: number) => `#${a.map((x, i) => Math.round(x * k + (b[i] ?? 0) * (1 - k)).toString(16).padStart(2, '0')).join('')}`
  return { ground, ink, quiet: [0.72, 0.8, 0.88].map(mix).find((h) => contrast(h, ground) >= 4.5) ?? ink, lit: mix(0.88), line: mix(0.35) }
}
// A film's cover with round corners. A still of a wide film lies on the film's colour; without a picture, or with one too heavy for a
// drawing in the panel (131072 characters), the colour is there alone.
export const coverArt = (data: string | undefined, film: { colour: string; isStill: boolean }, w: number, h: number, r: number): string =>
  svg(w, h, `<clipPath id="r${w}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#r${w})"><rect width="${w}" height="${h}" fill="${isHex(film.colour) ? film.colour : LINE}"/>${data && data.length < 130_000 ? picture(data, 0, 0, w, h, `preserveAspectRatio="xMidYMid ${film.isStill ? 'meet' : 'slice'}"`) : ''}</g>`)
// the part of it that fits beside the words above the prompt: below its headline
export const coverStrip = (data: string | undefined, film: { colour: string; isStill: boolean }): string => {
  const h = film.isStill ? 60 : 190, y = (60 - h) * 0.62
  return svg(107, 60, `<rect width="107" height="60" fill="${isHex(film.colour) ? film.colour : LINE}"/>${data ? picture(data, 0, y, 107, h, 'preserveAspectRatio="xMidYMid slice"') : ''}`)
}
// A day without a film: an empty place with a plus, as large as a cover.
export const freePlace = (w: number, h: number, r: number): string =>
  svg(w, h, `<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="${r}" fill="none" stroke="#6A6A66" stroke-width="2.6" stroke-dasharray="8 7"/><path d="M${w / 2} ${h / 2 - 22}v44M${w / 2 - 22} ${h / 2}h44" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`)
// The day of the film at the top. It is drawn large and shrinks to the room beside the cover.
export const wideDate = (s: string, ink: string): string => {
  const size = Math.min(104, 320 / (wide(s) * 0.54)), h = Math.ceil(size * 0.98)
  return svg(320, h, `<text x="${(-size * 0.05).toFixed(1)}" y="${(size * 0.79).toFixed(1)}" fill="${ink}" font-family="${LETTERS}" font-size="${size.toFixed(1)}" font-weight="800" letter-spacing="${(-size * 0.035).toFixed(1)}">${esc(s)}</text>`)
}
export const bigDate = (s: string, ink = '#8E8E93'): string => svg(168, 42, `<text x="-2" y="34" fill="${ink}" font-family="${LETTERS}" font-size="${Math.min(38, 168 / (wide(s) * 0.57)).toFixed(1)}" font-weight="700" letter-spacing="-1.3">${esc(s)}</text>`)

// How many times as tall as wide a PNG is: 9/16 for a wide film. Its size stands in its first bytes.
export const tallness = (png: string): number => {
  const bits = [...png.slice(20, 32)].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.indexOf(c).toString(2).padStart(6, '0')).join('')
  const n = (byte: number) => parseInt(bits.slice(byte * 8, byte * 8 + 32), 2)
  return n(5) / n(1) || 9 / 16
}
