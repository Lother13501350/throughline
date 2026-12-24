// The panel's third page: how the person wants every film. Their own lines, the choices that hold each time, and the built-in
// style, of which they can turn a rule off. Like the brands it holds nothing itself: it asks `tl habits`, and `tl brand` for
// what belongs to one brand only, so that a line written here, in the chat or by hand is one and the same.
import { atom, read, update } from 'claude-code'
import type { ElementConstructor, EngineInterface, RenderNode, SvgProps } from 'claude-code'

import type { Bench, Habits, Shelf } from '../types'
import { ask as askBrand, inLine, show as showBrands } from './brands'
import type { brandWords } from './brands'
import { HAIR, INK, LINE, LIT, MUTED, ORANGE, rule } from './look'
import type { Rule } from './look'

const bench = atom({ plugin: 'motiarc-throughline', key: 'bench' } as const, { scope: 'all' } as Bench)
const habits = atom({ plugin: 'motiarc-throughline', key: 'habits' } as const, null as Habits | null)
const shelf = atom({ plugin: 'motiarc-throughline', key: 'shelf' } as const, null as Shelf | null)

const WORDS = {
  en: {
    all: 'Every brand', one: (n: string) => `Only ${n}`, how: 'Write one, press Enter to keep it', gone: 'Habit deleted', drop: 'Delete this habit', change: 'Change',
    each: 'Every time', make: 'Make it', speak: 'speak', show: 'show buttons in', comma: ',', stop: '.',
    picture: { '16:9': '16:9 wide', '9:16': '9:16 tall', '1:1': '1:1 square' } as Record<string, string>, voice: { '': 'a language I pick', English: 'English', Chinese: 'Chinese' } as Record<string, string>, buttons: { en: 'English', 'zh-Hant': 'Chinese' } as Record<string, string>,
    style: 'Built-in style, tap to turn one off', on: 'on', off: 'off',
    rules: { black: 'Pure black for dark scenes', sans: 'Sans-serif for Chinese type', scifi: 'No cheap sci-fi look', prices: 'No prices, no tutorials', interface: 'Rebuild the real interface' },
    noTool: 'Your habits could not be read. Throughline needs Node.js on this computer.', stale: 'This line has just been changed elsewhere. Here is how it is now.', locked: 'The language of the buttons could not be changed here. It is an option of the plugin: /config.',
  },
  'zh-Hant': {
    all: '所有品牌', one: (n: string) => `只有 ${n}`, how: '寫一條，按 Enter 就記住', gone: '這條習慣刪掉了', drop: '刪掉這條習慣', change: '更換',
    each: '每次都這樣', make: '畫面用', speak: '旁白說', show: '按鈕用', comma: '，', stop: '。',
    picture: { '16:9': '16:9 橫式', '9:16': '9:16 直式', '1:1': '1:1 方形' } as Record<string, string>, voice: { '': '我指定的語言', English: '英文', Chinese: '中文' } as Record<string, string>, buttons: { en: '英文', 'zh-Hant': '中文' } as Record<string, string>,
    style: '內建風格，點一下就關掉', on: '開', off: '關',
    rules: { black: '暗場用純黑', sans: '中文用黑體，不用宋體', scifi: '不要廉價科幻風', prices: '不放價格和教學', interface: '照真的介面重做' },
    noTool: '讀不到你的習慣。這台電腦要裝 Node.js 才能用。', stale: '這一條剛剛在別處被改過。現在顯示的是最新內容。', locked: '這裡改不了按鈕的語言。它是外掛的選項，可以在 /config 裡改。',
  },
} as const
const PICTURES = ['16:9', '9:16', '1:1'], VOICES = ['', 'English', 'Chinese'], BUTTONS = ['en', 'zh-Hant']
const RULES: Rule[] = ['black', 'sans', 'scifi', 'prices', 'interface']
// the one after this; a value that was written by hand and is none of them goes to the first
const after = (list: string[], x: string) => list[(list.indexOf(x) + 1) % list.length] ?? list[0] ?? ''

