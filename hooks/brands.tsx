// The panel's second page: one folder per brand, closed until it is pressed, and in it the seven parts every film starts
// from. It holds nothing of its own. It asks `tl brand` for what there is and for every change, so that Claude, the terminal
// and this page always work on the same files.
import { atom, read, update } from 'claude-code'
import type { ElementConstructor, EngineInterface, RenderNode, SvgProps } from 'claude-code'

import type { Brand, Desk, Project, Shelf } from '../types'
import { HAIR, INK, LINE, LIT, MUTED, NIGHT, ORANGE, contrast, folder, glass, newFolder, openFolder, palette, sample, threeGrounds } from './look'
import type { Cover } from './look'
import { openFile } from './open'

const FRESH: Desk = { sections: ['look'], colour: 0 }
const desk = atom({ plugin: 'motiarc-throughline', key: 'desk' } as const, FRESH)
const shelf = atom({ plugin: 'motiarc-throughline', key: 'shelf' } as const, null as Shelf | null)

const WORDS = {
  en: {
    title: 'Brands', none: 'No brands yet. What you keep here, every film for that brand starts from.',
    here: 'This project', uses: (n: number) => (n === 0 ? 'No projects yet' : n === 1 ? '1 project' : `${n} projects`),
    fresh: 'New brand', freshHow: 'Type its name', open: (n: string) => `Open the ${n} folder`, shut: 'Close', which: 'Which brand each project uses', youAreHere: 'You are here', noBrand: 'None', lostProject: 'This folder is gone',
    check: (n: number) => `${n} to check`, waits: 'to check', confirm: 'Confirm', remove: 'Remove', add: 'Add', cancel: 'Cancel', save: 'save', empty: 'Not filled in', undo: 'Undo',
    logo: 'Logo', prod: 'Product', look: 'Colours and type', voice: 'Voice', facts: 'Facts', mats: 'Materials', films: 'Films', rules: 'Only for this brand',
    say: 'Say it like this', what: 'What it does', who: 'For', apart: 'What sets it apart', flow: 'How people use it', flowHow: 'One step after the other:  Take a photo > See the score',
    line: 'A line in its own voice', tone: 'Tone', narrator: 'Narrator',
    colours: 'Colours', type: 'Type', onScreen: 'On screen', near: 'Similar in the project', dim: 'Text is hard to read on this background.', hexHow: '#FF4A1C', typeHow: 'The name of the typeface', badHex: (s: string) => `"${s}" is not a colour like #FF4A1C.`,
    factHow: 'Add one, press Enter', noEnd: 'No last day', until: (d: string) => `Until ${d}`, over: (d: string) => `Ended ${d}. No film uses it any more.`, still: (p: string, b: string) => `${p} still uses ${b}, like the folder it is in`, dayHow: 'Last day, like 2026-12-31', badDay: (s: string) => `"${s}" is not a day like 2026-12-31.`,
    logoFiles: 'Put logo files into the folder', matFiles: 'Put pictures and clips into the folder', again: 'Look again', lostFile: 'The file is gone', more: (n: number) => `${n} more in the folder`,
    noFilms: 'Films you make for this brand land here.', openFilm: (n: string) => `Open ${n}`, noFile: 'The file is not there any more.', ruleHow: 'Black outlines, hard shadows, no blur',
    merge: 'Merge into another brand', mergeInto: (n: string) => `Merge ${n} into`, hide: 'Hide', folder: 'Open the folder', hiddenOnes: (n: number) => `${n} hidden`, showAgain: (n: string) => `Show ${n} again`,
    merged: (a: string, b: string) => `${a} is now part of ${b}`, hid: (n: string) => `${n} is hidden`, took: (s: string) => `Taken out: ${s}`, now: (p: string, b: string) => `${p} uses ${b}`, back: 'Taken back', stale: 'This brand has just been changed elsewhere. Here is how it is now; press again if you still want to.', noTool: 'The brands could not be read. Throughline needs Node.js on this computer.', broken: 'brand.json in this folder cannot be read:',
  },
  'zh-Hant': {
    title: '品牌', none: '還沒有品牌。放在這裡的資料，每部片都會從它開始。',
    here: '這個專案', uses: (n: number) => (n === 0 ? '還沒有專案' : `${n} 個專案`),
    fresh: '新品牌', freshHow: '輸入名稱', open: (n: string) => `打開「${n}」資料夾`, shut: '關上', which: '每個專案用哪個品牌', youAreHere: '你在這裡', noBrand: '不用', lostProject: '這個資料夾不在了',
    check: (n: number) => `${n} 項待確認`, waits: '待確認', confirm: '確認', remove: '移除', add: '新增', cancel: '取消', save: '儲存', empty: '還沒填', undo: '復原',
    logo: 'Logo', prod: '產品', look: '顏色和字體', voice: '語氣', facts: '事實', mats: '素材', films: '影片', rules: '只屬於這個品牌',
    say: '名字這樣唸', what: '它做什麼', who: '給誰用', apart: '和別人哪裡不同', flow: '大家怎麼用', flowHow: '一步接一步，像這樣：拍照 > 看分數',
    line: '一句代表它語氣的話', tone: '口吻', narrator: '旁白',
    colours: '顏色', type: '字體', onScreen: '畫面佔比', near: '專案裡相近的顏色', dim: '文字放在這個背景上不好讀。', hexHow: '#FF4A1C', typeHow: '字體名稱', badHex: (s: string) => `「${s}」不是像 #FF4A1C 這樣的顏色。`,
    factHow: '新增一條，按 Enter', noEnd: '沒有截止日', until: (d: string) => `到 ${d}`, over: (d: string) => `${d} 已結束，不會再放進影片。`, still: (p: string, b: string) => `${p} 還是用「${b}」，因為它外層的資料夾用這個品牌`, dayHow: '最後一天，例如 2026-12-31', badDay: (s: string) => `「${s}」不是像 2026-12-31 這樣的日期。`,
    logoFiles: '把 logo 檔放進資料夾', matFiles: '把圖片和影片放進資料夾', again: '重新讀取', lostFile: '檔案不見了', more: (n: number) => `資料夾裡還有 ${n} 個`,
    noFilms: '為這個品牌做的影片會出現在這裡。', openFilm: (n: string) => `打開「${n}」`, noFile: '找不到這個檔案了。', ruleHow: '黑色外框、硬陰影、不要模糊',
    merge: '併入另一個品牌', mergeInto: (n: string) => `把「${n}」併入`, hide: '隱藏', folder: '打開資料夾', hiddenOnes: (n: number) => `${n} 個已隱藏`, showAgain: (n: string) => `重新顯示「${n}」`,
    merged: (a: string, b: string) => `「${a}」已併入「${b}」`, hid: (n: string) => `「${n}」已隱藏`, took: (s: string) => `已移除：${s}`, now: (p: string, b: string) => `${p} 改用「${b}」`, back: '已復原', stale: '這個品牌剛剛在別處被改過。現在顯示的是最新內容，還要改的話請再按一次。', noTool: '讀不到品牌資料。這台電腦要裝 Node.js 才能用。', broken: '這個資料夾裡的 brand.json 讀不出來：',
  },
} as const
type Words = (typeof WORDS)[keyof typeof WORDS]
export const brandWords = (language: unknown): Words => WORDS[language === 'zh-Hant' ? 'zh-Hant' : 'en']

