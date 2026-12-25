// The library in the panel and above the prompt: the film that goes out next, and the ones after it. The whole library is a
// page of its own, which opens beside the chat. Both ask `tl library`, so that they and Claude always work on the same files.
import { atom, read, update } from 'claude-code'
import type { ElementConstructor, EngineInterface, RenderNode, SvgProps } from 'claude-code'

import type { Goes, Library, Listed } from '../types'
import { asked, openBeside, serve } from './beside'
import type { Page } from './beside'
import { inLine, pictures } from './brands'
import { INK, MUTED, NIGHT, ORANGE, bigDate, coverArt, hue } from './look'
import type { Hue } from './look'
import { openAddress } from './open'

const library = atom({ plugin: 'motiarc-throughline', key: 'library' } as const, null as Library | null)

const EN = {
  title: 'Library', open: 'Open library', goes: (n: number) => (n === 1 ? 'Goes to 1 place' : `Goes to ${n} places`), posted: (n: number, of: number) => `${n} of ${of} posted`,
  next: 'NEXT', today: 'TODAY', when: 'When?', noDay: 'No day yet', pick: 'Pick a day', out: 'Posted',
  none: 'No films yet', lands: 'Every finished film lands here by itself, with its cover, its day and its words.', noTool: 'The library could not be read: node did not answer.',
  day: (m: number, d: number) => `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${d}`, at: (day: string, time: string) => `${day}, ${time}`,
  week: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}
const WORDS: Record<'en' | 'zh-Hant', typeof EN> = {
  en: EN,
  'zh-Hant': {
    title: '作品庫', open: '打開作品庫', goes: (n) => `要發到 ${n} 個地方`, posted: (n, of) => `已發 ${n} / ${of}`,
    next: '接下來', today: '今天', when: '哪天？', noDay: '還沒定哪天', pick: '挑一天', out: '已發布',
    none: '還沒有影片', lands: '影片做好就會自己進來，封面、日期和貼文都在這裡。', noTool: '讀不到作品庫：node 沒有回應。',
    day: (m, d) => `${m}月${d}日`, at: (day, time) => `${day} ${time}`, week: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
  },
}
type Words = typeof EN
export const libraryWords = (language: unknown): Words => WORDS[language === 'zh-Hant' ? 'zh-Hant' : 'en']