type Answer = Habits & { error?: string; stale?: boolean; took?: { n: number; text: string } }
async function askHabits($: EngineInterface, request: { _: string[]; was?: string; at?: number }): Promise<Answer | undefined> {
  const { stdout } = await $.process.run(['node', `${$.plugin.root}/tools/habits.mjs`, '-'], { stdin: JSON.stringify(request), timeoutMs: 30_000 }).catch(() => ({ stdout: '' }))
  try {
    return JSON.parse(stdout) as Answer
  } catch {
    return undefined
  }
}
async function showHabits($: EngineInterface, { habits: lines, picture, voice, off }: Answer) {
  await update($, habits, () => ({ habits: lines, picture, voice, off }))
}
// `isSeen`: after Claude's own work, only where the page has been opened, and silently
export async function refreshHabits($: EngineInterface, language: unknown, isSeen = false) {
  if (isSeen && !(await read($, habits))) return
  await inLine(async () => {
    const a = await askHabits($, { _: ['show'] }), text = a ? a.error : WORDS[language === 'zh-Hant' ? 'zh-Hant' : 'en'].noTool
    if (a) await showHabits($, a)
    if (!isSeen) await update($, bench, (d): Bench => ({ scope: d.scope, note: text ? { text, isBad: true, at: -1 } : undefined }))
  })
}

// What is being typed, for a page that is drawn again meanwhile or that has to refuse it, and how many lines were kept: each
// leaves an empty field behind.
let typed = '', rewritten: string | undefined, added = 0

