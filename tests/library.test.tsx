import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

import { bigDate, contrast, coverArt, coverStrip, hue, wideDate } from '../hooks/look'
import { abreast, ask, dueNow, filmIn, headFor, leaveLibrary, libraryWords, saidAbove, stay, wall, whereTo } from '../hooks/library'
import type { Listed } from '../types'

const BAND = {
  plugin: 'motiarc-throughline', component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 100, scroll: { offset: 0, bodyRows: 10 }, view: {} },
} as const
const PANEL = {
  plugin: 'motiarc-throughline', component: 'Pane', requestId: 'film',
  props: { title: 'Throughline', isFocused: false, bodyColumns: 34, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const
// The test's own clock is a stand-in; this one runs.
declare function setTimeout(fn: () => void, ms: number): unknown
const JPG = '/9j/4AAQSkZJRgABAQ=='
const NOON = new Date(2027, 0, 2, 12).getTime()

type Told = { id: string; name: string; folder: string; colour: string; day: string | null; isStill: boolean; cover: string; check?: unknown; posts: { name: string; time: string; after: number; done: boolean }[] }
const film = (id: string, name: string, day: string | null, done = 0): Told => ({
  id, name, day, folder: `/work/app/${id}`, colour: '#2F5FEB', isStill: false, cover: `/home/library/${id}/cover.jpg`,
  posts: [{ name: 'IG Reels', time: '22:00', after: 0 }, { name: 'X', time: '22:00', after: 0 }, { name: 'YouTube', time: '08:00', after: 1 }].map((p, i) => ({ ...p, done: i < done })),
})
type On = Parameters<TestBody>[1]
// Stands for the engine, for `tl library` and for the page's server.
function under(on: On, films: Told[], next: string | null) {
  const at = { films, next, error: undefined as string | undefined, reads: 0, now: NOON, opened: [] as string[][], app: [] as { tool: string; url?: unknown }[], filled: [] as string[], sent: [] as string[], draft: '', hasApp: true, isGone: false, servers: [] as string[][], tell: (_: string) => {} }
  const lines: string[] = []
  let wake = () => {}
  at.tell = (line) => {
    lines.push(`${line}\n`)
    wake()
  }
  on('clock.now', () => ({ value: at.now }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('session.info', () => ({ value: { platform: 'macos', transcriptPath: '/t.jsonl' } as never }))
  on('fs.exists', () => ({ value: true }))
  on('fs.stat', () => ({ value: { kind: 'file', size: 1, mtimeMs: Number.MAX_SAFE_INTEGER, isLink: false } }))
  on('fs.read', () => ({ value: JSON.stringify({ file: 'App', dur: 86 }) }))
  on('prompt.fill', (_, e) => {
    expect(e.mode).toBe('append')
    at.filled.push(e.text)
    return { isFilled: true } as never
  })
  on('prompt.read', () => ({ value: { text: at.draft, cursor: at.draft.length } }) as never)
  on('prompt.submit', (_, e) => {
    at.sent.push(e.text)
    return { text: e.text }
  })
  on('process.spawn', async function* (_, e) {
    at.servers.push([...e.argv])
    yield { stream: 'stdout', text: 'http://127.0.0.1:5123/secret/library\n' }
    for (;;) {
      while (lines.length) yield { stream: 'stdout', text: lines.shift() ?? '' }
      await new Promise<void>((resolve) => { wake = resolve })
    }
  })
  on('mcp.call', (_, e) => {
    at.app.push({ tool: e.tool, url: e.args.url })
    return { value: { content: [{ type: 'text', text: '{ "tabId": "tab-7" }' }], isError: !at.hasApp } }
  })
  on('process.run', (_, e) => {
    const file = String(e.argv[1]), out = (stdout: string) => ({ value: { exitCode: 0, stdout, stderr: '' } as never })
    if (file.endsWith('/tools/library.mjs')) {
      at.reads++
      return out(at.isGone ? '' : JSON.stringify({ places: [], next: at.next, films: at.films, ...(at.error ? { error: at.error } : {}) }))
    }
    if (file.endsWith('/tools/thumbs.mjs')) return out(JSON.stringify(e.argv.slice(6).map(() => JPG)))
    if (!file.endsWith('.mjs')) at.opened.push([...e.argv])
    return out('')
  })
  return at
}
const settle = () => new Promise<void>((resolve) => { setTimeout(resolve, 20) })

for (const surface of ['desktop', 'terminal'] as const) {
  test(`on the day a film goes out the row says so, on the ${surface}`, async ($, on) => {
    const at = under(on, [film('oreo', 'Oreo’s new logo', '2027-01-02'), film('tea', 'Tea', '2027-01-04')], 'oreo')
    await $.session.start({ cwd: '/work/app', surface, isInteractive: true })
    await settle()
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Text', text: /^NEXT · TODAY, 22:00$/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /^Oreo’s new logo$/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /^Goes to 3 places$/ })).toBeDefined()
    // Making a film stays one press away.
    expect(await ui.find({ key: 'start' })).toBeDefined()
    await ui.press({ key: 'open-library' })
    if (surface === 'desktop') expect(at.app).toContainEqual({ tool: 'preview_start', url: 'http://127.0.0.1:5123/secret/library#' })
    else expect(at.opened).toEqual([['open', 'http://127.0.0.1:5123/secret/library#']])
    // It is ticked off on the page: out in two places, and the third waits for tomorrow.
    at.films = [film('oreo', 'Oreo’s new logo', '2027-01-02', 2)]
    at.tell('changed')
    await settle()
    expect(await ui.find({ type: 'Text', text: /^THROUGHLINE$/ })).toBeDefined()
    await ui.unmount()
  })

  test(`a film that waits for tomorrow leaves the row alone, and is late the day after, on the ${surface}`, async ($, on) => {
    const at = under(on, [film('oreo', 'Oreo’s new logo', '2027-01-02', 2), film('tea', 'Tea', '2027-01-04')], 'oreo')
    await $.session.start({ cwd: '/work/app', surface, isInteractive: true })
    await settle()
    let ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Text', text: /^THROUGHLINE$/ })).toBeDefined()
    await ui.unmount()
    at.now += 2 * 86_400_000
    ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Text', text: /^NEXT · JAN 3, 08:00$/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /^2 of 3 posted$/ })).toBeDefined()
    await ui.unmount()
  })

  test(`a finished film opens in the library, on the ${surface}`, async ($, on) => {
    const at = under(on, [], null)
    await $.session.start({ cwd: '/work/app', surface, isInteractive: true })
    await $.tool.call({ tool: 'Write', file_path: '/work/app/film/src/film.js', content: '' })
    // rendered in the background: the film is there only after the command has answered
    await $.tool.call({ tool: 'Bash', command: 'node /s/tools/tl.mjs final' })
    at.films = [film('film', 'App', '2027-01-04')]
    at.next = 'film'
    await $.turn.complete({ turnId: 't1', reason: 'answer', answer: '', durationMs: 1, isAborted: false })
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Text', text: /^S11 · DONE$/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /^01:26$/ })).toBeDefined()
    expect(await ui.find({ key: 'open-film' })).toBeUndefined()
    await ui.press({ key: 'open-library' })
    if (surface === 'desktop') expect(at.app.find((x) => x.tool === 'preview_start')?.url).toBe('http://127.0.0.1:5123/secret/library#film')
    else expect(at.opened.at(-1)).toEqual(['open', 'http://127.0.0.1:5123/secret/library#film'])
    await ui.press({ key: 'another' })
    expect(await ui.find({ key: 'start' })).toBeDefined()
    await ui.unmount()
  })
}

test('a film that is not in the library opens as a file', async ($, on) => {
  const at = under(on, [film('tea', 'Tea', null)], null)
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Write', file_path: '/work/app/film/src/film.js', content: '' })
  await $.tool.call({ tool: 'Bash', command: 'node /s/tools/tl.mjs final' })
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: '', durationMs: 1, isAborted: false })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await ui.find({ key: 'open-library' })).toBeUndefined()
  await ui.press({ key: 'open-film' })
  expect(at.opened.at(-1)?.at(-1)).toBe('/work/app/film/delivery/App_1080p60.mp4')
  await ui.unmount()
})

for (const surface of ['desktop', 'terminal', 'vscode', 'mobile'] as const) {
  test(`the panel's library: the next film, and the ones after it, on the ${surface}`, async ($, on) => {
    const at = under(on, [film('oreo', 'Oreo’s new logo', '2027-01-02', 1), film('tea', 'Tea', '2027-01-04'), film('moon', 'Moon', null), film('lego', 'Lego', '2027-01-01', 3)], 'oreo')
    await $.session.start({ cwd: '/work/app', surface, isInteractive: true })
    const ui = await $.ui.mount({ ...PANEL, surface })
    await ui.press({ key: 'tab-library' })
    expect(await ui.find({ type: 'Text', text: surface === 'desktop' ? /^Saturday$/ : /^Saturday, 22:00$/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /^1 of 3 posted$/ })).toBeDefined()
    expect(await ui.find({ key: 'open-tea' })).toBeDefined()
    // One without a day waits at the end; one that is out is no longer here.
    expect(await ui.find({ key: 'open-moon' })).toBeDefined()
    expect(await ui.find({ key: 'open-lego' })).toBeUndefined()
    await ui.press({ key: 'open-tea' })
    if (surface === 'desktop') {
      expect(at.app.find((x) => x.tool === 'preview_start')?.url).toBe('http://127.0.0.1:5123/secret/library#tea')
      // While its page is open, that one turns to the next film; no second one opens.
      at.tell('pages 1')
      await settle()
      await ui.press({ key: 'open-moon' })
      expect(at.app.filter((x) => x.tool === 'preview_start')).toHaveLength(1)
      expect(at.app).toContainEqual({ tool: 'navigate', url: 'http://127.0.0.1:5123/secret/library#moon' })
    }
    expect(at.servers).toHaveLength(1)
    // The settings are one tab further.
    await ui.press({ key: 'tab-film' })
    expect(await ui.find({ key: 'open-tea' })).toBeUndefined()
    await ui.unmount()
  })
}

test('what the page asks for waits in the prompt box', async ($, on) => {
  const at = under(on, [film('oreo', 'Oreo’s new logo', '2027-01-02')], 'oreo')
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  await settle()
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'open-library' })
  at.tell('ask "Make a film for Jan 5."')
  await settle()
  expect(at.filled).toEqual(['Make a film for Jan 5.'])
  expect(at.sent).toHaveLength(0)
  // What is no message is not one.
  at.tell('ask {"text":"no"}')
  at.tell('something else')
  await settle()
  expect(at.filled).toHaveLength(1)
  expect(at.sent).toHaveLength(0)
  await ui.unmount()
})

