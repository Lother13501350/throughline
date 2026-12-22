// How the button and its panel look: colours, the small drawings, and the numbers written as code.
export const NIGHT = '#0C0C0E', INK = '#F3F2EE', MUTED = '#8E8E93', LINE = '#3A3A40', ORANGE = '#FF4A1C', ORANGE_LIT = '#FF6A42'

const svg = (w: number, h: number, inside: string, more = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${more}>${inside}</svg>`
const corners = (w: number, h: number, in_: number, arm: number) =>
  `M${in_} ${in_ + arm}V${in_}h${arm}M${w - in_ - arm} ${in_}H${w - in_}v${arm}M${w - in_} ${h - in_ - arm}V${h - in_}h-${arm}M${in_ + arm} ${h - in_}H${in_}v-${arm}`

// Camera corners with one line running through them.
export const MARK = svg(14, 14, `<path d="${corners(14, 14, 1, 3)}" fill="none" stroke="${INK}" stroke-width="1.2"/><path d="M3 7h8" stroke="${ORANGE}" stroke-width="1.6" stroke-linecap="round"/>`)
export const PANEL_ICON = svg(24, 24, `<rect x=".5" y=".5" width="23" height="23" rx="11.5" fill="${NIGHT}" stroke="${LINE}"/><rect x="7" y="7.5" width="10" height="9" rx="1.5" fill="none" stroke="${INK}"/><path d="M13.5 7.5v9" stroke="${INK}"/>`)
export const EMPTY_FRAME = svg(320, 180, `<defs><pattern id="d" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="#2E2E34"/></pattern></defs><rect width="320" height="180" rx="6" fill="#000"/><rect width="320" height="180" rx="6" fill="url(#d)"/><path d="${corners(320, 180, 8, 20)}" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".8"/>`)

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