// ── asking `tl brand` ──
type Request = { _: string[]; brand?: string; rev?: string; step?: string; for?: string }
type Answer = Shelf & { step?: string; error?: string; stale?: boolean }
async function ask($: EngineInterface, cwd: string, request: Request): Promise<Answer | undefined> {
  // The words travel as input, not as arguments: whatever the person types stays a value.
  const { stdout } = await $.process.run(['node', `${$.plugin.root}/tools/brand.mjs`, '-'], { stdin: JSON.stringify({ ...request, json: true }), ...(cwd ? { cwd } : {}) }).catch(() => ({ stdout: '' }))
  try {
    return JSON.parse(stdout) as Answer
  } catch {
    return undefined
  }
}
const keep = ({ here, brands, projects }: Answer): Shelf => ({ here, brands, projects })

// One at a time, in the order they were pressed.
let line: Promise<unknown> = Promise.resolve()
const inLine = <T,>(fn: () => Promise<T>): Promise<T> => {
  const mine = line.then(fn, fn)
  line = mine.catch(() => undefined)
  return mine
}
// The states of a brand that this page's own changes have left behind: a second press made before the first one was drawn is no surprise.
const left = new Set<string>()

// What a line of a list is known by.
const nameIn = (b: Brand | undefined, place: string): string[] => {
  const [, list = '', n] = /^(\w+)\.(\d+)/.exec(place) ?? [], x = (b?.[list as 'facts'] as unknown as Record<string, string>[] | undefined)?.[Number(n) - 1]
  return x ? (list === 'colours' ? [x.hex, x.name] : [x.text ?? x.file ?? x.family ?? x.name]).map(String) : []
}
// Shows what `tl brand` has answered. Lines go by their number: words that are being written for a line which now has
// another number must not land on the one that took its place, so their field closes.
async function show($: EngineInterface, a: Answer, L: Words) {
  const was = await read($, shelf), d = await read($, desk), of = (s: Shelf | null) => s?.brands.find((x) => x.id === d.open)
  const isMoved = /\.\d/.test(d.editing ?? '') && !nameIn(of(was), d.editing ?? '').some((x) => nameIn(of(a), d.editing ?? '').includes(x))
  if (isMoved) {
    drafts.delete(d.editing ?? '')
    await update($, desk, (x): Desk => ({ ...x, editing: undefined, note: { text: L.stale, isBad: true } }))
  }
  await update($, shelf, () => keep(a))
}

export async function refresh($: EngineInterface, cwd: string, L: Words) {
  await inLine(async () => {
    // A picture that could not be made gets another chance: the tools may have been set up since, or the file is whole now.
    for (const k of failed) small.delete(k)
    failed.clear()
    const a = await ask($, cwd, { _: ['list'] }), text = a ? a.error : L.noTool
    await update($, desk, (d): Desk => ({ ...d, note: text ? { text, isBad: true } : undefined }))
    if (a) await show($, a, L)
  })
}
// After Claude's own work: only where the page has been opened, and silently.
export async function refreshSeen($: EngineInterface, cwd: string, L: Words) {
  if (!(await read($, shelf))) return
  await inLine(async () => {
    const a = await ask($, cwd, { _: ['list'] })
    if (a) await show($, a, L)
  })
}

// ── small copies of its pictures ──
const PICTURE = /\.(png|jpe?g|webp|gif|avif|tiff?|svg|mp4|mov|m4v|webm)$/i
const small = new Map<string, Promise<string | undefined>>(), failed = new Set<string>()
type Size = { w: number; h: number; fit: 'cover' | 'contain'; kind: 'png' | 'jpg' }
async function pictures($: EngineInterface, files: string[], { w, h, fit, kind }: Size): Promise<(string | undefined)[]> {
  const keys = await Promise.all(files.map(async (f) => `${w}x${h} ${kind} ${f} ${(await $.fs.stat(f.replace(/@\d+$/, '')).catch(() => undefined))?.mtimeMs ?? 0}`))
  const missing = keys.flatMap((k, i) => (small.has(k) ? [] : [{ k, f: files[i] ?? '' }])).filter((x, i, all) => all.findIndex((y) => y.k === x.k) === i)
  if (missing.length) {
    const made = $.process.run(['node', `${$.plugin.root}/tools/thumbs.mjs`, String(w), String(h), fit, kind, ...missing.map((x) => x.f)])
      .then(({ stdout }) => JSON.parse(stdout) as (string | null)[], () => [])
      .catch((): (string | null)[] => [])
    missing.forEach((x, i) => small.set(x.k, made.then((all) => {
      if (!all[i]) failed.add(x.k)
      return all[i] ?? undefined
    })))
  }
  return Promise.all(keys.map((k) => small.get(k)))
}

// ── the page ──
type Ui = Pick<ReturnType<EngineInterface['ui']['resolve']>, 'Box' | 'Text' | 'Button' | 'Input' | 'Image'>
type Parts = Ui & { Svg?: ElementConstructor<SvgProps> }
type Page = { ui: Parts; night: boolean; columns: number; cwd: string; L: Words }

const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s)
const isHex = (s: string) => /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)
// What is being typed. It is no reason to draw the page again, but a page drawn again for another reason must still hold it.
const drafts = new Map<string, string>()
// How a folder looked when it was opened: it opens once, and does not open again because a colour in it has changed.
const opened = new Map<string, string>()
// How many facts were added since the folder was opened: each one leaves an empty field behind, not its own words.
let added = 0