test('it is sent only where there is no prompt box, and what is written there stays', async () => {
  const asks = async (draft: string, put: { isFilled: boolean; refusal?: string }) => {
    const said: unknown[] = []
    const prompt = {
      read: async () => ({ text: draft, cursor: 0 }), submit: async (e: { text: string }) => { said.push(`sent ${e.text}`) },
      fill: async (e: { text: string; mode?: string }) => {
        if (put.isFilled) said.push(`${e.mode} ${e.text}`)
        return put
      },
    }
    await ask({ prompt } as never, 'A film')
    return said
  }
  expect(await asks('', { isFilled: true })).toEqual(['append A film'])
  expect(await asks('Half a thought', { isFilled: true })).toEqual(['append \nA film'])
  expect(await asks('', { isFilled: false, refusal: 'no_composer' })).toEqual(['sent A film'])
  // under a question in the chat, with no answer, or for a reason not told, nothing is sent
  for (const refusal of ['dialog', 'unanswered', undefined]) expect(await asks('', { isFilled: false, refusal })).toEqual([])
})

test('an empty library, one that cannot be read, and none at all', async ($, on) => {
  const at = under(on, [], null)
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'tab-library' })
  expect(await ui.find({ type: 'Text', text: /^No films yet$/ })).toBeDefined()
  at.error = 'library.json cannot be read'
  await ui.press({ key: 'tab-library' })
  expect(await ui.find({ type: 'Text', text: /^library\.json cannot be read$/ })).toBeDefined()
  at.isGone = true
  await ui.press({ key: 'tab-library' })
  expect(await ui.find({ type: 'Text', text: /node did not answer/ })).toBeDefined()
  await ui.unmount()
})