// ── what is in it ──
type Post = { time: string; after: number; done: boolean }
type Told = { next: string | null; error?: string; films: { id: string; name: string; folder: string; colour: string; day: string | null; isStill: boolean; cover: string; posts: Post[] }[] }
const plus = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
// When it goes out next: the earliest of the places it has not reached yet, or of all once it is everywhere.
function goes(day: string | null, posts: Post[]): Goes | undefined {
  if (!day) return undefined
  const wait = posts.filter((p) => !p.done)
  const [first] = (wait.length ? wait : posts).map((p) => ({ day: plus(day, p.after), time: p.time })).sort((a, b) => (a.day + a.time < b.day + b.time ? -1 : 1))
  return first ?? { day, time: '' }
}
const slim = (a: Told): Library => ({
  next: a.next, ...(a.error ? { error: a.error } : {}),
  films: a.films.map(({ id, name, folder, colour, day, isStill, cover, posts }): Listed => ({ id, name, folder, colour, isStill, cover, goes: goes(day, posts), places: posts.length, left: posts.filter((p) => !p.done).length })),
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
function page($: EngineInterface, L: Words, language: unknown): Page {
  const heard = async (line: string) => {
    if (line === 'changed') return refreshLibrary($, L)
    const text = asked(line)
    if (!text) return undefined
    // What the page asks for waits in the prompt box, to be finished or sent. Where there is no box to write in, it is sent.
    const put = await $.prompt.fill({ text }).catch(() => undefined)
    return put?.isFilled ? undefined : $.prompt.submit({ text, asUser: true }).catch(() => undefined)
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
const SMALL = { w: 54, h: 96, fit: 'contain', kind: 'jpg' } as const, LARGE = { w: 232, h: 412, fit: 'contain', kind: 'jpg' } as const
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
// `tint`: the colour of the film at the top. With it the page is as wide as the panel, and the panel's `head` lies on it as well.
type Sheet = { ui: Ui; night: boolean; L: Words; open: (surface: string, id?: string) => unknown; button: RenderNode; tint?: Hue; head: RenderNode }
export async function libraryPage($: EngineInterface, { ui, night, L, open, button, tint, head }: Sheet): Promise<RenderNode> {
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
  const list = waiting(a).filter((f) => f !== first).sort((x, y) => Number(!x.goes) - Number(!y.goes)).slice(0, 6)
  const [[cover], small] = await Promise.all([pictures($, [first.cover], LARGE), Svg && list.length ? pictures($, list.map((f) => f.cover), SMALL) : []])
  const press = (f: Listed) => async (e: { surface: string }) => { await open(e.surface, f.id) }
  const when = (f: Listed) => (f.goes ? L.at(md(L, f.goes.day), f.goes.time).replace(/[,\s]+$/, '') : L.pick)
  const big = first.goes ? md(L, first.goes.day) : L.when
  const isOut = first.places > 0 && !first.left
  const week = first.goes ? (isOut ? L.out : L.at(L.week[new Date(`${first.goes.day}T00:00:00Z`).getUTCDay()] ?? '', first.goes.time).replace(/[,\s]+$/, '')) : L.noDay
  const strong = tint ? { color: tint.ink } : ink, soft = tint ? { color: tint.quiet } : night ? { color: '#B5B5BA' } : faint
  const next = (
    <Box gap={night ? 'md' : 1} alignItems="flex-end">
      {Svg && (
        <Button key="open-next" label={first.name} plain onPress={press(first)}>
          <Svg source={coverArt(cover, first, 116, 206, 8)} alt="" width={116} height={206} />
        </Button>
      )}
      <Box flexDirection="column" flexGrow={1} flexShrink={1} gap={night ? 0.4 : 0}>
        <Box flexDirection="column" gap={0}>
          {Svg ? <Svg source={bigDate(big, tint?.ink ?? (night ? INK : undefined))} alt={big} height={42} width={168} /> : <Text weight="bold">{big}</Text>}
          <Text weight="semibold" {...strong}>{week}</Text>
        </Box>
        <Text {...soft}>{first.name}</Text>
        {status(L, first) !== '' && <Text mono size="footnote" color={tint?.quiet ?? ORANGE}>{status(L, first)}</Text>}
      </Box>
    </Box>
  )
  const after = list.length > 0 && (
    <Box flexDirection="column" gap={0}>
      {list.map((f, i) => {
        const words = (
          <Box flexDirection="column" gap={0} flexGrow={1} flexShrink={1}>
            <Text weight="semibold" wrap="truncate-end" {...ink}>{f.name}</Text>
            <Text size="footnote" {...(f.goes ? faint : { color: ORANGE })}>{when(f)}</Text>
          </Box>
        )
        if (!Svg) return <Button key={`open-${f.id}`} label={`${f.name}  ${when(f)}`} plain onPress={press(f)} />
        return (
          <Button key={`open-${f.id}`} label={`${f.name}, ${when(f)}`} plain onPress={press(f)}>
            <Box flexDirection="column" gap={0}>
              {night && !(tint && !i) && <Box height={0.05} width="100%" backgroundColor="#1E1E22" />}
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
  if (!tint) return <Box flexDirection="column" gap={night ? 'md' : 1}>{next}<Box>{button}</Box>{after}</Box>
  return (
    <Box flexDirection="column" gap={0}>
      <Box flexDirection="column" gap="md" padding="md" backgroundColor={tint.ground}>{head}{next}<Box>{button}</Box></Box>
      {after && <Box flexDirection="column" paddingX="md" paddingY="sm">{after}</Box>}
    </Box>
  )
}