type Ui = Pick<ReturnType<EngineInterface['ui']['resolve']>, 'Box' | 'Text' | 'Button' | 'Input'> & { Svg?: ElementConstructor<SvgProps> }
type Page = { ui: Ui; night: boolean; columns: number; cwd: string; language: unknown; L: ReturnType<typeof brandWords>; nav: RenderNode }
export async function habitsPage($: EngineInterface, { ui, night, columns, cwd, language, L, nav }: Page): Promise<RenderNode> {
  const { Box, Text, Button, Input, Svg } = ui
  const lang = language === 'zh-Hant' ? 'zh-Hant' : 'en', W = WORDS[lang]
  const d = await read($, bench), mine = await read($, habits), s = await read($, shelf)
  const b = s?.brands.find((x) => x.id === s.here?.brand && !x.hidden && !x.error)
  const isOne = d.scope === 'one' && b !== undefined
  const ink = night ? { color: INK } : {}
  const faint = night ? { color: MUTED } : { dimColor: true }
  const set = (change: Partial<Bench>) => update($, bench, (x): Bench => ({ ...x, ...change }))
  const tellError = (a: { error?: string; stale?: boolean } | undefined, at: number) => set({ note: { text: a ? (a.stale ? W.stale : a.error ?? '') : W.noTool, isBad: true, at } })

  // ── what a press does ──
  // One change of the person's own habits. `make` sees them as they are when its turn comes, not as they were drawn.
  const change = (make: (now: Habits) => { _: string[]; was?: string; at?: number }, at: number, then: (a: Answer) => Partial<Bench> = () => ({})) => inLine(async () => {
    const now = await read($, habits)
    if (!now) return
    const a = await askHabits($, make(now))
    if (a) await showHabits($, a)
    if (!a || a.error) return tellError(a, at)
    await set({ note: undefined, ...then(a) })
  })
  // One change of the rules of this project's brand. A line is found by its words: its number may have moved since.
  const rules = (text: string | undefined, make: (place: string) => string[], at: number, then: (step: string | undefined) => Partial<Bench> = () => ({})) => inLine(async () => {
    const now = (await read($, shelf))?.brands.find((x) => x.id === b?.id), n = text === undefined ? 0 : (now?.rules.findIndex((r) => r.text === text) ?? -1)
    if (!now || n < 0) return set({ note: { text: W.stale, isBad: true, at } })
    const a = await askBrand($, cwd, { _: make(`rules.${n + 1}`), brand: now.id, ...(text === undefined ? {} : { rev: now.rev }) })
    if (a) await showBrands($, a, L)
    if (!a || a.error) return tellError(a, at)
    await set({ note: undefined, ...then(a.step) })
  })
  const kept = () => { typed = ''; added += 1; return { editing: undefined } }
  const add = (text: string) => (isOne ? rules(undefined, () => ['add', 'rules', text], -1, kept) : change(() => ({ _: ['add', text] }), -1, kept))
  const lines = isOne ? b.rules.map((r) => ({ text: r.text, waits: r.check === true })).reverse() : (mine?.habits ?? []).map((text) => ({ text, waits: false }))
  const place = (now: Habits, text: string, i: number) => String((now.habits[i] === text ? i : Math.max(0, now.habits.indexOf(text))) + 1)
  const drop = (text: string, i: number) => (isOne
    ? rules(text, (p) => ['drop', p], i, (step) => ({ editing: undefined, note: { text: W.gone, at: i, step } }))
    : change((now) => ({ _: ['drop', place(now, text, i)], was: text }), i, (a) => ({ editing: undefined, note: { text: W.gone, at: i, back: a.took } })))
  const rewrite = (text: string, i: number, to: string) => (isOne ? rules(text, (p) => ['set', p, to], i, () => ({ editing: undefined })) : change((now) => ({ _: ['set', place(now, text, i), to], was: text }), i, () => ({ editing: undefined })))
  const undo = async () => {
    const { step, back } = d.note ?? {}
    if (back) return change(() => ({ _: ['add', back.text], at: back.n }), d.note?.at ?? -1)
    if (step) await inLine(async () => {
      const a = await askBrand($, cwd, { _: ['undo'], step })
      if (a) await showBrands($, a, L)
      if (!a || a.error) return tellError(a, d.note?.at ?? -1)
      await set({ note: undefined })
    })
  }
  // The language of the buttons is an option of the plugin. Changing it loads the panel anew, in that language.
  const speak = async () => {
    const row = (await $.config.list().catch(() => [])).find((x) => x.provider.plugin === $.plugin.name && x.key.endsWith('.language'))
    const done = row && (await $.config.set({ key: row.key, value: after(BUTTONS, lang) }).catch(() => undefined))
    if (!done || done.deny !== undefined) await set({ note: { text: W.locked, isBad: true, at: -2 } })
  }

  // ── what the page is made of ──
  const link = (key: string, label: string, press: () => unknown, isLit = false) =>
    night ? <Button key={key} label={label} plain onPress={async () => { await press() }}><Box><Text size="footnote" weight={isLit ? 'semibold' : 'regular'} color={isLit ? LIT : INK}>{label}</Text></Box></Button> : <Button key={key} label={label} onPress={async () => { await press() }} />
  const note = d.note ? (
    <Box key="note" gap="sm" alignItems="center">
      <Box flexShrink={1} flexGrow={1}><Text size="footnote" {...(d.note.isBad ? { color: LIT } : faint)}>{d.note.text}</Text></Box>
      {d.note.step || d.note.back ? link('undo', L.undo, undo) : null}
    </Box>
  ) : null
  const tell = (isHere: boolean) => (isHere ? note : null)
  const at = d.note?.at ?? -1
  const hair = night ? <Box height={0.06} width="100%" backgroundColor={HAIR} /> : null
  const small = (text: string) => <Text size="footnote" weight="medium" {...faint}>{text}</Text>

  const scope = (to: Bench['scope'], label: string) => {
    const isOn = isOne === (to === 'one'), press = async () => { typed = ''; added = 0; await set({ scope: to, editing: undefined, note: undefined }) }
    return night ? (
      <Button key={`for-${to}`} label={label} plain onPress={press}>
        <Box flexDirection="column" gap="xs"><Text weight="semibold" wrap="truncate-end" color={isOn ? INK : MUTED}>{label}</Text><Box height={0.12} width="100%" {...(isOn ? { backgroundColor: ORANGE } : {})} /></Box>
      </Button>
    ) : <Button key={`for-${to}`} label={isOn ? `● ${label}` : label} plain onPress={press} />
  }
  const row = ({ text, waits }: (typeof lines)[number], i: number) => {
    const isOpen = d.editing === text
    return (
      <Box key={`habit-${i}`} flexDirection="column" gap={night ? 'sm' : 0}>
        {tell(at === i)}
        <Box gap="sm" alignItems="flex-start">
          <Box width={night ? 2.4 : 3} flexShrink={0}><Text mono size="footnote" {...faint}>{String(i + 1).padStart(2, '0')}</Text></Box>
          <Box flexDirection="column" flexGrow={1} flexShrink={1}>
            {isOpen ? (
              <Input key={`in-habit-${i}`} value={rewritten ?? text} placeholder={W.how} submitLabel={L.save} autoFocus onInput={(x) => { rewritten = x }}
                onSubmit={async (x) => { const to = x.trim(); rewritten = x; await (to && to !== text ? rewrite(text, i, to) : set({ editing: undefined })) }} />
            ) : night ? (
              <Button key={`say-${i}`} label={text} plain onPress={async () => { rewritten = undefined; await set({ editing: text, note: undefined }) }}><Box><Text {...ink}>{text}</Text></Box></Button>
            ) : <Button key={`say-${i}`} label={text} plain onPress={async () => { rewritten = undefined; await set({ editing: text, note: undefined }) }} />}
          </Box>
          {waits ? link(`ok-${i}`, L.confirm, () => rules(text, (p) => ['confirm', p], i), true) : null}
          <Button key={`off-${i}`} label={night ? '✕' : L.remove} plain={night ? true : undefined} dimColor onPress={async () => { await drop(text, i) }} />
        </Box>
        {hair}
      </Box>
    )
  }
  // A choice inside the sentence: every press brings the next one.
  const pick = (key: string, before: string, value: string, end: string, press: () => unknown) => (
    <Box key={`line-${key}`} gap={night ? 'sm' : 1} flexWrap="wrap" alignItems="center">
      <Text size="heading" weight="bold" {...ink}>{before}</Text>
      <Box alignItems="center">
        {night ? <Button key={key} label={`${W.change}: ${value}`} plain onPress={async () => { await press() }}><Box><Text size="heading" weight="bold" underline color={LIT}>{value}</Text></Box></Button> : <Button key={key} label={value} onPress={async () => { await press() }} />}
        <Text size="heading" weight="bold" {...ink}>{end}</Text>
      </Box>
    </Box>
  )
  const cells = (columns - 1) / 2
  const style = (k: Rule) => {
    const isOn = !mine?.off.includes(k), label = W.rules[k], width = k === 'black' ? columns : cells
    const press = async () => { await change((now) => ({ _: [now.off.includes(k) ? 'on' : 'off', k] }), -3) }
    return night && Svg ? (
      <Button key={`rule-${k}`} label={`${label}: ${isOn ? W.on : W.off}`} plain onPress={press}>
        <Box flexDirection="column" width={width} gap="xs">
          <Svg source={rule(k, isOn)} alt="" />
          <Box gap="sm" alignItems="flex-start">
            <Box flexGrow={1} flexShrink={1}><Text size="footnote" color={isOn ? INK : MUTED}>{label}</Text></Box>
            <Text size="footnote" color={isOn ? ORANGE : LINE}>{isOn ? '●' : '○'}</Text>
          </Box>
        </Box>
      </Button>
    ) : <Button key={`rule-${k}`} label={`${isOn ? '●' : '○'} ${label}`} plain onPress={press} />
  }
  return (
    <Box flexDirection="column" gap={night ? 'lg' : 1} {...(night ? { width: columns } : {})}>
      {nav}
      <Box flexDirection="column" gap={night ? 'md' : 0}>
        {b ? <Box gap={night ? 'md' : 1}>{scope('all', W.all)}{scope('one', W.one(b.name))}</Box> : null}
        <Input key={`in-new-${isOne ? 'one' : 'all'}-${added}`} value={typed} placeholder={W.how} submitLabel={L.save} autoFocus={added > 0 ? true : undefined} onInput={(x) => { typed = x }}
          onSubmit={async (x) => { typed = x; if (x.trim()) await add(x.trim()) }} />
        {tell(at === -1)}
        {lines.length > 0 && <Box flexDirection="column" gap={night ? 'sm' : 0}>{lines.map(row)}</Box>}
        {tell(at >= lines.length)}
      </Box>
      <Box flexDirection="column" gap={night ? 'sm' : 0}>
        {small(W.each)}
        {pick('picture', W.make, W.picture[mine?.picture ?? '16:9'] ?? mine?.picture ?? '', W.comma, () => change((now) => ({ _: ['picture', after(PICTURES, now.picture)] }), -2))}
        {pick('voice', W.speak, W.voice[mine?.voice ?? ''] ?? mine?.voice ?? '', W.comma, () => change((now) => ({ _: ['voice', after(VOICES, now.voice) || 'any'] }), -2))}
        {pick('buttons', W.show, W.buttons[lang] ?? lang, W.stop, speak)}
        {tell(at === -2)}
      </Box>
      <Box flexDirection="column" gap={night ? 'md' : 0}>
        {small(W.style)}
        <Box flexDirection={night ? 'row' : 'column'} flexWrap="wrap" columnGap={night ? 1 : 0} rowGap={night ? 'md' : 0}>{RULES.map(style)}</Box>
        {tell(at === -3)}
      </Box>
    </Box>
  )
}
