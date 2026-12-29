// The library in the panel and above the prompt: the film that goes out next, and the ones after it. The whole library is a
// page of its own, which opens beside the chat. Both ask `tl library`, so that they and Claude always work on the same files.
import { atom, read, update } from 'claude-code'
import type { ElementConstructor, EngineInterface, RenderNode, SvgProps, UiScrollInput } from 'claude-code'

import type { Goes, Library, Listed, Slot } from '../types'
import { asked, openBeside, serve } from './beside'
import type { Page } from './beside'
import { inLine, pictures } from './brands'
import { INK, MUTED, NIGHT, ORANGE, bigDate, coverArt, freePlace, hue, wideDate } from './look'
import type { Hue } from './look'
import { openAddress } from './open'

const library = atom({ plugin: 'motiarc-throughline', key: 'library' } as const, null as Library | null)

const EN = {
  title: 'Library', open: 'Open library', goes: (n: number) => (n === 1 ? 'Goes to 1 place' : `Goes to ${n} places`), posted: (n: number, of: number) => `${n} of ${of} posted`,
  next: 'NEXT', today: 'TODAY', when: 'When?', noDay: 'No day yet', pick: 'Pick a day', out: 'Posted',
  none: 'No films yet', lands: 'Every finished film lands here by itself, with its cover, its day and its words.', noTool: 'The library could not be read: node did not answer.',
  day: (m: number, d: number) => `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${d}`, at: (day: string, time: string) => `${day}, ${time}`,
  week: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ago: (n: number) => (n === 1 ? ', yesterday' : `, ${n} days ago`), list: ', ',
  coming: 'Coming up', room: 'Room for the next one', free: 'Free', days: (n: number) => `${n} free days`, more: (n: number) => `${n} more`, look: '1 thing to look at first', make: (day: string) => `Make a film for ${day}.`,
}
const WORDS: Record<'en' | 'zh-Hant', typeof EN> = {
  en: EN,
  'zh-Hant': {
    title: '作品庫', open: '打開作品庫', goes: (n) => `要發到 ${n} 個地方`, posted: (n, of) => `已發 ${n} / ${of}`,
    next: '接下來', today: '今天', when: '哪天？', noDay: '還沒定哪天', pick: '挑一天', out: '已發布',
    none: '還沒有影片', lands: '影片做好就會自己進來，封面、日期和貼文都在這裡。', noTool: '讀不到作品庫：node 沒有回應。',
    day: (m, d) => `${m}月${d}日`, at: (day, time) => `${day} ${time}`, week: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'], ago: (n) => `，過了 ${n} 天`, list: '、',
    coming: '接下來', room: '留給下一部', free: '空著', days: (n) => `空 ${n} 天`, more: (n) => `還有 ${n} 部`, look: '發之前先看一件事', make: (day) => `做一部 ${day} 要發的影片。`,
  },
}
type Words = typeof EN
export const libraryWords = (language: unknown): Words => WORDS[language === 'zh-Hant' ? 'zh-Hant' : 'en']

// ── what is in it ──
type Post = { name?: string; time: string; after: number; done: boolean }
type Told = { next: string | null; error?: string; films: { id: string; name: string; folder: string; colour: string; day: string | null; isStill: boolean; cover: string; check?: unknown; posts: Post[] }[] }
const plus = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
// When it goes out next: the earliest of the places it has not reached yet, or of all once it is everywhere.
function goes(day: string | null, posts: Post[]): Goes | undefined {
  if (!day) return undefined
  const wait = posts.filter((p) => !p.done)
  const [first] = (wait.length ? wait : posts).map((p) => ({ day: plus(day, p.after), time: p.time })).sort((a, b) => (a.day + a.time < b.day + b.time ? -1 : 1))
  return first ?? { day, time: '' }
}
// When it goes out, the first moment first, and where to at each.
function slots(day: string | null, posts: Post[]): Slot[] {
  const all = new Map<string, Slot>()
  if (day) for (const p of posts) {
    const at = { day: plus(day, p.after), time: p.time }, key = at.day + at.time
    all.set(key, { ...at, names: [...(all.get(key)?.names ?? []), ...(p.name ? [p.name] : [])] })
  }
  return [...all].sort(([x], [y]) => (x < y ? -1 : 1)).map(([, s]) => s)
}
const slim = (a: Told): Library => ({
  next: a.next, ...(a.error ? { error: a.error } : {}),
  films: a.films.map(({ id, name, folder, colour, day, isStill, cover, check, posts }): Listed => ({
    id, name, folder, colour, isStill, cover, goes: goes(day, posts), places: posts.length, left: posts.filter((p) => !p.done).length, day: day ?? undefined, slots: slots(day, posts), check: !!check,
  })),
})