test('the library speaks Traditional Chinese', { options: { language: 'zh-Hant' } }, async ($, on) => {
  const at = under(on, [film('oreo', 'Oreo 的新標誌', '2027-01-02')], 'oreo')
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  await settle()
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^接下來 · 今天 22:00$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^要發到 3 個地方$/ })).toBeDefined()
  expect((await ui.find({ key: 'open-library' }))?.text).toContain('打開作品庫')
  await ui.press({ key: 'open-library' })
  expect(at.servers[0]).toContain('zh-Hant')
  await ui.unmount()
})

test('which film is due, and whose folder it is', () => {
  const f = (goes?: { day: string; time: string }): Listed => ({ id: 'a', name: 'A', folder: 'C:\\work\\a', colour: '#000000', isStill: false, cover: '', goes, places: 2, left: 2 })
  const lib = (x: Listed) => ({ next: 'a', films: [x] })
  expect(dueNow(lib(f({ day: '2027-01-02', time: '22:00' })), NOON)?.id).toBe('a')
  expect(dueNow(lib(f({ day: '2027-01-03', time: '00:10' })), NOON)).toBeUndefined()
  expect(dueNow(lib(f()), NOON)).toBeUndefined()
  expect(dueNow(null, NOON)).toBeUndefined()
  expect(filmIn(lib(f()), 'C:/work/a')?.id).toBe('a')
  expect(filmIn(lib(f()), undefined)).toBeUndefined()
  // without a place to go to there is a day, and no time
  expect(saidAbove(libraryWords('en'), { ...f({ day: '2027-01-02', time: '' }), places: 0 }, NOON)).toEqual({ head: 'NEXT · TODAY', line: 'A', small: '' })
})

