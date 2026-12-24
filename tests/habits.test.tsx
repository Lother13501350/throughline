import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

import type { Brand, Habits, Shelf } from '../types'
import { rule, tallness } from '../hooks/look'

const PANEL = {
  plugin: 'motiarc-throughline',
  component: 'Pane',
  requestId: 'film',
  props: { title: 'Throughline', isFocused: false, bodyColumns: 34, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const
const TEA: Brand = {
  id: 'tea', name: 'Tea', folder: '/home/brands/tea', rev: '1', waits: ['rules.2'], kind: '', say: '', what: '', who: '', apart: '', line: '', tone: '', narrator: '',
  flow: [], logos: [], colours: [], type: [], facts: [], materials: [], films: [], rules: [{ text: 'Never a teapot' }, { text: 'Steam is drawn', check: true }],
}
const SHELF: Shelf = { here: { dir: '/work/shop', name: 'shop', brand: 'tea', there: true }, brands: [TEA], projects: [] }

type Sent = { _: string[]; was?: string; at?: number; brand?: string; rev?: string; step?: string }
type On = Parameters<TestBody>[1]
// Stands for the engine, for `tl habits` and for `tl brand`, which change what they hold as the real ones do.
function under(on: On) {
  const at = { now: { habits: ['No serif', 'End on the address'], picture: '16:9', voice: '', off: [] } as Habits, shelf: JSON.parse(JSON.stringify(SHELF)) as Shelf, sent: [] as Sent[], reads: 0, isGone: false, error: '', options: [] as unknown[], isLocked: false }
  on('clock.now', () => ({ value: 1000 }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
  on('session.info', () => ({ value: { platform: 'macos', transcriptPath: '/t.jsonl' } as never }))
  on('fs.exists', () => ({ value: false }))
  on('config.list', () => ({ value: [{ key: 'other.language', provider: { plugin: 'other' } }, { key: 'motiarc-throughline.language', provider: { plugin: 'motiarc-throughline' } }] as never }))
  on('config.set', (_, e) => {
    at.options.push([e.key, e.value])
    return at.isLocked ? { deny: 'set by the organisation' } : ({ value: e.value } as never)
  })
  on('process.run', (_, e) => {
    const answer = (x: unknown) => ({ value: { exitCode: 0, stdout: JSON.stringify(x), stderr: '' } as never })
    const file = String(e.argv[1])
    if (at.isGone || !/(brand|habits)\.mjs$/.test(file)) return { value: { exitCode: 127, stdout: '', stderr: '' } as never }
    const r = JSON.parse(String(e.init?.stdin)) as Sent, [what, a = '', b = ''] = r._
    if (file.endsWith('brand.mjs')) {
      const tea = at.shelf.brands[0]!, n = Number(a.split('.')[1]) - 1
      if (what === 'list' || what === 'find') return answer(at.shelf)
      at.sent.push(r)
      if (r.rev && r.rev !== tea.rev) return answer({ ...at.shelf, error: 'changed', stale: true })
      if (what === 'add') tea.rules.push({ text: b })
      if (what === 'set') tea.rules[n] = { text: b }
      if (what === 'drop') tea.rules.splice(n, 1)
      if (what === 'confirm') delete tea.rules[n]!.check
      if (what === 'undo') tea.rules = JSON.parse(JSON.stringify(TEA.rules)) as Brand['rules']
      tea.rev = String(Number(tea.rev) + 1)
      return answer({ ...at.shelf, step: 's1' })
    }
    if (what === 'show') {
      at.reads += 1
      return answer(at.now)
    }
    at.sent.push(r)
    if (at.error) return answer({ ...at.now, error: at.error })
    const L = at.now.habits, n = Number(a) - 1
    if (r.was !== undefined && L[n] !== r.was) return answer({ ...at.now, error: 'changed', stale: true })
    let took: { n: number; text: string } | undefined
    if (what === 'add') L.splice((r.at ?? 1) - 1, 0, a)
    if (what === 'set') L[n] = b
    if (what === 'drop') took = { n: n + 1, text: L.splice(n, 1)[0]! }
    if (what === 'picture') at.now.picture = a
    if (what === 'voice') at.now.voice = a === 'any' ? '' : a
    if (what === 'off') at.now.off.push(a)
    if (what === 'on') at.now.off = at.now.off.filter((k) => k !== a)
    return answer({ ...at.now, took })
  })
  return at
}
type T = Parameters<TestBody>[0]
type Surface = 'desktop' | 'terminal' | 'vscode' | 'mobile'
const open = async ($: T, surface: Surface = 'desktop') => {
  await $.session.start({ cwd: '/work/shop', surface, isInteractive: true })
  const ui = await $.ui.mount({ ...PANEL, surface })
  await ui.press({ key: 'tab-brands' })
  await ui.press({ key: 'to-habits' })
  return ui
}

for (const surface of ['desktop', 'terminal', 'vscode', 'mobile'] as const) {
  test(`habits are written, changed, taken out and put back, on the ${surface}`, async ($, on) => {
    const at = under(on), ui = await open($, surface)
    expect((await ui.find({ key: 'say-0' }))?.text ?? '').toContain('No serif')
    await ui.input({ key: 'in-new-all-0', text: '  Only real footage ' })
    expect(at.now.habits).toEqual(['Only real footage', 'No serif', 'End on the address'])
    // The next one can be typed at once, into an empty field.
    expect((await ui.find({ key: 'in-new-all-1' }))?.props?.value).toBe('')
    await ui.press({ key: 'say-1' })
    await ui.input({ key: 'in-habit-1', text: 'No serif, ever' })
    expect(at.now.habits[1]).toBe('No serif, ever')
    expect(await ui.find({ key: 'in-habit-1' })).toBeUndefined()
    await ui.press({ key: 'off-1' })
    expect(at.now.habits).toEqual(['Only real footage', 'End on the address'])
    expect((await ui.find({ key: 'note' }))?.text).toContain('Habit deleted')
    await ui.press({ key: 'undo' })
    expect(at.now.habits).toEqual(['Only real footage', 'No serif, ever', 'End on the address'])
    expect(await ui.find({ key: 'note' })).toBeUndefined()
    // The settings stay lit, and the way back to the brands is there.
    await ui.press({ key: 'to-brands' })
    expect(await ui.find({ key: 'open-tea' })).toBeDefined()
  })
}

test('the choices go round, also after a value written by hand', async ($, on) => {
  const at = under(on)
  at.now.voice = 'Japanese'
  at.now.picture = '4:5'
  const ui = await open($)
  expect((await ui.find({ key: 'line-picture' }))?.text).toContain('4:5')
  expect((await ui.find({ key: 'line-voice' }))?.text).toContain('Japanese')
  const seen: string[] = []
  for (let i = 0; i < 4; i += 1) {
    await ui.press({ key: 'picture' })
    await ui.press({ key: 'voice' })
    seen.push(`${at.now.picture} ${at.now.voice || 'any'}`)
  }
  expect(seen).toEqual(['16:9 any', '9:16 English', '1:1 Chinese', '16:9 any'])
  await ui.press({ key: 'rule-scifi' })
  expect(at.now.off).toEqual(['scifi'])
  await ui.press({ key: 'rule-scifi' })
  expect(at.now.off).toEqual([])
})

test('the language of the buttons is the option of this plugin', async ($, on) => {
  const at = under(on), ui = await open($)
  await ui.press({ key: 'buttons' })
  expect(at.options).toEqual([['motiarc-throughline.language', 'zh-Hant']])
  at.isLocked = true
  await ui.press({ key: 'buttons' })
  expect((await ui.find({ key: 'note' }))?.text).toContain('/config')
})

test('a rule for one brand goes into that brand', async ($, on) => {
  const at = under(on), ui = await open($)
  await ui.press({ key: 'for-one' })
  // The newest stands on top, and what Claude filled in waits for a yes.
  expect((await ui.find({ key: 'habit-0' }))?.text).toContain('Steam is drawn')
  expect(await ui.find({ key: 'ok-1' })).toBeUndefined()
  await ui.press({ key: 'ok-0' })
  expect(at.shelf.brands[0]!.rules[1]!.check).toBeUndefined()
  await ui.input({ key: 'in-new-one-0', text: 'Milk is never poured' })
  expect(at.sent.at(-1)).toMatchObject({ _: ['add', 'rules', 'Milk is never poured'], brand: 'tea' })
  await ui.press({ key: 'off-2' })
  expect(at.shelf.brands[0]!.rules.map((r) => r.text)).toEqual(['Steam is drawn', 'Milk is never poured'])
  await ui.press({ key: 'undo' })
  expect(at.sent.at(-1)).toMatchObject({ _: ['undo'], step: 's1' })
  expect(at.now.habits).toEqual(['No serif', 'End on the address'])
  // The brand has been changed in the chat since: nothing is taken out, and it is shown as it is.
  at.shelf.brands[0]!.rev = '99'
  at.shelf.brands[0]!.rules.push({ text: 'Told in the chat' })
  await ui.press({ key: 'off-0' })
  expect(at.shelf.brands[0]!.rules.length).toBe(3)
  expect((await ui.find({ key: 'note' }))?.text).toContain('changed elsewhere')
  expect((await ui.find({ key: 'habit-0' }))?.text).toContain('Told in the chat')
})

test('a line that was changed elsewhere is shown as it is now, not written over', async ($, on) => {
  const at = under(on), ui = await open($)
  at.now.habits = ['No serif at all', 'End on the address']
  await ui.press({ key: 'off-0' })
  expect(at.now.habits.length).toBe(2)
  expect((await ui.find({ key: 'note' }))?.text).toContain('changed elsewhere')
  expect((await ui.find({ key: 'habit-0' }))?.text).toContain('No serif at all')
  // What is refused is told where it was pressed, and the words stay in the field.
  at.error = 'That is there already, as habit 1.'
  await ui.input({ key: 'in-new-all-0', text: 'No serif at all' })
  expect((await ui.find({ key: 'note' }))?.text).toContain('there already')
  expect((await ui.find({ key: 'in-new-all-0' }))?.props?.value).toBe('No serif at all')
  await ui.press({ key: 'say-1' })
  await ui.input({ key: 'in-habit-1', text: 'No serif at all' })
  expect((await ui.find({ key: 'in-habit-1' }))?.props?.value).toBe('No serif at all')
})

test('two quick presses are two steps', async ($, on) => {
  const at = under(on), ui = await open($)
  await Promise.all([ui.press({ key: 'picture' }), ui.press({ key: 'picture' })])
  expect(at.now.picture).toBe('1:1')
})

test('what Claude keeps meanwhile shows up', async ($, on) => {
  const at = under(on), ui = await open($)
  at.now.habits = ['Told in the chat', ...at.now.habits]
  await $.tool.call({ tool: 'Bash', command: 'node /x/tools/tl.mjs habits add "Told in the chat"', toolUseId: 'a' } as never)
  expect((await ui.find({ key: 'habit-0' }))?.text).toContain('Told in the chat')
  const reads = at.reads
  await $.tool.call({ tool: 'Bash', command: 'node /x/tools/tl.mjs scan', toolUseId: 'b' } as never)
  expect(at.reads).toBe(reads)
})

test('without Node the page says so, and nothing is lost', { options: { language: 'zh-Hant' } }, async ($, on) => {
  const at = under(on)
  at.isGone = true
  const ui = await open($)
  expect((await ui.find({ key: 'note' }))?.text).toContain('Node.js')
  await ui.press({ key: 'picture' })
  expect(at.sent).toEqual([])
})

test('the drawings of the built-in style', () => {
  for (const k of ['black', 'sans', 'scifi', 'prices', 'interface'] as const) {
    expect(rule(k, true)).toContain('viewBox')
    expect(rule(k, false)).toContain('opacity=".28"')
    expect(rule(k, true).includes('opacity=".28"')).toBe(false)
  }
})

test('the shape of a picture is read from its first bytes', () => {
  const png = (w: number, h: number) => {
    const b = [0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, ...[w, h].flatMap((n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]), 8, 6, 0, 0, 0, 0]
    return btoa(String.fromCharCode(...b))
  }
  expect(tallness(png(480, 270))).toBe(270 / 480)
  expect(tallness(png(480, 854))).toBe(854 / 480)
  expect(tallness(png(1080, 1080))).toBe(1)
  expect(tallness('')).toBe(9 / 16)
})