export async function refreshLibrary($: EngineInterface, L: Words) {
  await inLine(async () => {
    const { stdout } = await $.process.run(['node', `${$.plugin.root}/tools/library.mjs`, '-'], { stdin: JSON.stringify({ _: ['show'] }), timeoutMs: 30_000 }).catch(() => ({ stdout: '' }))
    let a: Told
    try {
      a = JSON.parse(stdout) as Told
    } catch {
      a = { next: null, films: [], error: L.noTool }
    }
    await update($, library, () => slim(a))
  })
}
export async function readLibrary($: EngineInterface): Promise<Library | null> {
  return read($, library)
}
// The film of a folder. Windows writes the same folder with other slashes.
const slashes = (s: string) => s.replace(/\\/g, '/')
export const filmIn = (a: Library | null, folder: string | undefined): Listed | undefined => (folder ? a?.films.find((f) => slashes(f.folder) === slashes(folder)) : undefined)
const upNext = (a: Library): Listed | undefined => a.films.find((f) => f.id === a.next)
// The one to post now: it goes out today, or should have gone already.
export function dueNow(a: Library | null, now: number): Listed | undefined {
  const f = a ? upNext(a) : undefined
  return f?.goes && f.goes.day <= dayOf(now) ? f : undefined
}
const dayOf = (ms: number): string => {
  const d = new Date(ms)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}
const md = (L: Words, day: string): string => L.day(Number(day.slice(5, 7)), Number(day.slice(8, 10)))
const status = (L: Words, f: Listed): string => (f.places ? (f.left === f.places ? L.goes(f.places) : L.posted(f.places - f.left, f.places)) : '')
// the words above the prompt: "NEXT · TODAY, 22:00", its name, "Goes to 4 places"
export const saidAbove = (L: Words, f: Listed, now: number) => ({
  head: `${L.next} · ${f.goes ? L.at(f.goes.day === dayOf(now) ? L.today : md(L, f.goes.day).toUpperCase(), f.goes.time) : ''}`.replace(/[,\s]+$/, ''), line: f.name, small: status(L, f),
})

// ── the page itself ──
// What is asked for waits in the prompt box, to be finished or sent, below what is already written there. Only where there is no box to
// write in it is sent: while a question is open in the chat, or when nobody answers, nothing is.
export async function ask($: EngineInterface, text: string) {
  const draft = await $.prompt.read().then((box) => box.text, () => '')
  const put = await $.prompt.fill({ text: draft && !draft.endsWith('\n') ? `\n${text}` : text, mode: 'append' }).catch(() => undefined)
  return put && !put.isFilled && put.refusal === 'no_composer' ? $.prompt.submit({ text, asUser: true }).catch(() => undefined) : undefined
}
function page($: EngineInterface, L: Words, language: unknown): Page {
  const heard = async (line: string) => {
    if (line === 'changed') return refreshLibrary($, L)
    const text = asked(line)
    if (!text) return undefined
    return ask($, text)
  }
  return { key: 'library', argv: ['node', `${$.plugin.root}/tools/serve_library.mjs`, language === 'zh-Hant' ? 'zh-Hant' : 'en', '--beside'], heard }
}
export async function openLibrary($: EngineInterface, surface: string, { language, id }: { language: unknown; id?: string }) {
  const L = libraryWords(language)
  const p = page($, L, language), at = `#${id ? encodeURIComponent(id) : ''}`
  if (surface === 'desktop' && (await openBeside($, p, { at }))) return
  const address = await serve($, p)
  if (address) await openAddress($, address + at)
  else $.ui.toast(L.noTool)
}