test('its drawings hold no foreign markup', () => {
  expect(bigDate('<b>', '#FFF')).not.toContain('<b>')
  expect(coverArt(undefined, { colour: 'red"/><script>', isStill: false }, 27, 48, 3)).not.toContain('script')
  expect(wideDate('<b>', '#FFF')).not.toContain('<b>')
  expect(coverArt('A'.repeat(140_000), { colour: '#2F5FEB', isStill: false }, 270, 480, 16).length).toBeLessThan(1000)
  expect(coverStrip(JPG, { colour: '#2F5FEB', isStill: true })).toContain('height="60"')
})

test('the panel’s three pages stay in one line: where they need the room, the word at the top goes', async ($, on) => {
  under(on, [film('oreo', 'Oreo’s new logo', '2027-01-02')], 'oreo')
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  for (const [bodyColumns, hasName] of [[34, false], [50, true]] as const) {
    const ui = await $.ui.mount({ ...PANEL, props: { ...PANEL.props, bodyColumns }, surface: 'desktop' })
    expect(await ui.find({ key: 'tab-library' })).toBeDefined()
    expect((await ui.find({ type: 'Text', text: /^THROUGHLINE$/ })) !== undefined).toBe(hasName)
    await ui.unmount()
  }
})

test('the upper part of the panel’s library lies on the colour of the film that goes out next', async ($, on) => {
  const at = under(on, [{ ...film('oreo', 'Oreo’s new logo', '2027-01-02'), colour: '#FAC03B' }, film('tea', 'Tea', '2027-01-04')], 'oreo')
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  const ground = async (colour: string) => (await ui.findAll({ type: 'Box' })).some((x) => x.props.backgroundColor === colour && x.props.padding === 'md')
  expect(await ground('#FAC03B')).toBe(false)
  await ui.press({ key: 'tab-library' })
  expect(await ground('#FAC03B')).toBe(true)
  expect((await ui.find({ type: 'Text', text: /^Saturday$/ }))?.props.color).toBe('#111111')
  expect((await ui.find({ type: 'Text', text: /^Jan 4, 22:00$/ }))?.props.color).toBe('#F3F2EE')
  // The next one is up: its colour, and white words on it.
  at.films = [film('tea', 'Tea', '2027-01-04')]
  at.next = 'tea'
  await ui.press({ key: 'tab-library' })
  expect(await ground('#2F5FEB')).toBe(true)
  expect((await ui.find({ type: 'Text', text: /^Monday$/ }))?.props.color).toBe('#FFFFFF')
  // The other pages stay as they are.
  await ui.press({ key: 'tab-film' })
  expect(await ground('#2F5FEB')).toBe(false)
  await ui.unmount()
})

