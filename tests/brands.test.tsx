import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

import type { Brand, Shelf } from '../types'
import { contrast, folder, openFolder, palette } from '../hooks/look'

const PANEL = {
  plugin: 'motiarc-throughline',
  component: 'Pane',
  requestId: 'film',
  props: { title: 'Throughline', isFocused: false, bodyColumns: 34, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

const brand = (id: string, more: Partial<Brand> = {}): Brand => ({
  id, name: id, folder: `/home/brands/${id}`, rev: '1', waits: [], kind: '', say: '', what: '', who: '', apart: '', line: '', tone: '', narrator: '',
  flow: [], logos: [], colours: [], type: [], facts: [], materials: [], films: [], rules: [], ...more,
})
const TEA = brand('tea', {
  name: 'Tea', say: 'tee', waits: ['colours.2', 'facts.2'],
  logos: [{ file: 'logo/mark.svg', use: 'icon' }],
  colours: [{ hex: '#FFFFFF', name: 'Background', share: 60 }, { hex: '#225533', name: 'Main', share: 40, check: true }],
  facts: [{ text: 'Free delivery', until: '2020-01-31', over: true }, { text: '900 users', check: true }],
  materials: [{ file: 'materials/shop.jpg', what: 'Shop' }],
  films: [{ name: 'One', folder: '/work/one', length: 61 }],
})
const START: Shelf = {
  here: { dir: '/work/shop', name: 'shop', brand: 'tea', there: true },
  brands: [TEA, brand('milk', { name: 'Milk' }), brand('old', { name: 'Old', hidden: true })],
  projects: [{ dir: '/work/my dairy', name: 'my dairy', brand: 'milk', there: true }],
}

type Sent = { _: string[]; brand?: string; rev?: string; step?: string; for?: string }
type On = Parameters<TestBody>[1]
// Stands for the engine and for `tl brand`: it writes down what the panel asks and answers as the tool does. `change` is what
// a request does to the shelf; every change gives the brand a new rev.
function under(on: On, change: (s: Shelf, r: Sent) => string | void = () => undefined) {
  const at = { shelf: JSON.parse(JSON.stringify(START)) as Shelf, sent: [] as Sent[], opened: [] as string[][], isStale: false, pictures: 0, hasPictures: true }
  let steps = 0
  on('clock.now', () => ({ value: 1000 }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
  on('session.info', () => ({ value: { platform: 'macos', transcriptPath: '/t.jsonl' } as never }))
  on('fs.exists', () => ({ value: true }))
  on('fs.stat', () => ({ value: { kind: 'file', size: 1, mtimeMs: 5, isLink: false } }))
  on('fs.read', () => ({ value: JSON.stringify({ file: 'One' }) }))
  on('process.run', (_, e) => {
    const answer = (stdout: string) => ({ value: { exitCode: 0, stdout, stderr: '' } as never })
    if (String(e.argv[1]).endsWith('/tools/thumbs.mjs')) {
      at.pictures += 1
      return answer(at.hasPictures ? JSON.stringify(e.argv.slice(6).map(() => PNG)) : '')
    }
    if (!String(e.argv[1]).endsWith('/tools/brand.mjs')) {
      at.opened.push([...e.argv])
      return answer('')
    }
    const r = JSON.parse(String(e.init?.stdin)) as Sent
    if (r._[0] === 'list') return answer(JSON.stringify(at.shelf))
    at.sent.push(r)
    const b = at.shelf.brands.find((x) => x.id === r.brand)
    if (at.isStale || (r.rev && r.rev !== b?.rev)) return answer(JSON.stringify({ ...at.shelf, error: 'changed', stale: true }))
    const error = change(at.shelf, r)
    if (error) return answer(JSON.stringify({ ...at.shelf, error }))
    if (b) b.rev = String(Number(b.rev) + 1)
    steps += 1
    return answer(JSON.stringify({ ...at.shelf, step: `s${steps}` }))
  })
  return at
}

for (const surface of ['desktop', 'terminal', 'vscode', 'mobile'] as const) {
  test(`a brand is found, opened and confirmed, on the ${surface}`, async ($, on) => {
    const at = under(on, (s, r) => {
      if (r._[0] !== 'confirm') return
      const tea = s.brands[0]!
      tea.waits = tea.waits.filter((p) => p !== r._[1])
      delete tea.facts[1]!.check
    })
    await $.session.start({ cwd: '/work/shop', surface, isInteractive: true })
    const ui = await $.ui.mount({ ...PANEL, surface })
    await ui.press({ key: 'tab-brands' })
    // One folder per brand; a hidden one is not among them.
    expect(await ui.find({ key: 'open-tea' })).toBeDefined()
    expect(await ui.find({ key: 'open-milk' })).toBeDefined()
    expect(await ui.find({ key: 'open-old' })).toBeUndefined()
    await ui.press({ key: 'open-tea' })
    expect((await ui.find({ key: 'check' }))?.text).toBe('2 to check')
    // It leads to what waits, wherever that is.
    expect(await ui.find({ key: 'ok-facts.2' })).toBeUndefined()
    await ui.press({ key: 'check' })
    await ui.press({ key: 'ok-facts.2' })
    expect(at.sent).toEqual([{ _: ['confirm', 'facts.2'], brand: 'tea', rev: '1', json: true } as Sent])
    expect((await ui.find({ key: 'check' }))?.text).toBe('1 to check')
    expect(await ui.find({ key: 'ok-facts.2' })).toBeUndefined()
    // Closed again, the first page is untouched.
    await ui.press({ key: 'shut' })
    expect(await ui.find({ key: 'open-milk' })).toBeDefined()
    await ui.press({ key: 'tab-film' })
    expect(await ui.find({ key: 'open-tea' })).toBeUndefined()
    await ui.unmount()
  })
}

test('every part of a brand can be read and written', async ($, on) => {
  const at = under(on)
  await $.session.start({ cwd: '/work/shop', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'tab-brands' })
  await ui.press({ key: 'open-tea' })
  for (const s of ['logo', 'prod', 'voice', 'facts', 'mats', 'films']) await ui.press({ key: `section-${s}` })
  const type = async (place: string, text: string) => {
    await ui.press({ key: `say-${place}` })
    await ui.input({ key: `in-${place}`, text })
    return at.sent.at(-1)?._
  }
  // What is typed stays a value, whatever it looks like.
  expect(await type('say', '--loud -x')).toEqual(['set', 'say', '--loud -x'])
  expect(await type('say', ' ')).toEqual(['drop', 'say'])
  expect(await type('flow', 'Open > Pour >  > Drink')).toEqual(['set', 'flow', 'Open', 'Pour', 'Drink'])
  expect(await type('facts.1.until', '2027-01-31')).toEqual(['set', 'facts.1.until', '2027-01-31'])
  await ui.input({ key: 'in-fact', text: 'Since 1990' })
  expect(at.sent.at(-1)?._).toEqual(['add', 'facts', 'Since 1990'])
  await ui.press({ key: 'material-0' })
  await ui.press({ key: 'off-materials.1' })
  expect(at.sent.at(-1)?._).toEqual(['drop', 'materials.1'])
  // The way back stands where the thing was, not at the top of a long page, and only once.
  const said = (await ui.findAll({ type: 'Text' })).map((x) => x.text)
  expect(said.indexOf('Taken out: Shop') > said.indexOf('Materials')).toBe(true)
  expect(said.indexOf('Taken out: Shop') < said.indexOf('Films')).toBe(true)
  expect(await ui.findAll({ key: 'undo' })).toHaveLength(1)
  // A slip is told and nothing is sent; the field stays.
  const before = at.sent.length
  await ui.press({ key: 'say-colours.1.hex' })
  await ui.input({ key: 'in-colours.1.hex', text: 'bluish' })
  expect(at.sent).toHaveLength(before)
  expect(await ui.find({ type: 'Text', text: /"bluish" is not a colour/ })).toBeDefined()
  expect(await ui.find({ key: 'in-colours.1.hex' })).toBeDefined()
  await ui.press({ key: 'film-0' })
  expect(at.opened.at(-1)).toEqual(['open', '/work/one/delivery/One_1080p60.mp4'])
  await ui.unmount()
})

test('two quick presses count twice, and never on another colour', async ($, on) => {
  const at = under(on, (s, r) => {
    const colours = s.brands[0]!.colours
    if (r._[0] === 'set') colours[0]!.share = Number(r._[2])
    if (r._[0] === 'drop') colours.shift()
  })
  await $.session.start({ cwd: '/work/shop', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'tab-brands' })
  await ui.press({ key: 'open-tea' })
  await Promise.all([ui.press({ key: 'more' }), ui.press({ key: 'more' })])
  expect(at.sent.map((r) => r._[2])).toEqual(['65', '70'])
  expect(at.shelf.brands[0]!.colours[0]!.share).toBe(70)
  // Taken out, then pressed once more before it was drawn: the next colour is left alone.
  await Promise.all([ui.press({ key: 'off-colours.1' }), ui.press({ key: 'more' }), ui.press({ key: 'off-colours.1' })])
  expect(at.shelf.brands[0]!.colours).toHaveLength(1)
  expect(at.shelf.brands[0]!.colours[0]!.share).toBe(40)
  await ui.unmount()
})

test('a brand changed elsewhere is shown as it is now, not written over', async ($, on) => {
  const at = under(on)
  await $.session.start({ cwd: '/work/shop', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'tab-brands' })
  await ui.press({ key: 'open-tea' })
  await ui.press({ key: 'section-logo' })
  at.isStale = true
  at.shelf.brands[0]!.what = 'Sells leaves'
  await ui.press({ key: 'say-say' })
  await ui.input({ key: 'in-say', text: 'TEE-ah' })
  expect(await ui.find({ type: 'Text', text: /just been changed elsewhere/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'Sells leaves' })).toBeDefined()
  // What was typed is still in its field.
  expect(await ui.find({ key: 'in-say' })).toBeDefined()
  await ui.unmount()

  // Claude changes it in the terminal: the open page follows.
  at.isStale = false
  at.shelf.brands[0]!.what = 'Sells tea'
  await $.tool.call({ tool: 'Bash', command: 'node /s/tools/tl.mjs brand set what "Sells tea"' })
  const later = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  expect(await later.find({ type: 'Text', text: 'Sells tea' })).toBeDefined()
  await later.unmount()
})

test('a folder opens once, and keeps to itself what was typed in it', async ($, on) => {
  const at = under(on, (s, r) => {
    if (r._[0] === 'confirm') s.brands[0]!.colours[1]!.hex = '#883322'
  })
  on('ui.panes', () => ({ value: [] }))
  on('ui.open', () => ({ value: { isPlaced: true } as never }))
  await $.session.start({ cwd: '/work/shop', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  const drawing = async () => String((await ui.findAll({ type: 'Svg' })).find((x) => x.props.alt === 'Tea')?.props.source)
  await ui.press({ key: 'tab-brands' })
  await ui.press({ key: 'open-tea' })
  expect(await drawing()).toContain('@keyframes')
  // Its colour changes: it is drawn anew, and stays open.
  await ui.press({ key: 'check' })
  await ui.press({ key: 'ok-colours.2' })
  expect(at.sent).toHaveLength(1)
  expect(await drawing()).toContain('#883322')
  expect(await drawing()).not.toContain('@keyframes')
  at.shelf.brands[0]!.colours[1]!.hex = '#225533'
  await $.tool.call({ tool: 'Bash', command: 'node /s/tools/tl.mjs brand undo' })
  expect(await drawing()).toContain('#225533')
  expect(await drawing()).not.toContain('@keyframes')
  await ui.input({ key: 'in-fact', text: 'Half said', kind: 'change' })
  await ui.press({ key: 'shut' })
  await ui.press({ key: 'open-milk' })
  expect((await ui.find({ key: 'in-fact' }))?.props.value ?? '').toBe('')
  // The button in the row is for the steps of the film, whatever was read last.
  const row = await $.ui.mount({ plugin: 'motiarc-throughline', component: 'AbovePrompt', props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 10 }, view: {} }, surface: 'desktop' })
  await row.press({ key: 'panel' })
  expect(await ui.find({ key: 'say-name' })).toBeUndefined()
  await row.unmount()
  await ui.unmount()
})

test('typed words stay with their line, and an added fact leaves an empty field', async ($, on) => {
  const at = under(on, (s, r) => {
    if (r._[0] === 'add') s.brands[0]!.facts.push({ text: r._[2]! })
  })
  await $.session.start({ cwd: '/work/shop', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'tab-brands' })
  await ui.press({ key: 'open-tea' })
  await ui.press({ key: 'section-facts' })
  await ui.input({ key: 'in-fact', text: 'Since 1990' })
  expect(await ui.find({ key: 'in-fact' })).toBeUndefined()
  expect((await ui.find({ key: 'in-fact-1' }))?.props.value).toBe('')
  // Claude takes out the line that is being written: the next one, which now has its number, is left alone.
  await ui.press({ key: 'say-facts.1' })
  await ui.input({ key: 'in-facts.1', text: 'Free delivery today', kind: 'change' })
  at.shelf.brands[0]!.facts.splice(0, 1)
  at.shelf.brands[0]!.rev = '9'
  await $.tool.call({ tool: 'Bash', command: 'node /s/tools/tl.mjs brand drop facts.1' })
  expect(await ui.find({ key: 'in-facts.1' })).toBeUndefined()
  expect((await ui.find({ key: 'note' }))).toBeDefined()
  // A change elsewhere in the brand does not take the words away.
  await ui.press({ key: 'say-facts.1' })
  await ui.input({ key: 'in-facts.1', text: '1000 users', kind: 'change' })
  at.shelf.brands[0]!.say = 'tea'
  at.shelf.brands[0]!.rev = '10'
  await $.tool.call({ tool: 'Bash', command: 'node /s/tools/tl.mjs brand set say tea' })
  expect((await ui.find({ key: 'in-facts.1' }))?.props.value).toBe('1000 users')
  await ui.unmount()
})

test('what came of a press is told, and a missing picture gets another chance', async ($, on) => {
  const at = under(on)
  at.hasPictures = false
  await $.session.start({ cwd: '/work/shop', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'tab-brands' })
  const before = at.pictures
  await ui.press({ key: 'tab-brands' })
  expect(at.pictures).toBeGreaterThan(before)
  // The folder around it has a brand: without one of its own, the project still uses that.
  await ui.press({ key: 'project-/work/shop' })
  await ui.press({ key: 'no-brand' })
  expect(at.sent.at(-1)).toMatchObject({ _: ['use', '-'], for: '/work/shop' })
  expect((await ui.findAll({ type: 'Text' })).map((x) => x.text)).toContain('shop still uses Tea, like the folder it is in')
  await ui.unmount()
})

test('a colour is known by whole words', () => {
  const of = (...c: [string, string, number][]) => palette(c.map(([name, hex, share]) => ({ name, hex, share })))
  expect(of(['White', '#FFFFFF', 50], ['Pink', '#FF8FB3', 40], ['Black', '#111111', 10])?.ink).toBe('#111111')
  expect(of(['Foreground', '#111111', 60], ['Background', '#FFFFFF', 40])).toMatchObject({ ground: '#FFFFFF', ink: '#111111' })
})

test('merging, hiding and changing a project can be taken back', async ($, on) => {
  const at = under(on, (s, r) => {
    if (r._[0] === 'hide') s.brands[1]!.hidden = true
    if (r._[0] === 'undo') s.brands[1]!.hidden = false
    if (r._[0] === 'unhide') s.brands[2]!.hidden = false
    if (r._[0] === 'merge') Object.assign(s.brands[0]!, { hidden: true, into: 'Milk' })
  })
  await $.session.start({ cwd: '/work/shop', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'tab-brands' })
  await ui.press({ key: 'project-/work/my dairy' })
  await ui.press({ key: 'use-tea' })
  expect(at.sent.at(-1)).toEqual({ _: ['use', 'tea'], for: '/work/my dairy', json: true } as Sent)
  await ui.press({ key: 'open-milk' })
  await ui.press({ key: 'hide' })
  expect(await ui.find({ key: 'open-milk' })).toBeUndefined()
  await ui.press({ key: 'undo' })
  // It names the step it takes back, and no brand: something else may have happened since.
  expect(at.sent.at(-1)).toEqual({ _: ['undo'], step: 's2', json: true } as Sent)
  expect(await ui.find({ key: 'open-milk' })).toBeDefined()
  await ui.press({ key: 'hidden' })
  await ui.press({ key: 'back-old' })
  expect(await ui.find({ key: 'open-old' })).toBeDefined()
  // Merging asks first where to.
  await ui.press({ key: 'open-tea' })
  await ui.press({ key: 'merge' })
  expect(at.sent.at(-1)?._[0]).toBe('unhide')
  await ui.press({ key: 'into-milk' })
  expect(at.sent.at(-1)?._).toEqual(['merge', 'tea', 'milk'])
  expect(await ui.find({ key: 'open-tea' })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: 'Tea is now part of Milk' })).toBeDefined()
  await ui.unmount()
})

test('a new brand opens at once, a refused name stays in its field', async ($, on) => {
  const at = under(on, (s, r) => {
    if (r._[1] === 'Tea') return 'There is a brand called "Tea" already.'
    s.brands.push(brand('cocoa', { name: r._[1] ?? '' }))
  })
  await $.session.start({ cwd: '/work/shop', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'tab-brands' })
  await ui.press({ key: 'new' })
  await ui.input({ key: 'in-new', text: 'Tea' })
  expect(await ui.find({ type: 'Text', text: /called "Tea" already/ })).toBeDefined()
  expect(await ui.find({ key: 'in-new' })).toBeDefined()
  await ui.input({ key: 'in-new', text: 'Cocoa' })
  expect(at.sent.at(-1)?._).toEqual(['new', 'Cocoa'])
  expect((await ui.find({ key: 'say-name' }))?.props.label).toBe('Cocoa')
  await ui.unmount()
})

test('the page speaks Traditional Chinese, and says so when nothing can be read', { options: { language: 'zh-Hant' } }, async ($, on) => {
  on('clock.now', () => ({ value: 1000 }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('process.run', () => ({ value: { exitCode: 127, stdout: '', stderr: 'node: not found' } as never }))
  await $.session.start({ cwd: '/work/shop', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  expect((await ui.find({ key: 'tab-brands' }))?.props.label).toBe('設定')
  await ui.press({ key: 'tab-brands' })
  expect(await ui.find({ type: 'Text', text: /要裝 Node\.js/ })).toBeDefined()
  await ui.unmount()
})

test('a folder is drawn in any brand', () => {
  // Its colours are known by their names, in either language, or by how much of the picture they fill.
  expect(palette([{ hex: '#112233', name: '主色', share: 90 }, { hex: '#FFFFFF', name: '背景', share: 10 }])).toMatchObject({ ground: '#FFFFFF', main: '#112233' })
  expect(palette([{ hex: '#000000', share: 20 }, { hex: '#FFFFFF', share: 70 }])).toMatchObject({ ground: '#FFFFFF', ink: '#000000' })
  expect(palette([])).toBeUndefined()
  expect(Math.round(contrast('#000000', '#FFFFFF'))).toBe(21)
  // A name is text and never markup, and the drawing stays one that a surface takes.
  for (const colours of [undefined, palette([{ hex: '#0C0C0E' }]), palette([{ hex: '#FFF6E5' }])]) {
    const cover = { name: '<b>&"\'', line: '說說你的生意，剩下的交給我們做，一個字也不少 <x>', colours, papers: ['A'.repeat(39_000), undefined], logo: '/9j/' }
    for (const drawn of [folder(cover, 'rest'), folder(cover, 'lift'), folder({ ...cover, logo: undefined }, 'shut'), openFolder({ ...cover, logo: undefined })]) {
      expect(drawn.length < 131_072).toBe(true)
      expect(/<b>|<x>|undefined|NaN/.test(drawn)).toBe(false)
    }
  }
})