// ── in the panel ──
const SMALL = { w: 54, h: 96, fit: 'contain', kind: 'jpg' } as const, LARGE = { w: 232, h: 412, fit: 'contain', kind: 'jpg' } as const, TOP = { w: 320, h: 569, fit: 'contain', kind: 'jpg' } as const
export async function coverIn($: EngineInterface, f: Listed): Promise<string | undefined> {
  return (await pictures($, [f.cover], LARGE))[0]
}

type Ui = Pick<ReturnType<EngineInterface['ui']['resolve']>, 'Box' | 'Text' | 'Button'> & { Svg?: ElementConstructor<SvgProps> }
// The film at the top: the one that goes out next, else the first that waits, else the last one.
const waiting = (a: Library): Listed[] => a.films.filter((f) => f.left || !f.places || !f.goes)
const atTop = (a: Library): Listed | undefined => (a.error ? undefined : upNext(a) ?? waiting(a)[0] ?? a.films[a.films.length - 1])
// Its colour, which the upper part of the page lies on.
export async function hueAtTop($: EngineInterface): Promise<Hue | undefined> {
  const a = await read($, library), f = a ? atTop(a) : undefined
  return f && hue(f.colour)
}
// What stands below it, as on the page of its own: the films that wait, by day, and the days between them that are still free; a long
// stretch of those is one place. With no film waiting there is `room` for the next ones.
export type Place = { film: Listed } | { day: string; days: number }
export function wall(a: Library, first: Listed, today: string, room: number): { places: Place[]; isRoom: boolean } {
  const used = new Set(a.films.map((f) => f.day)), rest = waiting(a).filter((f) => f !== first), places: Place[] = []
  const dated = rest.filter((f) => f.day).sort((x, y) => ((x.day ?? '') < (y.day ?? '') ? -1 : 1)), end = dated[dated.length - 1]?.day ?? ''
  places.push(...dated.filter((f) => (f.day ?? '') < today).map((film) => ({ film })))
  for (let d = today; d <= end; d = plus(d, 1)) {
    places.push(...dated.filter((f) => f.day === d).map((film) => ({ film })))
    if (used.has(d)) continue
    let days = 1
    while (!used.has(plus(d, days))) days++
    if (days > 4) {
      places.push({ day: d, days })
      d = plus(d, days - 1)
    } else places.push({ day: d, days: 1 })
  }
  places.push(...rest.filter((f) => !f.day).map((film) => ({ film })))
  if (places.length) return { places, isRoom: false }
  for (let d = plus(first.day && first.day > today ? first.day : today, 1); places.length < room; d = plus(d, 1)) if (!used.has(d)) places.push({ day: d, days: 1 })
  return { places, isRoom: true }
}
// The desktop's page looks like the page of its own: on the colour of the film at the top its cover, its day and where it goes, and
// below that a wall of covers. `room`: how many columns the panel has. Sizes are parts of it, so nothing runs over its edge.
const MOST = 12
// How many covers stand side by side. The number holds for a few columns more than it takes to get there: on a panel left at the
// line, a few pixels would turn the page over and back.
export const abreast = (room: number, was = 0) => (room < (was === 2 ? 49 : was ? 44 : 46) ? 2 : room < (was === 4 ? 67 : was ? 73 : 70) ? 3 : 4)
const COVER = { 2: { small: 48, top: 42 }, 3: { small: 31, top: 35 }, 4: { small: 23, top: 30 } } as const
export type Wall = { across: 2 | 3 | 4; room: number; offset: number }
// Where the wall starts and how tall one row of it is, in the panel's own rows. In the app a column is 8.6 pixels and a row 20.
const measure = ({ across, room }: Omit<Wall, 'offset'>) => {
  const tall = (part: number) => (((room * 8.6 - 28) * part) / 100) * (16 / 9)
  return { start: (117 + Math.max(tall(COVER[across].top), 240)) / 20, row: (tall(COVER[across].small) + 58) / 20 }
}
// Another number of covers in a row makes the page much longer or shorter. The row to show, so that the first covers that are seen
// whole, or nearly, stay where they are; none where the wall has not come up yet. It goes by the one in their middle: by the first
// of them the panel would climb a little with every change.
export function stay(was: Wall, now: Omit<Wall, 'offset'>): number | undefined {
  const from = measure(was), to = measure(now), { offset } = was, line = Math.ceil((offset - from.start) / from.row - 0.25)
  if (was.across === now.across || line < 0 || offset < from.start - from.row * 0.75) return undefined
  return Math.max(0, Math.round(to.start + Math.floor(Math.floor(line * was.across + (was.across - 1) / 2) / now.across) * to.row + (offset - from.start - line * from.row)))
}
let drawn: Wall | undefined
// The row the panel is on its way to after such a change.
let goal: { row: number; pushes: number; asks: number } | undefined
// Another page of the panel is open: where this one stood no longer counts, how many covers stood side by side does.
export function leaveLibrary(): void {
  if (drawn) drawn = { ...drawn, offset: 0 }
  goal = undefined
}
export const headFor = (row: number) => (goal = { row, pushes: 2, asks: 8 })
// Where a move of the panel goes. The person's own scrolling wins. But a page that gets shorter or longer is also pushed by the
// browser, and that reads the same: two such moves change nothing yet. Beyond the end the engine knows of there is no way at
// first. It hears how long the page has become once the panel has moved, so the panel goes to that end, or a row short of it, and
// is asked again, a few times at most.
export function whereTo(e: Pick<UiScrollInput, 'offset' | 'by' | 'bodyRows' | 'contentRows' | 'origin'>): number {
  if (e.origin.kind === 'person') {
    if (goal && goal.pushes-- <= 0) goal = undefined
    return e.offset
  }
  // Asked for just before the row was reached or given up: the panel stays where it is.
  if (!goal) return e.offset - e.by
  const end = Math.max(0, e.contentRows - e.bodyRows)
  if (goal.row <= end) return goal.row
  if (goal.asks-- > 0) return e.offset - e.by === end ? Math.max(0, end - 1) : end
  goal = undefined
  return end
}
async function coverPage($: EngineInterface, a: Library, first: Listed, { ui: { Box, Text, Button, Svg }, L, open, button, tint, head, room, offset }: Sheet & { tint: Hue; ui: { Svg: ElementConstructor<SvgProps> } }): Promise<RenderNode> {
  const today = dayOf(await $.clock.now()), was = drawn, across = abreast(room, was?.across), width = `${COVER[across].small}%` as const
  // Where the panel stood before it was resized: a page that gets shorter has pushed it up by now.
  drawn = { across, room, offset }
  const row = was && stay(was, drawn)
  if (row !== undefined) {
    const to = headFor(row)
    void $.clock.sleep(600).then(() => { if (goal === to) goal = undefined }, () => undefined)
  }
  if (goal?.row === offset) goal = undefined
  // Asked for while drawing: only then is `whereTo` heard, which names the row.
  if (goal) void $.ui.scroll({ in: 'film', to: 'start' }).catch(() => undefined)
  const { places, isRoom } = wall(a, first, today, across * 2), shown = places.slice(0, MOST), hidden = places.slice(MOST).filter((p) => 'film' in p).length
  const [[cover], small] = await Promise.all([pictures($, [first.cover], TOP), pictures($, shown.flatMap((p) => ('film' in p ? [p.film.cover] : [])), LARGE)])
  const press = (f: Listed) => async (e: { surface: string }) => { await open(e.surface, f.id) }
  const isOut = first.places > 0 && !first.left, late = first.day && !isOut ? Math.round((Date.parse(today) - Date.parse(first.day)) / 86_400_000) : 0
  const week = isOut ? L.out : first.day ? `${L.week[new Date(`${first.day}T00:00:00Z`).getUTCDay()] ?? ''}${late > 0 ? L.ago(late) : ''}` : L.noDay
  const line = <Box height={0.06} width="100%" backgroundColor={tint.line} />
  let n = 0
  const place = (p: Place) => {
    const film = 'film' in p ? p.film : undefined, day = film ? film.day : 'day' in p ? p.day : undefined, days = 'days' in p ? p.days : 1
    const date = !day ? L.pick : film ? L.at(md(L, day), film.slots?.[0]?.time ?? '').replace(/[,\s]+$/, '') : `${md(L, day)}${days > 1 ? ` – ${md(L, plus(day, days - 1))}` : ''}`
    const name = film ? film.name : days > 1 ? L.days(days) : L.free
    const art = film ? coverArt(small[n++], film, 270, 480, 16) : freePlace(270, 480, 16)
    return (
      <Box flexDirection="column" width={width} minWidth={0}>
        <Button key={film ? `open-${film.id}` : `free-${day}`} label={film ? `${name}, ${date}` : L.make(md(L, day ?? today))} plain onPress={film ? press(film) : () => ask($, L.make(md(L, day ?? today)))}>
          <Box flexDirection="column" gap="xs">
            <Svg source={art} alt="" />
            <Box flexDirection="column" gap={0}>
              <Box gap="xs" alignItems="center">
                <Text size="footnote" weight="bold" wrap="truncate-end" color={day ? INK : ORANGE}>{date}</Text>
                {film?.check && day && <Text size="caption" color={ORANGE}>●</Text>}
              </Box>
              <Text size="footnote" wrap="truncate-end" color={MUTED}>{name}</Text>
            </Box>
          </Box>
        </Button>
      </Box>
    )
  }
  const rows = Array.from({ length: Math.ceil(shown.length / across) }, (_, i) => shown.slice(i * across, (i + 1) * across))
  return (
    <Box flexDirection="column" gap={0}>
      <Box flexDirection="column" gap="md" padding="md" backgroundColor={tint.ground}>
        {head}
        <Box gap={across === 2 ? 'md' : 'lg'} alignItems={across === 2 ? 'flex-start' : 'center'}>
          <Box flexDirection="column" width={`${COVER[across].top}%` as const} minWidth={0} flexShrink={0}>
            <Button key="open-next" label={first.name} plain onPress={press(first)}><Svg source={coverArt(cover, first, 320, 569, 16)} alt="" /></Button>
          </Box>
          <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0} gap="sm">
            <Svg source={wideDate(first.day ? md(L, first.day) : L.when, tint.ink)} alt={first.day ? md(L, first.day) : L.when} />
            <Box flexDirection="column" gap={0}>
              <Text size="heading" weight="semibold" color={tint.ink}>{week}</Text>
              <Text size="heading" weight="bold" color={tint.ink}>{first.name}</Text>
            </Box>
            {!!first.slots?.length && (
              <Box flexDirection="column" gap={0}>
                {first.slots.map((s) => (
                  <Box flexDirection="column" gap={0}>
                    {line}
                    <Box flexWrap="wrap" columnGap="sm" rowGap={0} paddingY="xs">
                      <Text size="footnote" weight="bold" color={tint.ink}>{L.at(md(L, s.day), s.time)}</Text>
                      <Text size="footnote" color={tint.ink}>{s.names.join(L.list)}</Text>
                    </Box>
                  </Box>
                ))}
                {line}
              </Box>
            )}
            {first.left > 0 && first.left < first.places && <Text size="footnote" color={tint.quiet}>{status(L, first)}</Text>}
            {first.check && !isOut && <Text size="footnote" weight="semibold" color={tint.ink}>{L.look}</Text>}
            <Box>{button}</Box>
          </Box>
        </Box>
      </Box>
      <Box flexDirection="column" gap="md" padding="md">
        <Text size="title" weight="bold" color={INK}>{isRoom ? L.room : L.coming}</Text>
        {rows.map((row) => (
          <Box justifyContent="space-between">
            {row.map(place)}
            {Array.from({ length: across - row.length }, () => <Box width={width} />)}
          </Box>
        ))}
        {hidden > 0 && <Box><Button key="open-more" label={L.more(hidden)} plain onPress={(e: { surface: string }) => open(e.surface)}><Text weight="semibold" color={INK}>{`${L.more(hidden)} →`}</Text></Button></Box>}
      </Box>
    </Box>
  )
}
// `tint`: the colour of the film at the top. With it the page is as wide as the panel, and the panel's `head` lies on it as well.
type Sheet = { ui: Ui; night: boolean; L: Words; open: (surface: string, id?: string) => unknown; button: RenderNode; tint?: Hue; head: RenderNode; room: number; offset: number }
export async function libraryPage($: EngineInterface, sheet: Sheet): Promise<RenderNode> {
  const { ui, night, L, open, button, tint } = sheet
  const { Box, Text, Button, Svg } = ui, ink = night ? { color: INK } : {}, faint = night ? { color: MUTED } : { dimColor: true }
  const a = await read($, library)
  if (!a) return <Box />
  const first = atTop(a)
  if (!first) {
    return (
      <Box flexDirection="column" gap={night ? 'xs' : 0}>
        <Text weight="semibold" {...ink}>{a.error ? L.title : L.none}</Text>
        <Text size="footnote" {...(a.error ? { color: ORANGE } : faint)}>{a.error ?? L.lands}</Text>
      </Box>
    )
  }
  if (tint && Svg) return coverPage($, a, first, { ...sheet, tint, ui: { ...ui, Svg } })
  const list = waiting(a).filter((f) => f !== first).sort((x, y) => Number(!x.goes) - Number(!y.goes)).slice(0, 6)
  const [[cover], small] = await Promise.all([pictures($, [first.cover], LARGE), Svg && list.length ? pictures($, list.map((f) => f.cover), SMALL) : []])
  const press = (f: Listed) => async (e: { surface: string }) => { await open(e.surface, f.id) }
  const when = (f: Listed) => (f.goes ? L.at(md(L, f.goes.day), f.goes.time).replace(/[,\s]+$/, '') : L.pick)
  const big = first.goes ? md(L, first.goes.day) : L.when
  const isOut = first.places > 0 && !first.left
  const week = first.goes ? (isOut ? L.out : L.at(L.week[new Date(`${first.goes.day}T00:00:00Z`).getUTCDay()] ?? '', first.goes.time).replace(/[,\s]+$/, '')) : L.noDay
  const next = (
    <Box gap={1} alignItems="flex-end">
      {Svg && (
        <Button key="open-next" label={first.name} plain onPress={press(first)}>
          <Svg source={coverArt(cover, first, 116, 206, 8)} alt="" width={116} height={206} />
        </Button>
      )}
      <Box flexDirection="column" flexGrow={1} flexShrink={1} gap={0}>
        <Box flexDirection="column" gap={0}>
          {Svg ? <Svg source={bigDate(big)} alt={big} height={42} width={168} /> : <Text weight="bold">{big}</Text>}
          <Text weight="semibold">{week}</Text>
        </Box>
        <Text {...faint}>{first.name}</Text>
        {status(L, first) !== '' && <Text mono size="footnote" color={ORANGE}>{status(L, first)}</Text>}
      </Box>
    </Box>
  )
  const after = list.length > 0 && (
    <Box flexDirection="column" gap={0}>
      {list.map((f, i) => {
        const words = (
          <Box flexDirection="column" gap={0} flexGrow={1} flexShrink={1}>
            <Text weight="semibold" wrap="truncate-end">{f.name}</Text>
            <Text size="footnote" {...(f.goes ? faint : { color: ORANGE })}>{when(f)}</Text>
          </Box>
        )
        if (!Svg) return <Button key={`open-${f.id}`} label={`${f.name}  ${when(f)}`} plain onPress={press(f)} />
        return (
          <Button key={`open-${f.id}`} label={`${f.name}, ${when(f)}`} plain onPress={press(f)}>
            <Box flexDirection="column" gap={0}>
              <Box gap="sm" alignItems="center" paddingY="xs">
                <Svg source={coverArt(small[i], f, 27, 48, 3)} alt="" width={27} height={48} />
                {words}
              </Box>
            </Box>
          </Button>
        )
      })}
    </Box>
  )
  return <Box flexDirection="column" gap={1}>{next}<Box>{button}</Box>{after}</Box>
}