export async function brandsPage($: EngineInterface, { ui, night, columns, cwd, L }: Page): Promise<RenderNode> {
  const { Box, Text, Button, Input, Image, Svg } = ui
  const d = await read($, desk)
  const all = (await read($, shelf)) ?? { here: null, brands: [], projects: [] }
  const shown = all.brands.filter((b) => !b.hidden)
  const b = shown.find((x) => x.id === d.open)
  const ink = night ? { color: INK } : {}
  const faint = night ? { color: MUTED } : { dimColor: true }
  const set = (change: Partial<Desk>) => update($, desk, (x): Desk => ({ ...x, ...change }))

  // One change. `own`: what it names cannot shift, so it may follow another change of this page that was not drawn yet.
  // `place`: the field it was typed in, which closes.
  const change = (request: Request | ((now: Brand) => Request | undefined), { note, own = false, place, then = {} }: { note?: string | ((a: Answer) => string); own?: boolean; place?: string; then?: Partial<Desk> } = {}) =>
    inLine(async () => {
      const now = (await read($, shelf))?.brands.find((x) => x.id === b?.id)
      const isMine = b?.rev !== undefined && left.has(b.rev)
      const where = place ?? (typeof request === 'object' && request.for ? 'projects' : undefined)
      const built = typeof request === 'function' ? (now ? request(now) : undefined) : request
      if (!built) return
      const spot = where ?? (b && /^(set|add|drop|confirm)$/.test(built._[0] ?? '') ? built._[1] : undefined)
      const rev = own ? now?.rev : b?.rev
      const a = await ask($, cwd, { ...built, ...(b && rev && !built.for && !built.step ? { brand: b.id, rev } : {}) })
      if (!a) return set({ note: { text: L.noTool, isBad: true, place: spot } })
      const after = a.brands.find((x) => x.id === b?.id)?.rev
      if (rev && after && rev !== after && !a.error) {
        left.add(rev)
        left.delete(after)
      }
      await show($, a, L)
      if (a.stale) return set({ note: isMine ? undefined : { text: L.stale, isBad: true, place: spot } })
      if (a.error) return set({ note: { text: a.error, isBad: true, place: spot } })
      // What was typed is kept until it has arrived: a refused field still holds it.
      if (place) drafts.delete(place)
      if (place === 'fact') added += 1
      await set({ ...(place ? { editing: undefined } : {}), ...then, note: note ? { text: typeof note === 'function' ? note(a) : note, step: built.step ? undefined : a.step, place: built.step ? d.note?.place : spot } : undefined })
    })

  // ── what a page is made of ──
  const link = (key: string, label: string, press: () => unknown, { lit = false, dim = false }: { lit?: boolean; dim?: boolean } = {}) =>
    night ? (
      <Button key={key} label={label} plain onPress={async () => { await press() }}>
        <Box><Text size="footnote" weight={lit ? 'semibold' : 'regular'} color={lit ? LIT : dim ? MUTED : INK}>{label}</Text></Box>
      </Button>
    ) : <Button key={key} label={label} plain={dim ? true : undefined} dimColor={dim ? true : undefined} onPress={async () => { await press() }} />
  const confirmButton = (place: string, what: string) => {
    const press = () => change({ _: ['confirm', place] }, { own: !/\.\d/.test(place) })
    return night ? (
      <Button key={`ok-${place}`} label={`${L.confirm}: ${what}`} plain onPress={async () => { await press() }}>
        <Box key={`chip-${place}`} paddingX="sm" borderStyle="round" borderColor={ORANGE} backgroundColor={ORANGE} hover={{ backgroundColor: LIT, borderColor: LIT }}><Text size="footnote" weight="semibold" color="#000000">{L.confirm}</Text></Box>
      </Button>
    ) : <Button key={`ok-${place}`} label={L.confirm} variant="primary" onPress={async () => { await press() }} />
  }
  const removeButton = (place: string, what: string) => (
    <Button key={`off-${place}`} label={night ? '✕' : L.remove} plain={night ? true : undefined} dimColor onPress={async () => { await change({ _: ['drop', place] }, { note: L.took(what), then: { editing: undefined, ...(/^colours/.test(place) ? { colour: 0 } : /^materials/.test(place) ? { material: undefined } : {}) } }) }} />
  )
  // What just happened is told where it happened: under the field, above the line that took the place of a removed one, else at
  // the end of its part. Once on a page.
  const note = d.note ? (
    <Box key="note" gap="sm" alignItems="center">
      <Box flexShrink={1} flexGrow={1}><Text size="footnote" {...(d.note.isBad ? { color: LIT } : faint)}>{d.note.text}</Text></Box>
      {d.note.step ? link('undo', L.undo, () => change({ _: ['undo'], step: d.note?.step }, { note: L.back, then: { editing: undefined } })) : null}
    </Box>
  ) : null
  let isTold = false
  const tell = (isHere: boolean) => {
    if (!isHere || isTold) return null
    isTold = true
    return note
  }
  // `then` runs with what was typed; a field that was left empty takes its place out, if there was something in it
  const field = (key: string, value: string, hint: string, save: (text: string) => unknown, { rows = 1, focus = true, clears = true }: { rows?: number; focus?: boolean; clears?: boolean } = {}) => (
    <Box flexDirection="column" gap={night ? 'xs' : 0}>
    <Input key={`in-${key}${key === 'fact' && added ? `-${added}` : ''}`} value={drafts.get(key) ?? value} placeholder={hint} submitLabel={L.save} rows={rows} autoFocus={focus ? true : undefined}
      onInput={(text) => { drafts.set(key, text) }}
      onSubmit={async (text) => {
        const said = text.trim()
        if (!said && (!clears || !value)) return set({ editing: undefined })
        await save(said)
      }} />
      {tell(d.note?.place === key)}
    </Box>
  )
  const edit = (place: string | undefined) => { if (place) drafts.delete(place); return set({ editing: place, note: undefined }) }
  const refuse = (place: string, text: string) => set({ note: { text, isBad: true, place } })
  const setPlace = (place: string, words: string[], value: string) =>
    words.some(Boolean) ? change({ _: ['set', place, ...words.filter(Boolean)] }, { own: !/\.\d/.test(place), place }) : change({ _: ['drop', place] }, { own: !/\.\d/.test(place), note: L.took(value), place })

  // One thing the person can read, press and rewrite.
  const word = (place: string, name: string, value: string, { size = 'body', rows = 1, hint = '', isStrong = false, split }: { size?: 'body' | 'heading' | 'title' | 'footnote'; rows?: number; hint?: string; isStrong?: boolean; split?: (s: string) => string[] } = {}) => {
    const waits = b?.waits.includes(place) ?? false
    const isOpen = d.editing === place
    return (
      <Box flexDirection="column" gap={night ? 'xs' : 0}>
        <Box gap="sm" alignItems="center">
          <Text size="footnote" {...faint}>{name}</Text>
          <Box flexGrow={1} />
          {isOpen ? link(`no-${place}`, L.cancel, () => edit(undefined), { dim: true }) : waits ? confirmButton(place, name) : null}
        </Box>
        {isOpen ? field(place, value, hint, (text) => setPlace(place, split ? split(text) : [text], value), { rows })
          : night ? (
            <Button key={`say-${place}`} label={`${name}: ${value || L.empty}`} plain onPress={async () => { await edit(place) }}>
              <Box width={columns}><Text size={size} weight={isStrong ? 'bold' : 'regular'} {...(value ? ink : faint)}>{value || L.empty}</Text></Box>
            </Button>
          ) : <Button key={`say-${place}`} label={value || L.empty} plain dimColor={value ? undefined : true} onPress={async () => { await edit(place) }} />}
        {tell(d.note?.place === place)}
      </Box>
    )
  }
  // One line of a list, with what can be done to it at its right.
  const row = (place: string, what: string, body: RenderNode, isCheck: boolean | undefined) => (
    <Box key={`row-${place}`} flexDirection="column" gap={night ? 'xs' : 0}>
      {tell(d.note?.place === place)}
      <Box gap="sm" alignItems="flex-start">
        <Box flexDirection="column" flexGrow={1} flexShrink={1}>{body}</Box>
        {isCheck ? confirmButton(place, what) : null}
        {removeButton(place, what)}
      </Box>
    </Box>
  )
  const written = (place: string, value: string, hint: string) =>
    d.editing === place ? field(place, value, hint, (text) => setPlace(place, [text], value), { clears: false })
      : night ? (
        <Button key={`say-${place}`} label={value} plain onPress={async () => { await edit(place) }}><Box><Text {...ink}>{value}</Text></Box></Button>
      ) : <Button key={`say-${place}`} label={value} plain onPress={async () => { await edit(place) }} />
  const hair = night ? <Box height={0.06} width="100%" backgroundColor={HAIR} /> : null
  const heading = (text: string, more?: RenderNode) => (
    <Box gap="sm" alignItems="center"><Text size="footnote" weight="medium" {...faint}>{text}</Text><Box flexGrow={1} />{more ?? null}</Box>
  )

  const at = (x: Brand, file: string) => `${x.folder}/${file}`
  // The logo a folder wears: the small mark if there is one.
  const logoOf = (x: Brand) => {
    const L2 = x.logos.filter((l) => !l.lost && PICTURE.test(l.file))
    return L2.find((l) => /icon|mark|symbol|圖示|標誌/i.test(l.use ?? '')) ?? L2[0]
  }
  const cover = async (x: Brand, papers = true): Promise<Cover> => {
    const logo = x.error ? undefined : logoOf(x)
    const pics = x.error || !papers ? [] : x.materials.filter((m) => !m.lost && PICTURE.test(m.file)).slice(0, 2)
    const [[mark], shots] = await Promise.all([logo ? pictures($, [at(x, logo.file)], { w: 200, h: 144, fit: 'contain', kind: 'png' }) : [undefined], pictures($, pics.map((m) => at(x, m.file)), { w: 196, h: 140, fit: 'cover', kind: 'jpg' })])
    // A drawing holds 131,072 characters at most: a picture that would not fit leaves its place to a plain sheet.
    const fits = (data: string | undefined) => (data && data.length < 40_000 ? data : undefined)
    return { name: x.name, line: x.error ? '' : x.line, colours: x.error ? undefined : palette(x.colours), logo: fits(mark), papers: shots.map(fits) }
  }

  const projects = [...(all.here ? [all.here] : []), ...all.projects]
  if (!b) {
    // ── the shelf ──
    // Two folders side by side at any width; a drawing without a size of its own fills the box it is in.
    const cells = Math.floor((columns - 1) / 2)
    const gone = all.brands.filter((x) => x.hidden && !x.into)
    const covers = night && Svg ? await Promise.all(shown.map((x) => cover(x))) : []
    const go = (x: Brand) => {
      drafts.clear()
      opened.delete(x.id)
      added = 0
      return set({ ...FRESH, sections: d.sections, open: x.id })
    }
    const sub = (x: Brand) => {
      const isHere = all.here?.brand === x.id
      return { isHere, text: isHere ? L.here : L.uses(projects.filter((p) => p.brand === x.id).length) }
    }
    const under = (name: string, text: string, isLit: boolean) => (
      <Box flexDirection="column"><Text weight="bold" wrap="truncate-end" {...ink}>{name}</Text><Text size="footnote" wrap="truncate-end" {...(isLit ? { color: LIT } : faint)}>{text}</Text></Box>
    )
    const used = night && Svg ? await Promise.all(shown.map((x) => cover(x, false))) : []
    const choice = (p: Project, id: string | null, name: string, face: Cover | undefined) => {
      const isOn = p.brand === id || (id === null && !shown.some((x) => x.id === p.brand))
      // A folder without a brand of its own has the one of the folder around it: what is told is what came of it.
      const told = (a: Answer) => {
        const now = [a.here, ...a.projects].find((x) => x?.dir === p.dir)?.brand ?? null
        return now === id ? L.now(p.name, name) : L.still(p.name, a.brands.find((x) => x.id === now)?.name ?? L.noBrand)
      }
      const press = async () => { await change({ _: ['use', id ?? '-'], for: p.dir }, { note: told, then: { picking: undefined } }) }
      return night && Svg ? (
        <Button key={id ? `use-${id}` : 'no-brand'} label={L.now(p.name, name)} plain onPress={press}>
          <Box flexDirection="column" width={9} alignItems="center" gap="xs">
            {face ? <Svg source={folder(face, 'rest', { papers: false })} alt="" width={66} height={53} /> : <Box height={3} alignItems="center"><Text {...faint}>—</Text></Box>}
            <Text size="footnote" wrap="truncate-end" weight={isOn ? 'semibold' : 'regular'} color={isOn ? LIT : INK}>{name}</Text>
          </Box>
        </Button>
      ) : <Button key={id ? `use-${id}` : 'no-brand'} label={`${isOn ? '● ' : ''}${name}`} onPress={press} />
    }
    return (
      <Box flexDirection="column" gap={night ? 'lg' : 1} {...(night ? { width: columns } : {})}>
        <Text size="title" weight="bold" {...ink}>{L.title}</Text>
        {tell(d.note?.place !== 'projects' && !(d.adding && d.note?.place === 'new'))}
        {shown.length === 0 && <Text {...faint}>{L.none}</Text>}
        <Box flexDirection={night ? 'row' : 'column'} flexWrap="wrap" columnGap={night ? 1 : 0} rowGap={night ? 'md' : 0}>
          {shown.map((x, i) => {
            const s = sub(x), c = covers[i]
            return night && Svg && c ? (
              <Box key={`k-${x.id}`} flexDirection="column" width={cells}>
                <Box position="relative" width={cells}>
                  <Svg source={folder(c, d.shut === x.id ? 'shut' : 'rest', { ground: NIGHT })} alt="" isInteractive={d.shut === x.id} />
                  <Box position="absolute" top={0} left={0} width={cells} display="none" hover={{ display: 'flex' }}><Svg source={folder(c, 'lift', { ground: NIGHT })} alt="" /></Box>
                  <Box position="absolute" top={0} left={0} width={cells}><Button key={`open-${x.id}`} label={L.open(x.name)} plain onPress={async () => { await go(x) }}><Box width={cells}><Svg source={glass(188, 150)} alt={L.open(x.name)} /></Box></Button></Box>
                </Box>
                {under(x.name, s.text, s.isHere)}
              </Box>
            ) : <Button key={`open-${x.id}`} label={`${x.name}  ${s.text}${x.waits?.length ? `  ${L.check(x.waits.length)}` : ''}`} onPress={async () => { await go(x) }} />
          })}
          {night && Svg ? (
            <Box key="k-new" flexDirection="column" width={cells}>
              <Button key="new" label={L.fresh} plain onPress={async () => { drafts.delete('new'); await set({ adding: !d.adding, note: undefined }) }}><Box width={cells}><Svg source={newFolder()} alt={L.fresh} /></Box></Button>
              {under(L.fresh, L.freshHow, false)}
            </Box>
          ) : <Button key="new" label={L.fresh} onPress={async () => { drafts.delete('new'); await set({ adding: !d.adding, note: undefined }) }} />}
        </Box>
        {d.adding && field('new', '', L.freshHow, async (name) => {
          const had = new Set(all.brands.map((x) => x.id))
          await change({ _: ['new', name] }, { place: 'new' })
          const made = (await read($, shelf))?.brands.find((x) => !had.has(x.id))
          if (made) { drafts.clear(); await set({ ...FRESH, sections: ['logo', 'prod'], open: made.id }) }
        })}
        {gone.length > 0 && (d.hidden ? <Box flexDirection="column" gap={night ? 'xs' : 0}>{gone.map((x) => link(`back-${x.id}`, L.showAgain(x.name), () => change({ _: ['unhide', x.id] }), { dim: true }))}</Box> : link('hidden', L.hiddenOnes(gone.length), () => set({ hidden: true }), { dim: true }))}
        {projects.length > 0 && shown.length > 0 && (
          <Box flexDirection="column" gap={night ? 'sm' : 0}>
            {heading(L.which)}
            {tell(d.note?.place === 'projects')}
            {projects.map((p) => {
              const isOpen = d.picking === p.dir, name = shown.find((x) => x.id === p.brand)?.name
              const press = async () => { await set({ picking: isOpen ? undefined : p.dir, note: undefined }) }
              const small = !p.there ? L.lostProject : p.dir === all.here?.dir ? L.youAreHere : ''
              return (
                <Box key={`p-${p.dir}`} flexDirection="column" gap={night ? 'sm' : 0}>
                  {hair}
                  {night ? (
                    <Button key={`project-${p.dir}`} label={`${p.name}: ${name ?? L.noBrand}`} plain onPress={press}>
                      <Box width={columns} gap="sm" alignItems="center">
                        <Box flexDirection="column" flexGrow={1} flexShrink={1}><Text mono size="footnote" wrap="truncate-end" {...ink}>{p.name}</Text>{small !== '' && <Text size="caption" color={p.there ? LIT : MUTED}>{small}</Text>}</Box>
                        <Text size="footnote" {...(name ? ink : faint)}>{name ?? L.noBrand}</Text>
                        <Text {...faint}>{isOpen ? '▴' : '▾'}</Text>
                      </Box>
                    </Button>
                  ) : <Button key={`project-${p.dir}`} label={`${p.name}: ${name ?? L.noBrand}${small ? ` (${small})` : ''}`} plain onPress={press} />}
                  {isOpen && <Box gap="sm" flexWrap="wrap">{[...shown.map((x, i) => choice(p, x.id, x.name, used[i])), choice(p, null, L.noBrand, undefined)]}</Box>}
                </Box>
              )
            })}
          </Box>
        )}
      </Box>
    )
  }

  // ── an open folder ──
  const c = await cover(b, false)
  const look = JSON.stringify(c)
  if (!opened.has(b.id)) opened.set(b.id, look)
  const isOpening = opened.get(b.id) === look
  if (!isOpening) opened.set(b.id, '')
  const shut = () => set({ open: undefined, shut: b.id, editing: undefined, merging: undefined, material: undefined, note: undefined })
  const top = () => (
    <Box flexDirection="column" gap={night ? 'sm' : 0}>
      {night && Svg ? <Svg source={openFolder(c, isOpening)} alt={b.name} isInteractive /> : null}
      <Box gap="sm" alignItems="center">
        <Box flexDirection="column" flexGrow={1} flexShrink={1}>
          {b.error ? <Text size="heading" weight="bold" {...ink}>{b.name}</Text> : d.editing === 'name' ? field('name', b.name, '', (text) => setPlace('name', [text], b.name), { clears: false }) : night ? (
            <Button key="say-name" label={b.name} plain onPress={async () => { await edit('name') }}><Box><Text size="heading" weight="bold" {...ink}>{b.name}</Text></Box></Button>
          ) : <Button key="say-name" label={b.name} plain onPress={async () => { await edit('name') }} />}
          {b.kind ? <Text size="footnote" {...faint}>{b.kind}</Text> : null}
        </Box>
        {b.waits?.length ? link('check', L.check(b.waits.length), () => set({ colour: Math.max(0, b.colours.findIndex((x) => x.check)), sections: [...new Set([...d.sections, ...SECTIONS.filter((s) => waitsIn(b, s) > 0)])] }), { lit: true }) : null}
        {night ? (
          <Button key="shut" label={L.shut} plain onPress={async () => { await shut() }}><Box key="chip-shut" paddingX="sm" borderStyle="round" borderColor={LINE} hover={{ borderColor: MUTED }}><Text size="footnote" {...ink}>{L.shut}</Text></Box></Button>
        ) : <Button key="shut" label={L.shut} onPress={async () => { await shut() }} />}
      </Box>
      {tell(true)}
    </Box>
  )
  const openBrand = () => openFile($, b.folder, L.noFile)
  if (b.error) return <Box flexDirection="column" gap={night ? 'md' : 1}>{top()}<Text size="footnote" {...ink}>{`${L.broken} ${b.error}`}</Text><Box gap="md">{link('folder', L.folder, openBrand)}{link('again', L.again, () => refresh($, cwd, L), { dim: true })}</Box></Box>

  // Files come in through the folder itself; the page then reads it again.
  const drop = (sub: string, label: string) => (
    <Box gap="md">
      {link(`put-${sub}`, `＋ ${label}`, async () => openFile($, (await $.fs.exists(at(b, sub)).catch(() => false)) ? at(b, sub) : b.folder, L.noFile))}
      {link(`again-${sub}`, L.again, () => refresh($, cwd, L), { dim: true })}
    </Box>
  )
  const isOpen = (s: string) => d.sections.includes(s)
  const inside: Record<Section, () => Promise<RenderNode> | RenderNode> = {
    logo: () => (
      <Box flexDirection="column" gap={night ? 'md' : 0}>
        {Svg && c.logo ? <Svg source={threeGrounds(c)} alt={L.logo} /> : null}
        {b.logos.map((l, i) => row(`logos.${i + 1}`, l.use ?? l.file, <Text size="footnote" {...(l.lost ? { color: LIT } : faint)}>{l.lost ? `${l.use ?? l.file}: ${L.lostFile}` : l.use ?? l.file}</Text>, l.check))}
        {drop('logo', L.logoFiles)}
        {word('say', L.say, b.say, { size: 'heading', isStrong: true })}
      </Box>
    ),
    prod: () => (
      <Box flexDirection="column" gap={night ? 'md' : 0}>
        {word('what', L.what, b.what, { size: 'heading', isStrong: true, rows: 2 })}
        {word('who', L.who, b.who)}
        {word('apart', L.apart, b.apart, { rows: 2 })}
        {word('flow', L.flow, b.flow.join(' > '), { rows: 3, hint: L.flowHow, split: (s) => s.split(/\n|\s*>\s*/) })}
      </Box>
    ),
    look: () => {
      const whole = b.colours.reduce((sum, x) => sum + Math.max(1, x.share ?? 0), 0)
      const n = Math.min(d.colour, b.colours.length - 1), cur = b.colours[n], place = `colours.${n + 1}`, p = palette(b.colours)
      // A colour goes by its number: a second press follows the first only while that number is still this colour.
      const isStill = (now: Brand) => now.colours[n]?.name === cur?.name && now.colours[n]?.hex === cur?.hex
      const step = (by: number) => change((now) => (isStill(now) ? { _: ['set', `${place}.share`, String(Math.min(100, Math.max(1, (now.colours[n]?.share ?? 0) + by)))] } : undefined), { own: true })
      const setHex = (hex: string) => (isHex(hex) ? change((now) => (isStill(now) ? { _: ['set', `${place}.hex`, hex] } : undefined), { own: true, place: `${place}.hex` }) : refuse(`${place}.hex`, L.badHex(hex)))
      return (
        <Box flexDirection="column" gap={night ? 'md' : 0}>
          {heading(L.colours, link('add-colour', L.add, () => edit('colours.new')))}
          {d.editing === 'colours.new' && field('colours.new', '', L.hexHow, (hex) => (isHex(hex) ? change({ _: ['add', 'colours', hex] }, { own: true, place: 'colours.new', then: { colour: b.colours.length } }) : refuse('colours.new', L.badHex(hex))))}
          <Box alignItems="flex-start" gap={night ? 0 : 1} flexDirection={night ? 'row' : 'column'}>
            {b.colours.map((x, i) => {
              const label = `${night || i !== n ? '' : '● '}${x.name ?? ''} ${x.hex} ${x.share ?? 0} %`
              const press = async () => { await set({ colour: i, editing: undefined }) }
              return night ? (
                <Box key={`swatch-${i}`}><Button key={`colour-${i}`} label={label} plain onPress={press}><Box width={(Math.max(1, x.share ?? 0) / whole) * (columns - 1.6 * b.colours.length) + 1.6} height={i === n ? 5 : 4} backgroundColor={isHex(x.hex) ? x.hex : LINE} {...(isHex(x.hex) && contrast(x.hex, NIGHT) < 1.1 ? { borderStyle: 'single' as const, borderColor: LINE } : {})} /></Button></Box>
              ) : <Box key={`swatch-${i}`} gap={1}><Text {...(isHex(x.hex) ? { color: x.hex } : {})}>██</Text><Button key={`colour-${i}`} label={label} plain onPress={press} /></Box>
            })}
          </Box>
          {cur && (
            <Box flexDirection="column" gap={night ? 'sm' : 0}>
              {row(place, cur.name ?? cur.hex, (
                <Box flexDirection="column" gap={night ? 'xs' : 0}>
                  {written(`${place}.name`, cur.name ?? '', '')}
                  {d.editing === `${place}.hex` ? field(`${place}.hex`, cur.hex, L.hexHow, setHex, { clears: false }) : night ? (
                    <Button key={`say-${place}.hex`} label={cur.hex} plain onPress={async () => { await edit(`${place}.hex`) }}><Box><Text size="title" mono {...ink}>{cur.hex}</Text></Box></Button>
                  ) : <Button key={`say-${place}.hex`} label={cur.hex} plain onPress={async () => { await edit(`${place}.hex`) }} />}
                </Box>
              ), cur.check)}
              <Box gap="sm" alignItems="center">
                <Text size="footnote" {...faint}>{L.onScreen}</Text>
                <Box flexGrow={1} />
                <Button key="less" label="−" onPress={async () => { await step(-5) }} />
                <Text tabular {...ink}>{`${cur.share ?? 0} %`}</Text>
                <Button key="more" label="＋" onPress={async () => { await step(5) }} />
              </Box>
              {cur.near?.length ? (
                <Box gap="sm" alignItems="center" flexWrap="wrap">
                  <Text size="footnote" {...faint}>{L.near}</Text>
                  {cur.near.filter(isHex).slice(0, 6).map((hex) => (night ? <Button key={`near-${hex}`} label={hex} plain onPress={async () => { await setHex(hex) }}><Box width={2.6} height={1.1} backgroundColor={hex} /></Button> : <Button key={`near-${hex}`} label={hex} onPress={async () => { await setHex(hex) }} />))}
                </Box>
              ) : null}
            </Box>
          )}
          {p && b.colours.length > 1 && contrast(p.ink, p.ground) < 4.5 ? <Text size="footnote" color={LIT}>{L.dim}</Text> : null}
          {heading(L.type, link('add-type', L.add, () => edit('type.new')))}
          {d.editing === 'type.new' && field('type.new', '', L.typeHow, (name) => change({ _: ['add', 'type', name] }, { own: true, place: 'type.new' }))}
          {b.type.map((t, i) => row(`type.${i + 1}`, t.family, (
            <Box flexDirection="column">
              {night && Svg ? <Svg source={sample(t.family, String(t.weight ?? ''))} alt="Aa" width={130} height={62} /> : null}
              <Text {...ink}>{t.family}</Text>
              <Text size="footnote" {...faint}>{[t.use, t.weight, t.lost ? L.lostFile : ''].filter(Boolean).join(' · ')}</Text>
            </Box>
          ), t.check))}
        </Box>
      )
    },
    voice: () => (
      <Box flexDirection="column" gap={night ? 'md' : 0}>
        {word('line', L.line, b.line, { size: 'heading', isStrong: true })}
        {word('tone', L.tone, b.tone)}
        {word('narrator', L.narrator, b.narrator)}
      </Box>
    ),
    facts: () => {
      return (
        <Box flexDirection="column" gap={night ? 'sm' : 0}>
          {b.facts.map((f, i) => {
            const place = `facts.${i + 1}`, day = `${place}.until`, small = f.over ? L.over(f.until ?? '') : f.until ? L.until(f.until) : L.noEnd
            return row(place, f.text, (
              <Box flexDirection="column">
                {written(place, f.text, '')}
                {d.editing === day ? field(day, f.until ?? '', L.dayHow, (v) => (!v || isDay(v) ? setPlace(day, [v], f.until ?? '') : refuse(day, L.badDay(v)))) : link(`say-${day}`, small, () => edit(day), { dim: true })}
              </Box>
            ), f.check)
          })}
          {field('fact', '', L.factHow, (text) => change({ _: ['add', 'facts', text] }, { own: true, place: 'fact' }), { focus: false })}
        </Box>
      )
    },
    mats: async () => {
      const MOST = 12, seen = b.materials.slice(0, MOST), cell = Math.floor((columns - 3) / 4), cur = d.material === undefined ? undefined : b.materials[d.material]
      const pics = night ? await pictures($, seen.map((m) => at(b, m.file)), { w: 152, h: 176, fit: 'cover', kind: 'png' }) : []
      const press = (i: number) => async () => { await set({ material: d.material === i ? undefined : i, editing: undefined }) }
      return (
        <Box flexDirection="column" gap={night ? 'sm' : 0}>
          <Box flexWrap="wrap" gap={night ? 'xs' : 0} flexDirection={night ? 'row' : 'column'}>
            {seen.map((m, i) => {
              const name = m.what ?? m.file, png = pics[i]
              return night ? (
                <Box key={`mat-${i}`}><Button key={`material-${i}`} label={name} plain onPress={press(i)}>
                  {png ? <Image source={{ png }} columns={cell} rows={4} alt={name} /> : <Box width={cell} height={4} alignItems="center" justifyContent="center" backgroundColor={HAIR}><Text size="caption" {...faint}>{(/\.(\w+)$/.exec(m.file)?.[1] ?? '').toUpperCase()}</Text></Box>}
                </Button></Box>
              ) : <Button key={`material-${i}`} label={`${name}${m.check ? ` (${L.waits})` : ''}`} plain onPress={press(i)} />
            })}
          </Box>
          {b.materials.length > MOST ? <Text size="footnote" {...faint}>{L.more(b.materials.length - MOST)}</Text> : null}
          {cur && d.material !== undefined ? row(`materials.${d.material + 1}`, cur.what ?? cur.file, <Box flexDirection="column">{written(`materials.${d.material + 1}`, cur.what ?? cur.file, '')}<Text size="footnote" {...faint}>{cur.lost ? L.lostFile : cur.source ?? cur.file}</Text></Box>, cur.check) : null}
          {b.materials.map((m, i) => (m.check && i !== d.material ? row(`materials.${i + 1}`, m.what ?? m.file, <Text {...ink}>{m.what ?? m.file}</Text>, true) : null))}
          {drop('materials', L.matFiles)}
        </Box>
      )
    },
    films: async () => {
      const newest = b.films.map((f, i) => ({ f, place: `films.${i + 1}` })).reverse()
      const files = await Promise.all(newest.map(({ f }) => finalOf($, f.folder)))
      const pics = night ? await pictures($, files.map((x, i) => (x ? `${x}@${Math.round(Number(newest[i]?.f.length) * 0.5) || 1}` : '')).slice(0, 8), { w: 176, h: 100, fit: 'cover', kind: 'png' }) : []
      return (
        <Box flexDirection="column" gap={night ? 'sm' : 0}>
          {newest.length === 0 && <Text size="footnote" {...faint}>{L.noFilms}</Text>}
          {newest.map(({ f, place }, i) => {
            const long = typeof f.length === 'number' ? `${Math.floor(f.length / 60)}:${String(Math.round(f.length % 60)).padStart(2, '0')}` : f.length ?? ''
            const small = [f.idea, long, f.date].filter(Boolean).join(' · '), png = pics[i], file = files[i]
            const press = async () => { await openFile($, file, L.noFile) }
            return row(place, f.name, night ? (
              <Button key={`film-${i}`} label={L.openFilm(f.name)} plain onPress={press}>
                <Box gap="sm" alignItems="center">
                  {png ? <Image source={{ png }} columns={10} rows={2} alt={f.name} /> : <Box width={10} height={2.4} backgroundColor={HAIR} />}
                  <Box flexDirection="column" flexShrink={1}><Text {...ink}>{f.name}</Text><Text size="footnote" {...faint}>{small}</Text></Box>
                </Box>
              </Button>
            ) : <Button key={`film-${i}`} label={`${f.name}  ${small}`} plain onPress={press} />, f.check)
          })}
        </Box>
      )
    },
  }
  const brief: Record<Section, () => RenderNode> = {
    logo: () => <Text size="footnote" wrap="truncate-end" {...faint}>{b.say}</Text>,
    prod: () => <Text size="footnote" wrap="truncate-end" {...faint}>{b.what}</Text>,
    look: () => <Box>{b.colours.slice(0, 8).filter((x) => isHex(x.hex)).map((x) => <Text color={x.hex}>■</Text>)}</Box>,
    voice: () => <Text size="footnote" wrap="truncate-end" {...faint}>{b.tone || b.line}</Text>,
    facts: () => <Text size="footnote" {...faint}>{b.facts.length || ''}</Text>,
    mats: () => <Text size="footnote" {...faint}>{b.materials.length || ''}</Text>,
    films: () => <Text size="footnote" {...faint}>{b.films.length || ''}</Text>,
  }
  const sections = await Promise.all(SECTIONS.map(async (s) => {
    const open = isOpen(s), waits = waitsIn(b, s), body = open ? await inside[s]() : null
    const press = async () => { await set({ sections: open ? d.sections.filter((x) => x !== s) : [...d.sections, s], editing: undefined, note: undefined }) }
    const label = waits ? `${L[s]}, ${L.check(waits)}` : L[s]
    return (
      <Box key={`part-${s}`} flexDirection="column" gap={night ? 'sm' : 0}>
        {hair}
        {night ? (
          <Button key={`section-${s}`} label={label} plain onPress={press}>
            <Box width={columns} gap="sm" alignItems="center">
              <Box flexShrink={0}><Text weight="semibold" {...ink}>{L[s]}</Text></Box>
              {waits > 0 && <Text size="caption" color={ORANGE}>●</Text>}
              <Box flexGrow={1} flexShrink={1} justifyContent="flex-end">{open ? null : brief[s]()}</Box>
              <Text {...faint}>{open ? '▴' : '▾'}</Text>
            </Box>
          </Button>
        ) : <Button key={`section-${s}`} label={`${open ? '▾' : '▸'} ${label}`} plain onPress={press} />}
        {body ? <Box flexDirection="column" gap={night ? 'sm' : 0} paddingBottom={night ? 'md' : 0} paddingLeft={night ? 0 : 2}>{body}{tell(PLACES[s].test(d.note?.place ?? ''))}</Box> : null}
      </Box>
    )
  }))
  const others = shown.filter((x) => x.id !== b.id && !x.error)
  const rules = (
    <Box flexDirection="column" gap={night ? 'sm' : 0}>
      {hair}
      {heading(L.rules, link('add-rule', L.add, () => edit('rules.new')))}
      {b.rules.map((r, i) => row(`rules.${i + 1}`, r.text, written(`rules.${i + 1}`, r.text, ''), r.check))}
      {d.editing === 'rules.new' && field('rules.new', '', L.ruleHow, (text) => change({ _: ['add', 'rules', text] }, { own: true, place: 'rules.new' }))}
      {tell(/^rules/.test(d.note?.place ?? ''))}
    </Box>
  )
  return (
    <Box flexDirection="column" gap={night ? 'md' : 1} {...(night ? { width: columns } : {})}>
      {top()}
      <Box flexDirection="column" gap={night ? 'sm' : 0}>{sections}</Box>
      {rules}
      <Box flexDirection="column" gap={night ? 'sm' : 0}>
        {hair}
        {d.merging ? (
          <Box flexDirection="column" gap={night ? 'sm' : 0}>
            <Text size="footnote" {...ink}>{L.mergeInto(b.name)}</Text>
            <Box gap="md" flexWrap="wrap">
              {others.map((x) => link(`into-${x.id}`, x.name, () => change({ _: ['merge', b.id, x.id] }, { note: L.merged(b.name, x.name), then: { open: undefined, shut: x.id, merging: undefined, editing: undefined } }), { lit: true }))}
              {link('no-merge', L.cancel, () => set({ merging: undefined }), { dim: true })}
            </Box>
          </Box>
        ) : (
          <Box gap="md" flexWrap="wrap">
            {link('folder', L.folder, openBrand, { dim: true })}
            {others.length > 0 ? link('merge', L.merge, () => set({ merging: true }), { dim: true }) : null}
            {link('hide', L.hide, () => change({ _: ['hide', b.id] }, { note: L.hid(b.name), then: { open: undefined, editing: undefined } }), { dim: true })}
          </Box>
        )}
      </Box>
    </Box>
  )
}

const SECTIONS = ['logo', 'prod', 'look', 'voice', 'facts', 'mats', 'films'] as const
type Section = (typeof SECTIONS)[number]
const PLACES: Record<Section, RegExp> = { logo: /^(say$|logos(\.|$))/, prod: /^(what|who|apart|flow)$/, look: /^(colours|type)(\.|$)/, voice: /^(line|tone|narrator)$/, facts: /^facts?(\.|$)/, mats: /^materials\./, films: /^films\./ }
const waitsIn = (b: Brand, s: Section): number => b.waits.filter((p) => PLACES[s].test(p)).length

// The finished MP4 of a film folder, by what its film.json says.
async function finalOf($: EngineInterface, dir: string | undefined): Promise<string | undefined> {
  if (!dir) return undefined
  try {
    const F = JSON.parse(await $.fs.read(`${dir}/film.json`)) as { file?: string; h?: number; fps?: number }
    const file = `${dir}/delivery/${F.file}_${F.h || 1080}p${F.fps || 60}.mp4`
    return F.file && (await $.fs.exists(file)) ? file : undefined
  } catch {
    return undefined
  }
}
