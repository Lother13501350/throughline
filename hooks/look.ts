// How the button and its panel look: colours, the small drawings, and the numbers written as code.
export const NIGHT = '#0C0C0E', INK = '#F3F2EE', MUTED = '#8E8E93', LINE = '#3A3A40', ORANGE = '#FF4A1C', ORANGE_LIT = '#FF6A42'

const svg = (w: number, h: number, inside: string, more = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${more}>${inside}</svg>`

// While a film is being made the red dot blinks like a REC light and the corners breathe, on Motiarc's half-second
// beat; for a person who asked for less motion they rest. A moving drawing sits in a frame of its own, so on the
// dark ground it brings that ground along.
const live = (d: number) =>
  `<style>.r{animation:r 1s steps(1) infinite}.a,.b,.c,.d{animation:m .5s cubic-bezier(.65,0,.35,1) infinite alternate}.a{--x:-${d}px;--y:-${d}px}.b{--x:${d}px;--y:-${d}px}.c{--x:${d}px;--y:${d}px}.d{--x:-${d}px;--y:${d}px}@keyframes r{50%{opacity:.15}}@keyframes m{to{transform:translate(var(--x),var(--y))}}@media (prefers-reduced-motion:reduce){.r,.a,.b,.c,.d{animation:none}}</style>`
const under = (w: number, h: number, ground?: string) => (ground ? `<rect width="${w}" height="${h}" fill="${ground}"/>` : '')

// Motiarc's mark, from its official file: camera corners around the red dot.
export const mark = (isLive: boolean, ground?: string): string =>
  svg(1250.2, 1250.2, `${isLive ? live(100) + under(1250.2, 1250.2, ground) : ''}<g fill="none" stroke="${INK}" stroke-width="105.9" stroke-linecap="square"><path class="a" d="M173.9 476.4V173.9H476.4"/><path class="b" d="M773.8 173.9H1076.3V476.4"/><path class="c" d="M1076.3 773.8V1076.3H773.8"/><path class="d" d="M476.4 1076.3H173.9V773.8"/></g><circle class="r" cx="625.1" cy="625.1" r="156.3" fill="${ORANGE}"/>`)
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