test('the panel’s library is a wall of covers, as wide as the panel allows', async ($, on) => {
  const many = Array.from({ length: 16 }, (_, i) => film(`f${i}`, `Film ${i}`, `2027-01-${String(i + 2).padStart(2, '0')}`))
  const at = under(on, many, 'f0')
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  for (const [bodyColumns, width] of [[34, '48%'], [57, '31%'], [80, '23%']] as const) {
    const ui = await $.ui.mount({ ...PANEL, props: { ...PANEL.props, bodyColumns }, surface: 'desktop' })
    await ui.press({ key: 'tab-library' })
    expect((await ui.findAll({ type: 'Box' })).filter((x) => x.props.width === width)).toHaveLength(12)
    await ui.press({ key: 'tab-film' })
    await ui.unmount()
  }
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'tab-library' })
  expect(await ui.find({ type: 'Text', text: /^Coming up$/ })).toBeDefined()
  // where it goes, and when
  expect(await ui.find({ type: 'Text', text: /^Jan 2, 22:00$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^IG Reels, X$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^YouTube$/ })).toBeDefined()
  // fifteen wait, twelve are shown; the others are on the page
  expect((await ui.find({ key: 'open-more' }))?.text).toContain('3 more')
  await ui.press({ key: 'open-more' })
  expect(at.app).toContainEqual({ tool: 'preview_start', url: 'http://127.0.0.1:5123/secret/library#' })
  await ui.unmount()
})

test('a panel left where the wall changes does not turn over and back', () => {
  let across = 0
  const seen = (rooms: number[]) => rooms.map((room) => (across = abreast(room, across)))
  expect(seen([34, 45, 46, 48, 49, 48, 45, 44, 43])).toEqual([2, 2, 2, 2, 3, 3, 3, 3, 2])
  expect(seen([60, 70, 72, 73, 70, 67, 66])).toEqual([3, 3, 3, 4, 4, 4, 3])
  expect([45, 46, 69, 70].map((room) => abreast(room))).toEqual([2, 3, 3, 4])
})

test('the film that was at the top of the panel stays there when the wall changes', () => {
  // The numbers were measured in the app: a page of 12 covers, two in a row at 400 pixels, three at 470.
  expect(stay({ across: 2, room: 43, offset: 40 }, { across: 3, room: 51 })).toBeGreaterThan(20)
  expect(stay({ across: 2, room: 43, offset: 40 }, { across: 3, room: 51 })).toBeLessThan(26)
  // back and forth the panel stays in its place and does not climb
  for (const offset of [22, 34, 40]) {
    let at = offset
    for (let i = 0; i < 6; i++) {
      at = stay({ across: 3, room: 48, offset: at }, { across: 2, room: 43 }) ?? 0
      at = stay({ across: 2, room: 43, offset: at }, { across: 3, room: 48 }) ?? 0
    }
    expect(Math.abs(at - offset)).toBeLessThan(2)
  }
  // the wall has not come up yet, or nothing changed: nothing moves
  expect(stay({ across: 2, room: 43, offset: 3 }, { across: 3, room: 51 })).toBeUndefined()
  expect(stay({ across: 2, room: 43, offset: 40 }, { across: 2, room: 44 })).toBeUndefined()
})

test('the panel’s own move ends, and the person’s scrolling goes first', () => {
  const move = (offset: number, by: number, contentRows: number, kind: 'person' | 'plugin' = 'plugin') =>
    whereTo({ offset, by, bodyRows: 35, contentRows, origin: kind === 'person' ? { kind } : { kind, name: 'motiarc-throughline' } })
  expect(move(7, 1, 100, 'person')).toBe(7)
  headFor(22)
  expect(move(0, -40, 100)).toBe(22)
  // the browser pushes the page, twice at most: that is nobody's scrolling
  expect(move(34, -6, 69, 'person')).toBe(34)
  expect(move(40, 6, 126, 'person')).toBe(40)
  expect(move(0, -40, 126)).toBe(22)
  expect(move(23, 1, 126, 'person')).toBe(23)
  // a move that was still under way then leaves the panel where the person put it, not at the top
  expect(move(0, -23, 126)).toBe(23)
  // a longer page that is not known yet: a row away from the end, and there once it is
  headFor(63)
  expect(move(0, -34, 69)).toBe(33)
  expect(move(0, -33, 126)).toBe(63)
  // a row that never comes: at the end, and quiet from then on
  headFor(500)
  let at = 34
  for (let i = 0; i < 12; i++) at = move(0, -at, 69)
  expect(at).toBe(34)
  leaveLibrary()
})

test('a panel that is resized keeps its wall until it is clearly wider or narrower', async ($, on) => {
  under(on, Array.from({ length: 16 }, (_, i) => film(`f${i}`, `Film ${i}`, `2027-01-${String(i + 2).padStart(2, '0')}`)), 'f0')
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  const props = (bodyColumns: number) => ({ ...PANEL.props, bodyColumns, scroll: { offset: 40, bodyRows: 35 } })
  const ui = await $.ui.mount({ ...PANEL, props: props(43), surface: 'desktop' })
  await ui.press({ key: 'tab-library' })
  for (const [bodyColumns, width] of [[43, '48%'], [47, '48%'], [51, '31%'], [45, '31%'], [43, '48%'], [47, '48%']] as const) {
    await ui.redraw(props(bodyColumns))
    expect((await ui.findAll({ type: 'Box' })).filter((x) => x.props.width === width)).toHaveLength(12)
  }
  // another page and back: the wall is as it was
  await ui.press({ key: 'tab-film' })
  await ui.press({ key: 'tab-library' })
  expect((await ui.findAll({ type: 'Box' })).filter((x) => x.props.width === '48%')).toHaveLength(12)
  await ui.press({ key: 'tab-film' })
  await ui.unmount()
})

test('a free day in the panel asks for a film', async ($, on) => {
  const at = under(on, [film('oreo', 'Oreo’s new logo', '2027-01-02'), { ...film('tea', 'Tea', '2027-01-04'), check: { text: 'Is it out?' } }], 'oreo')
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'tab-library' })
  expect(await ui.find({ type: 'Text', text: /^Free$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^●$/ })).toBeDefined()
  await ui.press({ key: 'free-2027-01-03' })
  expect(at.filled).toEqual(['Make a film for Jan 3.'])
  // what is already written stays, and this goes below it
  at.draft = 'Half a thought'
  await ui.press({ key: 'free-2027-01-03' })
  expect(at.filled[1]).toBe('\nMake a film for Jan 3.')
  await ui.unmount()
})

test('which films and free days stand on the wall', () => {
  const f = (id: string, day?: string, left = 1): Listed => ({ id, name: id, folder: '', colour: '#000000', isStill: false, cover: '', places: 1, left, ...(day ? { day, goes: { day, time: '22:00' } } : {}) })
  const on = (films: Listed[], today = '2027-01-02') => {
    const { places, isRoom } = wall({ next: 'a', films }, films[0] as Listed, today, 4)
    return `${isRoom ? 'room ' : ''}${places.map((p) => ('film' in p ? p.film.id : `${p.day.slice(5)}x${p.days}`)).join(' ')}`
  }
  expect(on([f('a', '2027-01-02'), f('b', '2027-01-04'), f('c', '2027-01-04'), f('d')])).toBe('01-03x1 b c d')
  // one that is late stands first; one that is out is not here, and its day is not free
  expect(on([f('a', '2026-12-30'), f('b', '2026-12-31'), f('c', '2027-01-02', 0), f('d', '2027-01-03')])).toBe('b d')
  // four free days are four places, more of them are one
  expect(on([f('a', '2027-01-02'), f('b', '2027-01-07')])).toBe('01-03x1 01-04x1 01-05x1 01-06x1 b')
  expect(on([f('a', '2027-01-02'), f('b', '2027-03-01')])).toBe('01-03x57 b')
  // nothing waits: room for the next ones, after the film that is there
  expect(on([f('a', '2027-01-05')])).toBe('room 01-06x1 01-07x1 01-08x1 01-09x1')
  expect(on([f('a')])).toBe('room 01-03x1 01-04x1 01-05x1 01-06x1')
})

test('words on a film’s colour can be read, whatever the colour', () => {
  for (let i = 0; i < 4096; i += 7) {
    const c = hue(`#${[...i.toString(16).padStart(3, '0')].map((x) => x + x).join('')}`)
    expect(contrast(c.quiet, c.ground)).toBeGreaterThan(4.3)
    expect(contrast(c.ink, c.ground)).toBeGreaterThan(4.3)
  }
  expect(hue('red"/><script>').ground).toBe('#222222')
})
